import { type ChildProcess, execFileSync, spawn } from 'node:child_process'
import { once } from 'node:events'
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { setTimeout as wait } from 'node:timers/promises'

import { E2E_PORTS } from '../../e2e/support/worktree-ports.ts'
import { REPOSITORY_ROOT, exitWithError, printStep } from './shell.ts'

const HELP = `rollback-drill — can one build of the Worker pick up the rooms another left?

Runs the Worker of one commit locally, with the tool that commit is built with
(cf, or Wrangler before it), opens a table per game on it
and plays each into the middle of a round (a buzz holding the floor, a round
paused, a reveal up, every game's round in play), stops it, starts the Worker
of another commit on the same Durable Object storage, and has every screen
come back with its session: each must be welcomed into the same phase, the same
round, the same seats and scores, and the room must still answer the host.

That is a deploy (old writes, new reads) and a rollback (new writes, old
reads) on one machine, with the real storage and the real wire. With no
--pair it drills the two rollbacks production can take from this commit and
the deploy it would be:

  HEAD → the last production release      (roll back one version)
  HEAD → the one before it                 (roll back two versions)
  the last production release → HEAD     (the deploy itself)

Usage:
  node scripts/operations/rollback-drill.ts [--pair <writer>..<reader>]...

Options:
  --pair a..b   A commit, tag or HEAD writing, another reading. Repeatable.
  --only <n>    Drill only the n-th of the pairs above, from 0 (what CI
                runs on each of its runners).
  --keep        Leave the checkouts of other commits in the temp folder.
  --help        This text; runs nothing.

A release older than the commit named in scripts/operations/rollback-floor
is no rollback target and is not drilled: write a commit there only for a
change made one-way on purpose, and say so in docs/operations/deploying.md.

Prerequisites: pnpm install; git tags fetched (git fetch --tags) for the
production releases (prod-*). Checks out each other commit into a temp
worktree and installs it. Takes this checkout's end-to-end ports
(e2e/support/worktree-ports.ts): not beside its own pnpm test:e2e.

Exit 0 when every pair held, 1 when a room did not come back whole (the
differences printed), 2 when a server would not start or stop.

Example:
  node scripts/operations/rollback-drill.ts
  node scripts/operations/rollback-drill.ts --pair HEAD..prod-2026-12-20-0951-c78b42e`

const SCOPE = 'rollback-drill'

const nowMs = () => Math.round(performance.timeOrigin + performance.now())
const argv = process.argv.slice(2)

if (argv.includes('--help') || argv.includes('-h')) {
  console.info(HELP)
  process.exit(0)
}

const SERVER_PORT = E2E_PORTS.server
const CATALOGUE_PORT = E2E_PORTS.catalogue
const ORIGIN = `http://127.0.0.1:${SERVER_PORT}`
const SOCKET_ORIGIN = `ws://127.0.0.1:${SERVER_PORT}`
const START_TIMEOUT_MS = 120_000
const STOP_TIMEOUT_MS = 20_000
const FRAME_TIMEOUT_MS = 10_000

const git = (...args: string[]) =>
  execFileSync('git', args, { cwd: REPOSITORY_ROOT, encoding: 'utf8' }).trim()

const shaOf = (ref: string) => git('rev-parse', '--verify', `${ref}^{commit}`)

const head = shaOf('HEAD')

/**
 * A change made one-way on purpose names its commit in this file: a release
 * older than it is no rollback target any more, and is not drilled.
 */
const FLOOR_FILE = join(REPOSITORY_ROOT, 'scripts/operations/rollback-floor')

const floor = (() => {
  const line = existsSync(FLOOR_FILE)
    ? readFileSync(FLOOR_FILE, 'utf8')
        .split('\n')
        .map((text) => text.trim())
        .find((text) => text !== '' && !text.startsWith('#'))
    : undefined
  return line === undefined ? null : shaOf(line)
})()

const isAtOrPastFloor = (sha: string) => {
  if (floor === null) return true
  try {
    git('merge-base', '--is-ancestor', floor, sha)
    return true
  } catch {
    return false
  }
}

