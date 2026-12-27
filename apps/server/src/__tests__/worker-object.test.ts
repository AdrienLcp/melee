import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { request } from 'node:http'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

import { afterAll, beforeAll, describe, expect, it } from 'vite-plus/test'
import { unstable_startWorker } from 'wrangler'

import {
  DEFAULT_BUZZER_SETTINGS,
  DEFAULT_CHALLENGE_SETTINGS,
  DEFAULT_QUIZ_SETTINGS
} from '@melee/protocol/game'
import {
  apiErrorResponseSchema,
  createRoomResponseSchema,
  roomExistsResponseSchema
} from '@melee/protocol/http'
import {
  DEFAULT_MODE_SETTINGS,
  DEFAULT_ROOM_SETTINGS,
  type RoomSettings
} from '@melee/protocol/room'
import {
  API_ROUTES,
  fillRoute,
  ROOM_SOCKET_ROUTE
} from '@melee/protocol/routes'
import { MOST_A_ROUND_PAYS } from '@melee/protocol/scoring'
import { hostServerMessageSchema } from '@melee/protocol/server-message'
import { PROTOCOL_VERSION } from '@melee/protocol/version'

import { RULE_COUNTDOWN_MS } from '@melee/core/time/count-in'

import {
  closedWithin,
  errorsIn,
  harnessAt,
  hostView,
  playerView,
  type RoomHarness,
  sessionIdOf,
  waitFor
} from './room-harness'

/**
 * The other suites drive the room engine in Node, which is the same code the
 * Durable Object runs. This one drives the object itself under the Workers
 * runtime: the socket attachments, the storage and the alarm, which no Node
 * process has. Restarting the runtime is a harder eviction than hibernation —
 * the sockets go too — so a room that survives it survives either.
 */

const BUZZER_GAME: RoomSettings = {
  ...DEFAULT_ROOM_SETTINGS,
  countdownMs: 20,
  game: DEFAULT_BUZZER_SETTINGS,
  mode: DEFAULT_MODE_SETTINGS.buzzer,
  roundCount: null
}

/**
 * Long enough to tear the runtime down and bring it back inside it: the count a
 * game's first round opens on, whatever shorter one the room sets.
 */
const COUNTDOWN_OUTLIVING_A_RESTART_MS = RULE_COUNTDOWN_MS

/**
 * No console is attached between the restart and the host's return, and a
 * round's clock is frozen while none is — so the countdown resumes with most of
 * itself still to run.
 */
const COUNTDOWN_RESUMED_WITHIN_MS = COUNTDOWN_OUTLIVING_A_RESTART_MS + 4_000

const RUNTIME_BOOT_MS = 60_000

const SERVER_ROOT = resolve(import.meta.dirname, '../..')

// The deployed config without its static assets: `wrangler.jsonc` points them
// at the game's build, which a test run must not depend on.
const testConfig = ({
  main,
  noBundle
}: {
  main: string
  noBundle: boolean
}) => ({
  compatibility_date: '2026-11-05',
  compatibility_flags: ['nodejs_compat'],
  durable_objects: {
    bindings: [
      { class_name: 'RoomObject', name: 'ROOMS' },
      { class_name: 'WallPairingObject', name: 'WALL_PAIRINGS' }
    ]
  },
  main,
  migrations: [
    {
      new_sqlite_classes: ['RoomObject', 'WallPairingObject'],
      tag: 'v1'
    }
  ],
  name: 'melee-test',
  no_bundle: noBundle,
  ratelimits: [
    {
      name: 'ROOM_CREATION_LIMITER',
      namespace_id: '1001',
      simple: { limit: 1000, period: 60 }
    },
    {
      name: 'ROOM_LOOKUP_LIMITER',
      namespace_id: '1013',
      simple: { limit: 1000, period: 60 }
    },
    {
      name: 'ROOM_SOCKET_LIMITER',
      namespace_id: '1015',
      simple: { limit: 1000, period: 60 }
    }
  ],
  // The local runtime implements no jurisdiction.
  vars: { DURABLE_OBJECT_JURISDICTION: 'none' }
})

const writeConfig = (path: string, config: ReturnType<typeof testConfig>) => {
  writeFileSync(path, JSON.stringify(config))

  return path
}

/**
 * Bundled once, while the file is collected and no timeout runs: left to
 * `unstable_startWorker`, every start bundles the worker again and its first
 * request waits on that, which a loaded machine stretched past the test's
 * minute. A restart then only starts the runtime again.
 */
