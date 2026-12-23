import { setTimeout as wait } from 'node:timers/promises'
import { parseArgs } from 'node:util'

import { HOSTING } from './hosting.ts'
import { exitWithError, printStep, readCommand } from './shell.ts'

const SCOPE = 'ci:watch'
const RUN_LOOKUP_ATTEMPTS = 15
const RUN_LOOKUP_INTERVAL_MS = 2000
const POLL_INTERVAL_MS = 30_000
const FAILED_LOG_LINES = 60
const REPOSITORY = HOSTING.githubRepository

const USAGE = `pnpm ci:watch — the CI run of a pushed commit: each job once as it ends,
then the failing steps' log when one is red. Run it after a push, or to read
why a run failed. Reads GitHub only; changes nothing.

Usage: pnpm ci:watch [<sha>] [--workflow <file>] [--branch <name>] [--no-wait | --fail-fast]

  <sha>              commit whose run to read, full or short (default: HEAD)
  --workflow <file>  the workflow file to read (default: ci.yaml)
  --branch <name>    the run of that branch: a landed commit has one on land/*
                     and one on main (default: the newest)
  --no-wait          print where the run stands and stop
  --fail-fast        stop at the first red job, while the others still run
  -h, --help         this help

Needs gh logged in (gh auth status).
Exits 0 on a green run, 1 on a red one (even still running) or when no run is
found, 2 on a bad option, 3 when --no-wait finds it still running.
docs/operations/troubleshooting.md says what to do with a failure.`

type Job = { conclusion: string; name: string; status: string }
type Run = { conclusion: string; jobs: Job[]; status: string; url: string }

const describeError = (error: unknown) =>
  error instanceof Error ? error.message : String(error)

const readOptions = () => {
  try {
    return parseArgs({
      allowPositionals: true,
      options: {
        branch: { type: 'string' },
        'fail-fast': { type: 'boolean' },
        help: { short: 'h', type: 'boolean' },
        'no-wait': { type: 'boolean' },
        workflow: { default: 'ci.yaml', type: 'string' }
      }
    })
  } catch (error) {
    process.stderr.write(`${SCOPE}: ${describeError(error)}\n${USAGE}\n`)
    process.exit(2)
  }
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null

const textOf = (value: unknown) => (typeof value === 'string' ? value : '')

const parseRun = (json: string): Run | null => {
  try {
    const body: unknown = JSON.parse(json)
    if (!isRecord(body)) return null
    const jobs = Array.isArray(body.jobs) ? body.jobs.filter(isRecord) : []

    return {
      conclusion: textOf(body.conclusion),
      jobs: jobs.map((job) => ({
        conclusion: textOf(job.conclusion),
        name: textOf(job.name),
        status: textOf(job.status)
      })),
      status: textOf(body.status),
      url: textOf(body.url)
    }
  } catch {
    return null
  }
}

const { positionals, values } = readOptions()
if (values.help) {
  process.stdout.write(`${USAGE}\n`)
  process.exit(0)
}
const workflow = values.workflow
if (!/^[\w.-]+\.ya?ml$/.test(workflow)) {
  process.stderr.write(
    `${SCOPE}: --workflow takes a file name such as ci.yaml\n${USAGE}\n`
  )
  process.exit(2)
}
const branch = values.branch
if (branch !== undefined && !/^[\w./-]+$/.test(branch)) {
  process.stderr.write(`${SCOPE}: --branch takes a branch name\n${USAGE}\n`)
  process.exit(2)
}

const findRun = async (sha: string, attemptsLeft: number): Promise<string> => {
  const { stdout } = readCommand(
    `gh run list -R ${REPOSITORY} --workflow ${workflow} --commit ${sha}${branch === undefined ? '' : ` --branch ${branch}`} --json databaseId -q ".[0].databaseId"`
  )
  if (stdout || attemptsLeft <= 1) return stdout
  await wait(RUN_LOOKUP_INTERVAL_MS)

  return findRun(sha, attemptsLeft - 1)
}

const readRun = (runId: string) => {
  const { ok, stdout } = readCommand(
    `gh run view ${runId} -R ${REPOSITORY} --json status,conclusion,url,jobs`
  )

  return ok ? parseRun(stdout) : null
}

const given = positionals[0]?.trim()
if (given !== undefined && !/^[0-9a-f]{7,40}$/i.test(given)) {
  process.stderr.write(`${SCOPE}: "${given}" is not a commit sha\n${USAGE}\n`)
  process.exit(2)
}
// gh matches the full sha only
const sha =
  readCommand(`git rev-parse ${given ?? 'HEAD'}`).stdout ||
  exitWithError(SCOPE, `unknown commit ${given}: git fetch first`)

const runId =
  (await findRun(sha, RUN_LOOKUP_ATTEMPTS)) ||
  exitWithError(
    SCOPE,
    `no ${workflow} run for ${sha.slice(0, 7)}: is it pushed, and gh logged in?`
  )

const isRed = ({ conclusion, status }: Job) =>
  status === 'completed' && conclusion !== 'success' && conclusion !== 'skipped'

const reported = new Set<string>()
const reportEndedJobs = (run: Run) => {
  for (const job of run.jobs) {
    if (job.status !== 'completed' || reported.has(job.name)) continue
    reported.add(job.name)
    printStep(
      SCOPE,
      `${isRed(job) ? 'FAIL' : 'ok  '} ${job.name} (${job.conclusion})`
    )
  }
}

const follow = async (): Promise<Run> => {
  const run =
    readRun(runId) ?? exitWithError(SCOPE, `could not read run ${runId}`)
  reportEndedJobs(run)
  if (run.status === 'completed' || values['no-wait']) return run
  if (values['fail-fast'] && run.jobs.some(isRed)) return run
  await wait(POLL_INTERVAL_MS)

  return follow()
}

printStep(SCOPE, `${workflow} run ${runId} for ${sha.slice(0, 7)}`)
const run = await follow()

if (run.status !== 'completed') {
  const running = run.jobs.filter((job) => job.status !== 'completed').length
  printStep(SCOPE, `still running (${running} jobs left): ${run.url}`)
  if (run.jobs.some(isRed)) {
    exitWithError(SCOPE, `already red: its log is pnpm ci:watch ${sha}`)
  }
  process.exit(3)
}
if (run.conclusion === 'success') {
  printStep(SCOPE, `green: ${run.url}`)
  process.exit(0)
}

const failedLog = readCommand(
  `gh run view ${runId} -R ${REPOSITORY} --log-failed`
)
if (!failedLog.ok) {
  exitWithError(SCOPE, `could not read the failed log: ${run.url}`)
}
const log = failedLog.stdout
// each line is `job<TAB>step<TAB>timestamp text`; what matters ends at the job's first ##[error]
const linesByJob = Map.groupBy(
  log.split('\n'),
  (line) => line.split('\t')[0] ?? ''
)
for (const [job, lines] of linesByJob) {
  const errorAt = lines.findIndex((line) => line.includes('##[error]'))
  const end = errorAt === -1 ? lines.length : errorAt + 1
  const excerpt = lines
    .slice(Math.max(0, end - FAILED_LOG_LINES), end)
    .map((line) => line.replace(/^[^\t]*\t[^\t]*\t\S+ /, ''))
  process.stdout.write(`\n== ${job}\n${excerpt.join('\n')}\n`)
}
exitWithError(
  SCOPE,
  `${run.conclusion}: ${run.url} — rerun once fixed: gh run rerun ${runId} --failed`
)
