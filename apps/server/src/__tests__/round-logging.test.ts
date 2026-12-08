import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  type MockInstance,
  vi
} from 'vite-plus/test'

import { DEFAULT_INNERCLOCK_SETTINGS } from '@melee/protocol/game'
import {
  DEFAULT_MODE_SETTINGS,
  DEFAULT_ROOM_SETTINGS,
  type RoomSettings
} from '@melee/protocol/room'
import { hostServerMessageSchema } from '@melee/protocol/server-message'
import { PROTOCOL_VERSION } from '@melee/protocol/version'

import { logger } from '@/infrastructure/logging/logger'

import { startRoomHarness } from './node-room-harness'
import {
  CATALOGUE,
  errorsIn,
  FAST_GAME,
  hostView,
  playerView,
  type RoomHarness,
  sessionIdOf,
  sleep,
  waitFor
} from './room-harness'

vi.mock('@/infrastructure/music/deezer-client', async () => {
  const { deezerClientStub } = await import('./room-harness')

  return deezerClientStub()
})

const TARGET_SECONDS = 60

/** A count long enough that nothing in a test reaches its end. */
const LONG_COUNT: RoomSettings = {
  ...DEFAULT_ROOM_SETTINGS,
  countdownMs: 20,
  game: DEFAULT_INNERCLOCK_SETTINGS,
  mode: DEFAULT_MODE_SETTINGS.buzzer,
  roundCount: null
}

const HELD_MS = 120

let harness: RoomHarness
let info: MockInstance<typeof logger.info>

beforeEach(async () => {
  info = vi.spyOn(logger, 'info').mockImplementation(() => {})
  harness = await startRoomHarness()
})

afterEach(async () => {
  await harness.stop()
  vi.restoreAllMocks()
})

/**
 * The context of every line a room wrote under `message`, oldest first. By its
 * code, because a socket of the test before may still be closing as this one
 * starts, and its line lands on this spy.
 */
const linesOf = ({ code, message }: { code: string; message: string }) =>
  info.mock.calls.flatMap(([written, context]) =>
    written === message && context?.code === code ? [context] : []
  )

const everythingLogged = (): string => JSON.stringify(info.mock.calls)

const playingRoom = async (settings: RoomSettings) => {
  const { code, host } = await harness.openRoom(settings)
  const alice = await harness.seat({ code, nickname: 'Alice' })
  const bob = await harness.seat({ code, nickname: 'Bob' })

  host.send({
    innerclockTargetSeconds:
      settings.game?.kind === 'innerclock' ? TARGET_SECONDS : undefined,
    type: 'host.startRound'
  })
  await waitFor(() => hostView(host)?.phase === 'playing', 'the round to play')

  const round = hostView(host)?.round

  if (round == null) {
    throw new Error('The round vanished as it opened')
  }

  return { alice, bob, code, host, round }
}

describe('a round opening', () => {
  it('[logging] says which track a blind test dealt by its id and its name, with what the pool has left', async () => {
    const { code, round } = await playingRoom(FAST_GAME)

    expect(linesOf({ code, message: 'Round opened' })).toEqual([
      {
        code,
        contentId: expect.stringMatching(/^[1-4]$/),
        dealtIds: [expect.stringMatching(/^[1-4]$/)],
        dealtLabel: expect.stringMatching(/ — /),
        difficulty: 'easy',
        game: 'blindtest',
        homeCountry: null,
        phase: 'countdown',
        playedCount: 1,
        poolSize: CATALOGUE.length - 1,
        roundId: round.id,
        roundIndex: 1,
        startsAt: round.startsAt
      }
    ])
  })

  it('[logging] says the count an inner clock round opened on', async () => {
    const { code, round } = await playingRoom(LONG_COUNT)

    expect(linesOf({ code, message: 'Round opened' })).toEqual([
      {
        code,
        dealtIds: [],
        game: 'innerclock',
        phase: 'countdown',
        playedCount: 0,
        roundId: round.id,
        roundIndex: 1,
        startsAt: round.startsAt,
        targetSeconds: TARGET_SECONDS
      }
    ])
  })

  it('[logging] names the track it dealt, and no nickname', async () => {
    const { alice, code, host, round } = await playingRoom(FAST_GAME)

    alice.send({ roundId: round.id, type: 'player.buzz' })
    await waitFor(() => hostView(host)?.phase === 'buzzed', 'the buzz')
    host.send({ roundId: round.id, type: 'host.reveal' })
    await waitFor(
      () => linesOf({ code, message: 'Round revealed' }).length > 0,
      'the reveal'
    )

    const [opened] = linesOf({ code, message: 'Round opened' })
    const track = CATALOGUE.find(({ id }) => id === opened?.contentId)

    expect(opened?.dealtLabel).toBe(`${track?.title} — ${track?.artist}`)

    const logged = everythingLogged()

    for (const forbidden of ['Alice', 'Bob']) {
      expect(logged).not.toContain(forbidden)
    }
  })
})