const bundleWorker = (directory: string): string => {
  const sourceConfig = writeConfig(
    join(directory, 'wrangler.source.json'),
    testConfig({
      main: join(SERVER_ROOT, 'src/__tests__/worker-reopening-codes.ts'),
      noBundle: false
    })
  )
  const outdir = join(directory, 'bundle')

  execFileSync(
    process.execPath,
    [
      join(SERVER_ROOT, 'node_modules/wrangler/bin/wrangler.js'),
      'deploy',
      '--dry-run',
      '--config',
      sourceConfig,
      '--outdir',
      outdir
    ],
    { cwd: SERVER_ROOT, stdio: 'ignore' }
  )

  return writeConfig(
    join(directory, 'wrangler.json'),
    testConfig({
      main: join(outdir, 'worker-reopening-codes.js'),
      noBundle: true
    })
  )
}

const stateDirectory = mkdtempSync(join(tmpdir(), 'melee-worker-'))
const configPath = bundleWorker(stateDirectory)

const bootRuntime = async (): Promise<RoomHarness> => {
  const worker = await unstable_startWorker({
    config: configPath,
    dev: {
      inspector: false,
      persist: join(stateDirectory, 'state'),
      server: { hostname: '127.0.0.1', port: 0 }
    }
  })
  const died = new Promise<never>((_resolve, reject) => {
    worker.raw.on('error', reject)
  })

  try {
    const url = await Promise.race([worker.url, died])

    // The address answers before the worker behind it has started.
    await Promise.race([fetch(new URL(API_ROUTES.health, url)), died])

    return harnessAt({
      origin: url.host,
      shutDown: () => worker.dispose()
    })
  } catch (error) {
    // `dispose` waits for an address a dead boot never gives, and tearing the
    // rest down rejects with the failure already in hand.
    await worker.raw.teardown().catch(() => {})
    throw error
  }
}

const MOST_BOOTS = 3

/**
 * Wrangler starts two `workerd` processes for one worker, and a machine busy
 * with other sessions now and then loses one as it starts. That boot is thrown
 * away and another started: left alone, its address never answered and every
 * test after it failed. A worker that cannot start fails them all, and the
 * last failure is the one reported.
 */
const startRuntime = async (): Promise<RoomHarness> => {
  for (let boot = 1; ; boot++) {
    try {
      return await bootRuntime()
    } catch (error) {
      if (boot === MOST_BOOTS) {
        throw error
      }
    }
  }
}

let runtime: RoomHarness

beforeAll(async () => {
  runtime = await startRuntime()
}, RUNTIME_BOOT_MS)

afterAll(async () => {
  await runtime.stop()
  rmSync(stateDirectory, { force: true, recursive: true })
})

const restartRuntime = async () => {
  await runtime.stop()
  runtime = await startRuntime()
}

const reconnectHost = async ({
  code,
  hostToken
}: {
  code: string
  hostToken: string
}) => {
  const host = await runtime.connect(code, hostServerMessageSchema)

  host.send({
    hostToken,
    protocolVersion: PROTOCOL_VERSION,
    role: 'host',
    type: 'hello'
  })
  await waitFor(() => hostView(host) !== null, 'the host to be back')

  return host
}

const roomExists = async (code: string): Promise<boolean> => {
  const response = await fetch(
    `http://${runtime.origin}${fillRoute(API_ROUTES.room, { code })}`
  )

  return roomExistsResponseSchema.parse(await response.json()).exists
}

/**
 * A socket upgrade sent by hand, because a WebSocket client sets its own
 * `Origin`: the status the Worker answers, 101 once it lets the socket open,
 * and the body of a refusal.
 */
const upgradeFrom = ({
  code,
  origin
}: {
  code: string
  origin: string | null
}): Promise<{ body: string; status: number }> =>
  new Promise((resolve, reject) => {
    const upgrade = request(
      `http://${runtime.origin}${fillRoute(ROOM_SOCKET_ROUTE, { code })}`,
      {
        headers: {
          Connection: 'Upgrade',
          'Sec-WebSocket-Key': 'dGhlIHNhbXBsZSBub25jZQ==',
          'Sec-WebSocket-Version': '13',
          Upgrade: 'websocket',
          ...(origin === null ? {} : { Origin: origin })
        }
      }
    )

    upgrade.on('upgrade', (response, socket) => {
      socket.destroy()
      resolve({ body: '', status: response.statusCode ?? 0 })
    })
    upgrade.on('response', (response) => {
      let body = ''

      response.setEncoding('utf8')
      response.on('data', (chunk: string) => {
        body += chunk
      })
      response.on('end', () => {
        resolve({ body, status: response.statusCode ?? 0 })
      })
    })
    upgrade.on('error', reject)
    upgrade.end()
  })