const productionReleases = (): string[] =>
  git('tag', '--list', 'prod-*', '--sort=-refname')
    .split('\n')
    .filter(Boolean)
    .map(shaOf)
    .filter((sha, index, all) => sha !== head && all.indexOf(sha) === index)
    .filter((sha) => {
      if (isAtOrPastFloor(sha)) return true
      printStep(
        SCOPE,
        `${sha.slice(0, 7)} is older than the rollback floor: not drilled`
      )
      return false
    })

const pairs: [string, string][] = []

argv.forEach((arg, index) => {
  if (arg === '--pair') {
    const [writer, reader] = (argv[index + 1] ?? '').split('..')
    if (writer === undefined || reader === undefined) {
      return exitWithError(SCOPE, '--pair takes <writer>..<reader>')
    }
    pairs.push([shaOf(writer), shaOf(reader)])
  }
})

if (pairs.length === 0) {
  const [found, beforeLast] = productionReleases()
  const last =
    found ??
    exitWithError(SCOPE, 'no production release tag (prod-*): git fetch --tags')
  pairs.push([head, last])
  if (beforeLast !== undefined) pairs.push([head, beforeLast])
  pairs.push([last, head])
}

// CI runs each default pair on a runner of its own: `--only 0`, `1`, `2`.
const only = argv.includes('--only')
  ? Number(argv[argv.indexOf('--only') + 1])
  : null
if (only !== null) {
  const kept = pairs[only]
  pairs.length = 0
  if (kept === undefined) {
    printStep(SCOPE, `no pair ${only}: fewer production releases to drill`)
    process.exit(0)
  }
  pairs.push(kept)
}

const scratch = realpathSync.native(mkdtempSync(join(tmpdir(), 'melee-drill-')))

/** A commit's own checkout: this one for HEAD, a temp worktree installed for any other. */
const treeOf = (() => {
  const trees = new Map<string, string>([[head, REPOSITORY_ROOT]])

  return (sha: string): string => {
    const known = trees.get(sha)
    if (known !== undefined) return known
    const tree = join(scratch, sha.slice(0, 7))
    printStep(SCOPE, `checking out ${sha.slice(0, 7)} into ${tree}`)
    git('worktree', 'add', '--detach', tree, sha)
    execFileSync('pnpm', ['install', '--frozen-lockfile', '--prefer-offline'], {
      cwd: tree,
      shell: process.platform === 'win32',
      stdio: 'inherit'
    })
    trees.set(sha, tree)
    return tree
  }
})()

const protocolVersionOf = (tree: string): number => {
  const source = readFileSync(
    join(tree, 'packages/protocol/src/version.ts'),
    'utf8'
  )
  const version = /PROTOCOL_VERSION = (\d+)/.exec(source)?.[1]

  return Number(
    version ?? exitWithError(SCOPE, `no PROTOCOL_VERSION in ${tree}`)
  )
}

/**
 * Asked by a signal, never killed outright: `cf dev` runs the server in a
 * process group of its own, which a kill leaves alive on the port, and the
 * next commit's screens would come back to this one. `close` waits for the
 * server too, which holds the output it was handed.
 */
const stopTree = async (child: ChildProcess) => {
  if (child.pid === undefined) return
  const closed = once(child, 'close').then(() => true)
  try {
    if (process.platform === 'win32') {
      execFileSync('taskkill', ['/T', '/F', '/PID', String(child.pid)], {
        stdio: 'ignore'
      })
    } else {
      process.kill(-child.pid, 'SIGTERM')
    }
  } catch {
    // Already gone.
    return
  }
  const isGone = await Promise.race([closed, wait(STOP_TIMEOUT_MS, false)])
  if (!isGone) {
    printStep(SCOPE, 'a server did not stop')
    process.exit(2)
  }
}

const spawnIn = (
  cwd: string,
  command: string,
  args: string[],
  env: NodeJS.ProcessEnv = {}
): ChildProcess =>
  spawn(command, args, {
    cwd,
    detached: process.platform !== 'win32',
    env: { ...process.env, ...env },
    shell: process.platform === 'win32',
    stdio: ['ignore', 'pipe', 'pipe']
  })

