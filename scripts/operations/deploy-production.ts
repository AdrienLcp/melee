import { setTimeout as wait } from 'node:timers/promises'
import { parseArgs } from 'node:util'

import { HOSTING } from './hosting.ts'
import {
  exitWithError,
  printStep,
  readCommand,
  REPOSITORY_ROOT,
  runCommand
} from './shell.ts'

/**
 * `pnpm deploy:production` — puts a commit of `main` in production through
 * `deploy-production.yaml`, follows the run, then reads `/api/health` to
 * prove which commit production serves. Nothing is built on this machine.
 *
 *   pnpm deploy:production                     the commit staging runs
 *   pnpm deploy:production --commit abc1234    any commit of main (also the rollback)
 *   pnpm deploy:production --dry-run           prints what it would run, runs nothing
 *   pnpm deploy:production --force             deploys even while a table plays
 *
 * A deploy cuts no socket: each room's Durable Object takes the new code
 * between two frames and its screens stay where they are. What a table can
 * see is a new PROTOCOL_VERSION: a screen whose page cannot read the new
 * views reloads onto the new build, a second or two. So when the commit
 * changes the protocol production speaks, it first reads `rooms_live`: a
 * room with a seat that moved in the last `PLAYING_WITHIN_MINUTES` is a table
 * playing, and the deploy is refused until it ends (or `--force`).
 *
 * Needs `gh` logged in and the wrangler login. Exits 0 once production
 * reports the commit, 1 when a table plays or the dispatch, the run or the
 * check fails, 2 on a bad option.
 * docs/operations/deploying.md has the errors the workflow can answer.
 */

const SCOPE = 'deploy:production'
const WORKFLOW = 'deploy-production.yaml'
const RUN_LOOKUP_ATTEMPTS = 15
const RUN_LOOKUP_INTERVAL_MS = 2000
const ACTIONS_URL = `https://github.com/${HOSTING.githubRepository}/actions`
const SHORT_SHA_LENGTH = 7
/** A quiz reveal read aloud or a break between two games sits this long without a frame. */
const PLAYING_WITHIN_MINUTES = 15
const SERVER_DIRECTORY = `${REPOSITORY_ROOT}apps/server`

const USAGE = `Usage: pnpm deploy:production [--commit <sha>] [--dry-run] [--force]

  --commit <sha>  commit of main to deploy, full or short (default: the one staging runs)
  --dry-run       print the commands, run nothing
  --force         deploy even while a table plays
  -h, --help      this help`

const describeError = (error: unknown) =>
  error instanceof Error ? error.message : String(error)

/** The commit `/api/health` reports, or null when the Worker did not answer. */
type Health = { build: string; protocolVersion: number | null }

const readHealth = async (domain: string): Promise<Health | null> => {
  try {
    const response = await fetch(`https://${domain}/api/health`)
    if (!response.ok) return null
    const body: unknown = await response.json()

    return typeof body === 'object' &&
      body !== null &&
      'build' in body &&
      typeof body.build === 'string'
      ? {
          build: body.build,
          protocolVersion:
            'protocolVersion' in body &&
            typeof body.protocolVersion === 'number'
              ? body.protocolVersion
              : null
        }
      : null
  } catch {
    return null
  }
}

const readServedBuild = async (domain: string): Promise<string | null> =>
  (await readHealth(domain))?.build ?? null

/** The protocol a commit speaks, read from its source; null when git does not have it. */
const readProtocolVersionOf = (sha: string): number | null => {
  const { ok, stdout } = readCommand(
    `git show ${sha}:packages/protocol/src/version.ts`
  )
  const match = ok ? /PROTOCOL_VERSION = (\d+)/.exec(stdout) : null

  return match === null ? null : Number(match[1])
}

const readOptions = () => {
  try {
    return parseArgs({
      options: {
        commit: { type: 'string' },
        'dry-run': { type: 'boolean' },
        force: { type: 'boolean' },
        help: { short: 'h', type: 'boolean' }
      }
    }).values
  } catch (error) {
    process.stderr.write(`${SCOPE}: ${describeError(error)}\n${USAGE}\n`)
    process.exit(2)
  }
}

type LiveTable = {
  code: string
  game: string | null
  idleMinutes: number
  seats: number
}

/** The production rooms holding a seat that moved lately, or null when D1 did not answer. */
const readPlayingTables = (): LiveTable[] | null => {
  const sql = `SELECT code, game, seat_count AS seats, CAST((unixepoch() * 1000 - updated_at) / 60000 AS INTEGER) AS idleMinutes FROM rooms_live WHERE seat_count > 0 AND updated_at > (unixepoch() - ${PLAYING_WITHIN_MINUTES * 60}) * 1000 ORDER BY updated_at DESC`
  const { ok, stdout } = readCommand(
    `pnpm exec wrangler d1 execute OBSERVABILITY --remote --json --command "${sql}"`,
    { cwd: SERVER_DIRECTORY }
  )
  if (!ok) return null
  try {
    const parsed: unknown = JSON.parse(stdout.slice(stdout.indexOf('[')))
    const first: unknown = Array.isArray(parsed) ? parsed[0] : null

    return typeof first === 'object' &&
      first !== null &&
      'results' in first &&
      Array.isArray(first.results)
      ? first.results
      : null
  } catch {
    return null
  }
}