describe('the room object', () => {
  it(
    '[close] answers the close a page sends as it leaves',
    async () => {
      const { code } = await runtime.openRoom(BUZZER_GAME)
      const leaving = await runtime.connect(code, hostServerMessageSchema)

      leaving.close()

      // 1006 is a client that gave up waiting for the answer.
      expect(await closedWithin(leaving)).toBe(1005)
    },
    RUNTIME_BOOT_MS
  )

  it(
    '[origin] refuses a socket upgrade from a foreign page on the Worker, and opens its own page’s or one with no Origin',
    async () => {
      const { code } = await runtime.openRoom(BUZZER_GAME)

      const foreign = await upgradeFrom({
        code,
        origin: 'https://elsewhere.example'
      })
      const withoutOrigin = await upgradeFrom({ code, origin: null })
      const ownPage = await upgradeFrom({
        code,
        origin: `http://${runtime.origin}`
      })

      expect(foreign.status).toBe(403)
      expect(apiErrorResponseSchema.parse(JSON.parse(foreign.body)).code).toBe(
        'foreign_origin'
      )
      expect(withoutOrigin.status).toBe(101)
      expect(ownPage.status).toBe(101)
    },
    RUNTIME_BOOT_MS
  )
  it(
    '[worker] keeps the room, its seats and their scores across a restart',
    async () => {
      const { code, host, hostToken } = await runtime.openRoom(BUZZER_GAME)
      const alice = await runtime.seat({ code, nickname: 'Alice' })
      const aliceSession = sessionIdOf(alice)

      host.send({ type: 'host.startRound' })
      await waitFor(
        () => hostView(host)?.phase === 'playing',
        'the round to open'
      )

      const roundId = hostView(host)?.round?.id ?? ''

      alice.send({ roundId, type: 'player.buzz' })
      await waitFor(() => hostView(host)?.phase === 'buzzed', 'the buzz')

      const aliceId = playerView(alice)?.youId ?? ''

      host.send({
        playerId: aliceId,
        roundId,
        type: 'host.judge',
        verdict: { isCorrect: true, kind: 'single' }
      })
      await waitFor(() => hostView(host)?.phase === 'revealed', 'the reveal')

      await restartRuntime()

      const hostAgain = await reconnectHost({ code, hostToken })
      const aliceAgain = await runtime.seat({
        code,
        nickname: 'Alice',
        sessionId: aliceSession
      })

      expect(hostView(hostAgain)?.phase).toBe('revealed')
      expect(playerView(aliceAgain)?.youId).toBe(aliceId)
      expect(
        hostView(hostAgain)?.players.find(({ id }) => id === aliceId)?.score
      ).toBe(MOST_A_ROUND_PAYS)
    },
    RUNTIME_BOOT_MS
  )

  it(
    '[worker] fires a deadline set before a restart once the room is back',
    async () => {
      const { code, host, hostToken } = await runtime.openRoom({
        ...BUZZER_GAME,
        countdownMs: COUNTDOWN_OUTLIVING_A_RESTART_MS
      })

      await runtime.seat({ code, nickname: 'Alice' })
      host.send({ type: 'host.startRound' })
      await waitFor(
        () => hostView(host)?.phase === 'countdown',
        'the countdown'
      )

      await restartRuntime()

      const hostAgain = await reconnectHost({ code, hostToken })

      expect(hostView(hostAgain)?.phase).toBe('countdown')
      await waitFor(
        () => hostView(hostAgain)?.phase === 'playing',
        'the countdown to run out',
        COUNTDOWN_RESUMED_WITHIN_MS
      )
    },
    RUNTIME_BOOT_MS
  )

  it(
    '[worker] keeps nothing of a closed table once the runtime comes back',
    async () => {
      const { code, host } = await runtime.openRoom(BUZZER_GAME)

      await runtime.seat({ code, nickname: 'Alice' })
      host.send({ type: 'host.closeRoom' })
      await waitFor(
        () => host.frames.some(({ raw }) => raw.includes('room_closed')),
        'the table to close'
      )

      await restartRuntime()

      expect(await roomExists(code)).toBe(false)
    },
    RUNTIME_BOOT_MS
  )

  it(
    '[worker] tells a screen asleep through the close that the host closed it',
    async () => {
      const { code, host } = await runtime.openRoom(BUZZER_GAME)

      host.send({ type: 'host.closeRoom' })
      await waitFor(
        () => errorsIn(host).some((error) => error.code === 'room_closed'),
        'the table to close'
      )

      await restartRuntime()

      const late = await runtime.connect(code, hostServerMessageSchema)

      late.send({
        protocolVersion: PROTOCOL_VERSION,
        role: 'host',
        type: 'hello'
      })

      await waitFor(
        () => errorsIn(late).length > 0,
        'the late screen to be told'
      )
      expect(errorsIn(late)[0]).toMatchObject({
        code: 'room_closed',
        fatal: true
      })
    },
    RUNTIME_BOOT_MS
  )

  it(
    '[worker] lets no socket of a closed room into the room opened next on its code',
    async () => {
      const { code, host } = await runtime.openRoom(BUZZER_GAME)

      host.send({ type: 'host.closeRoom' })
      await waitFor(
        () => errorsIn(host).some((error) => error.code === 'room_closed'),
        'the table to close'
      )

      const framesWhenClosed = host.frames.length
      const reopened = await fetch(
        `http://${runtime.origin}/test/reopen/${code}`,
        {
          method: 'POST'
        }
      )
      const { hostToken } = createRoomResponseSchema.parse(
        await reopened.json()
      )
      const nextConsole = await reconnectHost({ code, hostToken })

      host.send({ type: 'host.closeRoom' })

      expect(await closedWithin(host)).toBe(1008)
      expect(host.frames).toHaveLength(framesWhenClosed)
      expect(errorsIn(nextConsole)).toEqual([])
    },
    RUNTIME_BOOT_MS
  )

  it(
    '[deck] keeps an evening’s deck across a restart',
    async () => {
      const { code, host, hostToken } = await runtime.openRoom({
        ...BUZZER_GAME,
        game: DEFAULT_QUIZ_SETTINGS,
        lineUp: [DEFAULT_QUIZ_SETTINGS],
        lineUpAt: 0,
        mode: DEFAULT_MODE_SETTINGS.typed
      })

      host.send({
        decks: [
          {
            game: 'quiz',
            items: [
              {
                accepted: [],
                answer: 'Biscotte',
                category: null,
                choiceOnly: false,
                decoys: ['Rex', 'Caramel', 'Filou'],
                note: null,
                prompt: 'What was the first dog of the house called?'
              }
            ]
          }
        ],
        type: 'host.setDecks'
      })
      await waitFor(
        () => hostView(host)?.deckSummaries[0] != null,
        'the deck to load'
      )

      await restartRuntime()

      const hostAgain = await reconnectHost({ code, hostToken })

      expect(hostView(hostAgain)?.deckSummaries).toEqual([
        { played: 0, size: 1 }
      ])
    },
    RUNTIME_BOOT_MS
  )

  it(
    '[deck] keeps the lines a host wrote across a restart',
    async () => {
      const WRITTEN = 'Balance a spoon on your nose'
      const ON_THE_CHALLENGE: RoomSettings = {
        ...BUZZER_GAME,
        game: DEFAULT_CHALLENGE_SETTINGS,
        lineUp: [DEFAULT_CHALLENGE_SETTINGS],
        lineUpAt: 0
      }
      const { code, host, hostToken } = await runtime.openRoom(ON_THE_CHALLENGE)

      host.send({
        ownLines: { challenge: [WRITTEN], mostlikely: [], thinkalike: [] },
        type: 'host.setOwnLines'
      })
      await waitFor(
        () => hostView(host)?.challengeHand[0]?.en === WRITTEN,
        'the written line to lead the hand'
      )

      await restartRuntime()

      const hostAgain = await reconnectHost({ code, hostToken })
      const framesBefore = hostAgain.frames.length

      hostAgain.send({
        settings: ON_THE_CHALLENGE,
        type: 'host.updateSettings'
      })
      await waitFor(
        () => hostAgain.frames.length > framesBefore,
        'the hand to be dealt again'
      )

      expect(hostView(hostAgain)?.challengeHand[0]?.en).toBe(WRITTEN)
    },
    RUNTIME_BOOT_MS
  )
})