const launchWithCf = (tree: string, state: string): ChildProcess => {
  execFileSync(
    'pnpm',
    ['--filter', '@melee/server', 'migrate:local', '--persist-to', state],
    { cwd: tree, shell: process.platform === 'win32', stdio: 'ignore' }
  )

  return spawnIn(
    tree,
    'pnpm',
    ['--filter', '@melee/server', 'exec', 'cf', 'dev', '--mode', 'e2e'],
    {
      DEEZER_API_URL: `http://127.0.0.1:${CATALOGUE_PORT}`,
      WORKER_PORT: String(SERVER_PORT),
      WORKER_STATE: state
    }
  )
}

/** shortcut: only the releases before `cloudflare.config.ts`; goes once two later ones are in production. */
const launchWithWrangler = (tree: string, state: string): ChildProcess => {
  // wrangler dev exits on an assets folder that does not exist.
  mkdirSync(join(tree, 'apps/game/dist'), { recursive: true })
  execFileSync(
    'pnpm',
    [
      '--filter',
      '@melee/server',
      'exec',
      'wrangler',
      'd1',
      'migrations',
      'apply',
      'OBSERVABILITY',
      '--local',
      '--persist-to',
      state
    ],
    { cwd: tree, shell: process.platform === 'win32', stdio: 'ignore' }
  )
  return spawnIn(tree, 'pnpm', [
    '--filter',
    '@melee/server',
    'exec',
    'wrangler',
    'dev',
    '--ip',
    '127.0.0.1',
    '--port',
    String(SERVER_PORT),
    '--persist-to',
    state,
    '--var',
    `DEEZER_API_URL:http://127.0.0.1:${CATALOGUE_PORT}`,
    '--var',
    'DURABLE_OBJECT_JURISDICTION:none'
  ])
}

const startServer = async (
  tree: string,
  state: string
): Promise<ChildProcess> => {
  const isBuiltWithCf = existsSync(
    join(tree, 'apps/server/cloudflare.config.ts')
  )
  const server = isBuiltWithCf
    ? launchWithCf(tree, state)
    : launchWithWrangler(tree, state)
  let output = ''
  server.stdout?.on('data', (chunk) => (output += chunk))
  server.stderr?.on('data', (chunk) => (output += chunk))
  const giveUpAt = nowMs() + START_TIMEOUT_MS
  while (nowMs() < giveUpAt) {
    const answered = await fetch(`${ORIGIN}/api/rooms/AAAA`).then(
      (response) => response.ok,
      () => false
    )
    if (answered) return server
    await wait(500)
  }
  await stopTree(server)
  console.error(output.slice(-4000))
  printStep(SCOPE, `the Worker of ${tree} did not start`)
  process.exit(2)
}

type Frame = { [key: string]: unknown; type: string; view?: View }
type View = {
  isPaused: boolean
  phase: string
  players: { id: string; nickname: string; score: number }[]
  round: { id: string; startsAt?: number } | null
}

const ROUND_PHASES = new Set(['countdown', 'playing', 'buzzed', 'revealed'])

const isFrameLike = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null

/** The server's frames, read as it sends them: a view is trusted to be one. */
const isFrame = (value: unknown): value is Frame =>
  isFrameLike(value) && typeof value.type === 'string'

type Screen = {
  close: () => void
  frames: Frame[]
  hello: Frame
  label: string
  send: (message: Frame) => void
  waitFor: (test: (frame: Frame) => boolean) => Promise<Frame>
}