describe('a hold', () => {
  it('[logging] says a pause once, then how long it held the round', async () => {
    const { alice, code, host, round } = await playingRoom(LONG_COUNT)
    const thread = {
      code,
      game: 'innerclock',
      phase: 'playing',
      roundId: round.id,
      roundIndex: 1
    }

    host.send({ isPaused: true, roundId: round.id, type: 'host.pause' })
    host.send({ isPaused: true, roundId: round.id, type: 'host.pause' })
    await waitFor(() => playerView(alice)?.isPaused === true, 'the pause')
    await sleep(HELD_MS)
    host.send({ isPaused: false, roundId: round.id, type: 'host.pause' })
    await waitFor(() => playerView(alice)?.isPaused === false, 'the resume')

    expect(linesOf({ code, message: 'Host paused the round' })).toEqual([
      thread
    ])
    expect(linesOf({ code, message: 'Host resumed the round' })).toEqual([
      { ...thread, heldMs: expect.any(Number) }
    ])

    const heldMs = linesOf({ code, message: 'Host resumed the round' }).at(
      0
    )?.heldMs

    expect(heldMs).toBeGreaterThanOrEqual(HELD_MS)
    expect(heldMs).toBeLessThan(HELD_MS + 1_000)
  })

  it('[logging] says the console going, then how long the room went without one', async () => {
    const { alice, code, host, round } = await playingRoom(LONG_COUNT)
    const thread = {
      code,
      game: 'innerclock',
      phase: 'playing',
      roundId: round.id,
      roundIndex: 1
    }

    host.close()
    await waitFor(
      () => playerView(alice)?.isHostConnected === false,
      'the room to hear the host leave'
    )
    await sleep(HELD_MS)

    const returned = await harness.connect(code, hostServerMessageSchema)

    returned.send({
      protocolVersion: PROTOCOL_VERSION,
      role: 'host',
      sessionId: sessionIdOf(host),
      type: 'hello'
    })
    await waitFor(
      () => playerView(alice)?.isHostConnected === true,
      'the host to reclaim the room'
    )

    expect(linesOf({ code, message: 'Host left the room' })).toEqual([thread])
    expect(linesOf({ code, message: 'Host came back' })).toEqual([
      { ...thread, awayMs: expect.any(Number) }
    ])

    const awayMs = linesOf({ code, message: 'Host came back' }).at(0)?.awayMs

    expect(awayMs).toBeGreaterThanOrEqual(HELD_MS)
    expect(awayMs).toBeLessThan(HELD_MS + 1_000)
  })

  it('[logging] says nothing of a console coming back when the first one arrives', async () => {
    const { code } = await playingRoom(LONG_COUNT)

    expect(linesOf({ code, message: 'Host came back' })).toEqual([])
  })
})

