import { setTimeout as wait } from 'node:timers/promises'
import { parseArgs } from 'node:util'

import { HOSTING } from './hosting.ts'
import { exitWithError, printStep, readCommand, runCommand } from './shell.ts'

/**
 * `pnpm deploy:production` — puts a commit of `main` in production through
 * `deploy-production.yaml`, follows the run, then reads `/api/health` to
 * prove which commit production serves. Nothing is built on this machine.
 *
 *   pnpm deploy:production                     the commit staging runs
 *   pnpm deploy:production --commit abc1234    any commit of main (also the rollback)
 *   pnpm deploy:production --dry-run           prints what it would run, runs nothing
 *
 * Needs `gh` logged in. Exits 0 once production reports the commit, 1 when
 * the dispatch, the run or the check fails, 2 on a bad option.
 * docs/operations/deploying.md has the errors the workflow can answer.
 */

const SCOPE = 'deploy:production'
const WORKFLOW = 'deploy-production.yaml'
const RUN_LOOKUP_ATTEMPTS = 15
const RUN_LOOKUP_INTERVAL_MS = 2000
const ACTIONS_URL = `https://github.com/${HOSTING.githubRepository}/actions`
const SHORT_SHA_LENGTH = 7

const USAGE = `Usage: pnpm deploy:production [--commit <sha>] [--dry-run]

  --commit <sha>  commit of main to deploy, full or short (default: the one staging runs)
  --dry-run       print the commands, run nothing
  -h, --help      this help`

const describeError = (error: unknown) =>
  error instanceof Error ? error.message : String(error)

/** The commit `/api/health` reports, or null when the Worker did not answer. */
const readServedBuild = async (domain: string): Promise<string | null> => {
  try {
    const response = await fetch(`https://${domain}/api/health`)
    if (!response.ok) return null
    const body: unknown = await response.json()

    return typeof body === 'object' &&
      body !== null &&
      'build' in body &&
      typeof body.build === 'string'
      ? body.build
      : null
  } catch {
    return null
  }
}

const readOptions = () => {
  try {
    return parseArgs({
      options: {
        commit: { type: 'string' },
        'dry-run': { type: 'boolean' },
        help: { short: 'h', type: 'boolean' }
      }
    }).values
  } catch (error) {
    process.stderr.write(`${SCOPE}: ${describeError(error)}\n${USAGE}\n`)
    process.exit(2)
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