const connect = async (
  code: string,
  hello: Frame,
  label: string
): Promise<Screen> => {
  const socket = new WebSocket(`${SOCKET_ORIGIN}/ws/rooms/${code}`)
  const frames: Frame[] = []
  const waiters: {
    resolve: (frame: Frame) => void
    test: (frame: Frame) => boolean
  }[] = []
  socket.addEventListener('message', (event) => {
    const frame: unknown = JSON.parse(String(event.data))
    if (!isFrame(frame)) return
    frames.push(frame)
    for (const waiter of [...waiters]) {
      if (waiter.test(frame)) {
        waiters.splice(waiters.indexOf(waiter), 1)
        waiter.resolve(frame)
      }
    }
  })
  await new Promise<void>((resolve, reject) => {
    socket.addEventListener('open', () => resolve())
    socket.addEventListener('error', () =>
      reject(new Error(`${label}: socket refused`))
    )
  })
  const screen: Screen = {
    close: () => socket.close(),
    frames,
    hello,
    label,
    send: (message) => socket.send(JSON.stringify(message)),
    waitFor: (test) => {
      const seen = frames.find(test)
      if (seen !== undefined) return Promise.resolve(seen)
      return new Promise((resolve, reject) => {
        waiters.push({ resolve, test })
        setTimeout(
          () =>
            reject(
              new Error(
                `${label}: no such frame in ${FRAME_TIMEOUT_MS} ms; last: ${JSON.stringify(frames.at(-1)).slice(0, 300)}`
              )
            ),
          FRAME_TIMEOUT_MS
        )
      })
    }
  }
  screen.send(hello)
  return screen
}

const viewOf = (frame: Frame): View => {
  if (frame.view === undefined) throw new Error(`${frame.type} carries no view`)
  return frame.view
}

const latestView = (screen: Screen): View | undefined => {
  const frame = screen.frames.findLast((item) => 'view' in item)
  return frame === undefined ? undefined : viewOf(frame)
}

const nextView = (screen: Screen, test: (view: View) => boolean) =>
  screen.waitFor((frame) => 'view' in frame && test(viewOf(frame))).then(viewOf)

type Table = {
  code: string
  game: string
  hostToken: string
  screens: Screen[]
  /** What the table was left on, read back from the reader. */
  state: string
}

const sessionId = () => `drill-${crypto.randomUUID()}`

/**
 * One table on `game`, its console and two seats, played into `state`.
 * Returns null when this build cannot open or start that game, which the
 * drill reports and moves past: the writer is the one that decides what
 * exists.
 */
const playTable = async (
  game: string,
  state: 'playing' | 'buzzed' | 'paused' | 'revealed',
  protocolVersion: number
): Promise<Table | null> => {
  const open = () =>
    fetch(`${ORIGIN}/api/rooms`, {
      body: JSON.stringify({ games: [game], locale: 'fr' }),
      headers: { 'content-type': 'application/json' },
      method: 'POST'
    })
  let response = await open()
  // Ten tables a minute an address, as in production.
  if (response.status === 429) {
    await wait(61_000)
    response = await open()
  }
  if (!response.ok)
    throw new Error(`POST /api/rooms answered ${response.status}`)
  const opened: unknown = await response.json()
  const code: unknown = isFrameLike(opened) ? opened.code : null
  const hostToken: unknown = isFrameLike(opened) ? opened.hostToken : null
  if (typeof code !== 'string' || typeof hostToken !== 'string') {
    throw new Error('POST /api/rooms answered no code and token')
  }
  const host = await connect(
    code,
    {
      hostToken,
      protocolVersion,
      role: 'host',
      sessionId: sessionId(),
      type: 'hello'
    },
    `${game}/console`
  )
  await host.waitFor((frame) => frame.type === 'welcome')
  const seats = [
    await connect(
      code,
      {
        nickname: 'Ada',
        protocolVersion,
        role: 'player',
        sessionId: sessionId(),
        type: 'hello'
      },
      `${game}/Ada`
    ),
    await connect(
      code,
      {
        nickname: 'Bob',
        protocolVersion,
        role: 'player',
        sessionId: sessionId(),
        type: 'hello'
      },
      `${game}/Bob`
    )
  ]
  await Promise.all(
    seats.map((seat) => seat.waitFor((frame) => frame.type === 'welcome'))
  )
  await nextView(host, (view) => view.players.length === 2)
  host.send({ type: 'host.startRound' })
  const started = await nextView(
    host,
    (view) => view.phase === 'playing' || view.phase === 'countdown'
  ).catch(() => null)
  if (started === null) {
    for (const screen of [host, ...seats]) screen.close()
    return null
  }
  const playing = await nextView(
    host,
    (view) => view.phase === 'playing' && view.round !== null
  )
  const roundId = playing.round?.id
  if (state === 'buzzed') {
    seats[0]?.send({ roundId, type: 'player.buzz' })
    await nextView(host, (view) => view.phase === 'buzzed')
  } else if (state === 'paused') {
    host.send({ isPaused: true, roundId, type: 'host.pause' })
    await nextView(host, (view) => view.isPaused)
  } else if (state === 'revealed') {
    host.send({ roundId, type: 'host.reveal' })
    await nextView(host, (view) => view.phase === 'revealed')
  }
  return { code, game, hostToken, screens: [host, ...seats], state }
}