const readLatestRunId = () =>
  readCommand(
    `gh run list -R ${HOSTING.githubRepository} --workflow ${WORKFLOW} --limit 1 --json databaseId -q ".[0].databaseId"`
  ).stdout

/** Run ids only grow: the dispatched run is the first one newer than `previousRunId`. */
const findRunAfter = async (
  previousRunId: string,
  attemptsLeft: number
): Promise<string> => {
  const latest = readLatestRunId()
  if ((latest && latest !== previousRunId) || attemptsLeft <= 1) {
    return latest === previousRunId ? '' : latest
  }
  await wait(RUN_LOOKUP_INTERVAL_MS)

  return findRunAfter(previousRunId, attemptsLeft - 1)
}

const options = readOptions()

if (options.help) {
  process.stdout.write(`${USAGE}\n`)
  process.exit(0)
}

const commit = options.commit?.trim()
if (commit !== undefined && !/^[0-9a-f]{7,40}$/i.test(commit)) {
  process.stderr.write(`${SCOPE}: "${commit}" is not a commit sha\n${USAGE}\n`)
  process.exit(2)
}

const expected =
  commit ?? (await readServedBuild(HOSTING.stagingDomain)) ?? undefined
printStep(
  SCOPE,
  `deploying ${expected ?? 'the commit staging runs (staging did not answer)'}`
)

const production = await readHealth(HOSTING.productionDomain)
const targetProtocol =
  expected === undefined ? null : readProtocolVersionOf(expected)
const keepsProtocol =
  production?.protocolVersion != null &&
  production.protocolVersion === targetProtocol

if (keepsProtocol) {
  printStep(
    SCOPE,
    `protocol ${targetProtocol}, as production speaks: no screen at a table sees this deploy`
  )
} else {
  printStep(
    SCOPE,
    `protocol ${production?.protocolVersion ?? '?'} → ${targetProtocol ?? '?'}: a screen whose page cannot read the new views reloads onto the new build`
  )
  const tables = readPlayingTables()
  if (tables === null) {
    if (!options.force) {
      exitWithError(
        SCOPE,
        'could not read the live rooms (is wrangler logged in?): --force to deploy without looking'
      )
    }
    printStep(SCOPE, '--force: deploying without reading the live rooms')
  } else if (tables.length > 0) {
    const listed = tables
      .map(
        ({ code, game, idleMinutes, seats }) =>
          `${code} (${game ?? 'no game'}, ${seats} seats, ${idleMinutes} min ago)`
      )
      .join(', ')
    if (!options.force) {
      exitWithError(
        SCOPE,
        `a table is playing: ${listed}. Its screens would reload mid-round; wait for it to end, or --force`
      )
    }
    printStep(SCOPE, `--force: deploying over ${listed}`)
  } else {
    printStep(
      SCOPE,
      `no table played in the last ${PLAYING_WITHIN_MINUTES} minutes`
    )
  }
}

const dispatch = `gh workflow run ${WORKFLOW} -R ${HOSTING.githubRepository}${commit ? ` -f commit=${commit}` : ''}`

if (options['dry-run']) {
  printStep(SCOPE, `would run: ${dispatch}`)
  printStep(
    SCOPE,
    `then: gh run watch <id> --exit-status, and read https://${HOSTING.productionDomain}/api/health`
  )
  printStep(SCOPE, 'dry run: nothing dispatched')
  process.exit(0)
}

const previousRunId = readLatestRunId()
if (!runCommand(dispatch)) {
  exitWithError(SCOPE, `could not start ${WORKFLOW}: is gh logged in?`)
}

const runId = await findRunAfter(previousRunId, RUN_LOOKUP_ATTEMPTS)
if (!runId) {
  printStep(SCOPE, `dispatched; follow the run on ${ACTIONS_URL}`)
  process.exit(0)
}

printStep(SCOPE, `watching run ${runId}`)
if (
  !runCommand(
    `gh run watch ${runId} -R ${HOSTING.githubRepository} --exit-status`
  )
) {
  exitWithError(
    SCOPE,
    `the run failed: ${ACTIONS_URL}/runs/${runId} — see docs/operations/deploying.md`
  )
}

const served =
  (await readServedBuild(HOSTING.productionDomain)) ??
  exitWithError(
    SCOPE,
    `the run is green but https://${HOSTING.productionDomain}/api/health did not answer`
  )
const matches =
  expected === undefined ||
  served.slice(0, SHORT_SHA_LENGTH) === expected.slice(0, SHORT_SHA_LENGTH)
if (!matches) {
  exitWithError(
    SCOPE,
    `production serves ${served}, expected ${expected}: a newer run may have deployed after this one`
  )
}

printStep(
  SCOPE,
  `production serves ${served}: https://${HOSTING.productionDomain} — finish the go-live checklist: docs/operations/deploying.md`
)