describe('the refusals a seat was answered', () => {
  it('[logging] counts them on the round and writes them once, as it reveals', async () => {
    const { alice, bob, code, host, round } = await playingRoom(LONG_COUNT)

    host.send({ isPaused: true, roundId: round.id, type: 'host.pause' })
    await waitFor(() => playerView(alice)?.isPaused === true, 'the pause')
    alice.send({ roundId: round.id, type: 'player.buzz' })
    alice.send({ roundId: round.id, type: 'player.buzz' })
    bob.send({ roundId: round.id, type: 'player.buzz' })
    await waitFor(
      () => errorsIn(alice).length === 2 && errorsIn(bob).length === 1,
      'the three refusals'
    )

    expect(linesOf({ code, message: 'Round revealed' })).toEqual([])

    host.send({ isPaused: false, roundId: round.id, type: 'host.pause' })
    await waitFor(() => playerView(alice)?.isPaused === false, 'the resume')

    const carol = await harness.seat({ code, nickname: 'Carol' })

    carol.send({ roundId: round.id, type: 'player.buzz' })
    await waitFor(() => errorsIn(carol).length === 1, "Carol's refusal")

    expect(errorsIn(carol).at(0)?.code).toBe('joined_mid_round')

    // A refusal of another kind, which the round does not count.
    alice.send({ roundId: round.id, type: 'player.buzz' })
    alice.send({ roundId: round.id, type: 'player.buzz' })
    await waitFor(() => errorsIn(alice).length === 3, 'the second press')

    expect(errorsIn(alice).at(2)?.code).toBe('already_buzzed')

    host.send({ roundId: round.id, type: 'host.reveal' })
    await waitFor(() => playerView(alice)?.phase === 'revealed', 'the reveal')
    // Another snapshot of the same reveal, which must not write the line again.
    alice.send({ isReady: true, type: 'player.ready' })
    await waitFor(
      () => playerView(bob)?.players.some((player) => player.isReady) === true,
      "Alice's ready"
    )

    expect(linesOf({ code, message: 'Round revealed' })).toEqual([
      {
        code,
        game: 'innerclock',
        phase: 'revealed',
        ranMs: expect.any(Number),
        refusals: { host_away: 0, joined_mid_round: 1, room_paused: 3 },
        roundId: round.id,
        roundIndex: 1
      }
    ])
    expect(everythingLogged()).not.toContain('Carol')
  })

  it('[logging] writes a round dropped before its reveal, with what it refused', async () => {
    const { alice, code, host, round } = await playingRoom(LONG_COUNT)

    host.send({ isPaused: true, roundId: round.id, type: 'host.pause' })
    await waitFor(() => playerView(alice)?.isPaused === true, 'the pause')
    alice.send({ roundId: round.id, type: 'player.buzz' })
    await waitFor(() => errorsIn(alice).length === 1, 'the refusal')
    host.send({ isPaused: false, roundId: round.id, type: 'host.pause' })
    await waitFor(() => playerView(alice)?.isPaused === false, 'the resume')
    host.send({ type: 'host.changeGame' })
    await waitFor(
      () => linesOf({ code, message: 'Round dropped' }).length > 0,
      'the round to be dropped'
    )

    expect(linesOf({ code, message: 'Round revealed' })).toEqual([])
    expect(linesOf({ code, message: 'Round dropped' })).toEqual([
      expect.objectContaining({
        ranMs: expect.any(Number),
        refusals: { host_away: 0, joined_mid_round: 0, room_paused: 1 },
        roundId: round.id,
        roundIndex: 1
      })
    ])
  })

  it('[logging] counts a press refused while the console was away', async () => {
    const { alice, code, host, round } = await playingRoom(LONG_COUNT)

    host.close()
    await waitFor(
      () => playerView(alice)?.isHostConnected === false,
      'the room to hear the host leave'
    )
    alice.send({ roundId: round.id, type: 'player.buzz' })
    await waitFor(() => errorsIn(alice).length === 1, 'the refusal')

    const returned = await harness.connect(code, hostServerMessageSchema)

    returned.send({
      protocolVersion: PROTOCOL_VERSION,
      role: 'host',
      sessionId: sessionIdOf(host),
      type: 'hello'
    })
    await waitFor(
      () => hostView(returned)?.isHostConnected === true,
      'the host to reclaim the room'
    )
    returned.send({ roundId: round.id, type: 'host.reveal' })
    await waitFor(
      () => linesOf({ code, message: 'Round revealed' }).length > 0,
      'the reveal'
    )

    expect(
      linesOf({ code, message: 'Round revealed' }).at(0)?.refusals
    ).toEqual({
      host_away: 1,
      joined_mid_round: 0,
      room_paused: 0
    })
  })
})