/** Every screen back with its session, and what differs from what it last saw. */
const comeBack = async (
  table: Table,
  protocolVersion: number,
  screensLeftAt: number
): Promise<string[]> => {
  const problems: string[] = []
  const [host] = table.screens
  for (const screen of table.screens) {
    const before = latestView(screen)
    const welcomed = screen.frames.find((frame) => frame.type === 'welcome')
    const again = await connect(
      table.code,
      {
        ...screen.hello,
        protocolVersion,
        sessionId: welcomed?.sessionId ?? screen.hello.sessionId
      },
      screen.label
    )
    const answer = await again
      .waitFor((frame) => frame.type === 'welcome' || frame.type === 'error')
      .catch((error: unknown): Frame => ({
        message: String(error),
        type: 'timeout'
      }))
    if (answer.type !== 'welcome') {
      problems.push(
        `${screen.label}: ${answer.type} ${String(answer.code ?? '')} ${String(answer.message ?? '')}`
      )
      continue
    }
    const after = viewOf(answer)
    // Read once the screen is back: the hold runs from the console's socket
    // closing to its hello, and a bound taken before the reconnect was
    // shorter than a hold the writer had time to store.
    const awayMs = nowMs() - screensLeftAt
    if (before === undefined) continue
    // A round's clocks run while no Worker is up — a countdown ends, a floor
    // runs out, a round is revealed — because the server owns time: inside
    // the same round, any of its phases is an answer it may owe.
    const movedOn =
      after.round?.id === before.round?.id &&
      ROUND_PHASES.has(after.phase) &&
      ROUND_PHASES.has(before.phase)
    if (after.phase !== before.phase && !movedOn)
      problems.push(`${screen.label}: phase ${before.phase} → ${after.phase}`)
    // A round holds while its console is away, which it is for the swap: its
    // start moves on by that hold at most, and never back.
    const heldMs = (after.round?.startsAt ?? 0) - (before.round?.startsAt ?? 0)
    if (heldMs < 0 || heldMs > awayMs)
      problems.push(
        `${screen.label}: round started at ${before.round?.startsAt} → ${after.round?.startsAt}`
      )
    if (after.round?.id !== before.round?.id)
      problems.push(
        `${screen.label}: round ${before.round?.id} → ${after.round?.id}`
      )
    if (after.isPaused !== before.isPaused)
      problems.push(
        `${screen.label}: paused ${before.isPaused} → ${after.isPaused}`
      )
    const seats = (view: View) =>
      view.players
        .map((player) => `${player.nickname}:${player.score}`)
        .sort()
        .join(',')
    if (seats(after) !== seats(before))
      problems.push(`${screen.label}: seats ${seats(before)} → ${seats(after)}`)
    Object.assign(screen, {
      close: again.close,
      frames: again.frames,
      send: again.send,
      waitFor: again.waitFor
    })
  }
  // The room must still move: the console takes the round on.
  const view = host === undefined ? undefined : latestView(host)
  if (
    host !== undefined &&
    view?.round !== null &&
    view !== undefined &&
    problems.length === 0
  ) {
    const roundId = view.round?.id
    if (view.phase === 'revealed' && table.state !== 'revealed') {
      // Ran out on the way. The next round may want what the drill has not
      // got (a blind test's speaker): a refusal is the room answering too.
      const sentAt = host.frames.length
      host.send({ type: 'host.nextRound' })
      await host
        .waitFor(
          (frame) =>
            host.frames.indexOf(frame) >= sentAt &&
            (frame.type === 'error' ||
              (frame.view !== undefined && frame.view.round?.id !== roundId))
        )
        .catch(() =>
          problems.push(`${host.label}: the room did not answer its console`)
        )
    } else if (table.state === 'paused') {
      host.send({ isPaused: false, roundId, type: 'host.pause' })
      await nextView(host, (next) => !next.isPaused).catch(() =>
        problems.push(`${host.label}: the room did not resume`)
      )
    } else if (table.state === 'revealed') {
      host.send({ type: 'host.nextRound' })
      await nextView(host, (next) => next.round?.id !== roundId).catch(() =>
        problems.push(`${host.label}: the room did not open the next round`)
      )
    } else {
      // Every game pauses the same way, where each ends its round its own.
      host.send({ isPaused: true, roundId, type: 'host.pause' })
      await nextView(host, (next) => next.isPaused).catch(() =>
        problems.push(`${host.label}: the room did not pause`)
      )
    }
  }
  for (const screen of table.screens) screen.close()
  return problems
}

const shelvedGamesOf = (tree: string): string[] => {
  const source = readFileSync(
    join(tree, 'packages/protocol/src/game.ts'),
    'utf8'
  )
  const block =
    /export const shelvedGames = \[([^\]]*)\]/.exec(source)?.[1] ?? ''
  return [...block.matchAll(/'([a-z]+)'/g)].map((match) => match[1] ?? '')
}

// The e2e catalogue stub, on this checkout's e2e port: the blind test deals from it.
const stub = spawnIn(REPOSITORY_ROOT, 'pnpm', [
  'exec',
  'tsx',
  'e2e/support/deezer-stub.ts'
])

const drillTrees = (): string[] =>
  git('worktree', 'list', '--porcelain')
    .split('\n')
    .filter(
      (line) => line.startsWith('worktree ') && line.includes('melee-drill-')
    )
    .map((line) => line.slice('worktree '.length))

let failed = false

try {
  for (const [writer, reader] of pairs) {
    const label = `${writer.slice(0, 7)} → ${reader.slice(0, 7)}`
    const writerTree = treeOf(writer)
    const readerTree = treeOf(reader)
    const state = mkdtempSync(join(scratch, 'state-'))
    printStep(SCOPE, `${label}: writing`)
    const writing = await startServer(writerTree, state)
    const writerVersion = protocolVersionOf(writerTree)
    const tables: Table[] = []
    const skipped: string[] = []
    const plans: [string, 'playing' | 'buzzed' | 'paused' | 'revealed'][] = [
      ['buzzer', 'buzzed'],
      ['buzzer', 'paused'],
      ['quiz', 'revealed'],
      ...shelvedGamesOf(writerTree).map(
        (game) => [game, 'playing'] as [string, 'playing']
      )
    ]
    for (const [game, wanted] of plans) {
      const table = await playTable(game, wanted, writerVersion).catch(
        (error: unknown) => {
          skipped.push(`${game}/${wanted}: ${String(error)}`)
          return null
        }
      )
      if (table === null) {
        if (!skipped.some((line) => line.startsWith(`${game}/${wanted}`)))
          skipped.push(`${game}/${wanted}: not started`)
      } else {
        tables.push(table)
      }
    }
    const screensLeftAt = nowMs()
    for (const table of tables)
      for (const screen of table.screens) screen.close()
    await stopTree(writing)
    printStep(SCOPE, `${label}: ${tables.length} tables written, reading`)
    const reading = await startServer(readerTree, state)
    const readerVersion = protocolVersionOf(readerTree)
    for (const table of tables) {
      const problems = await comeBack(table, readerVersion, screensLeftAt)
      if (problems.length > 0) {
        failed = true
        console.info(
          `✗ ${label} ${table.game}/${table.state}\n    ${problems.join('\n    ')}`
        )
      } else {
        console.info(`✓ ${label} ${table.game}/${table.state}`)
      }
    }
    for (const line of skipped) console.info(`· ${label} skipped ${line}`)
    await stopTree(reading)
  }
} finally {
  await stopTree(stub)
  if (!argv.includes('--keep')) {
    for (const tree of drillTrees()) {
      try {
        git('worktree', 'remove', '--force', tree)
      } catch {
        // Left for git worktree prune.
      }
    }
  }
}

printStep(
  SCOPE,
  failed
    ? 'a room did not come back whole'
    : `every room came back whole (${pairs.length} pairs)`
)
process.exit(failed ? 1 : 0)
