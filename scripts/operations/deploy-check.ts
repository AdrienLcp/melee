// cspell:words timeago
import { HOSTING } from './hosting.ts'
import {
  exitOnHelp,
  exitWithError,
  printStep,
  readCommand,
  runCommand
} from './shell.ts'

exitOnHelp(`pnpm deploy:check — follows the last production deploy to its end, then prints
the commit production serves. Reads only: run it after pnpm deploy:production,
or at any time to see what is live.

Usage: pnpm deploy:check [-h, --help]

Needs gh logged in. Exits 0 when the deploy is green and production answers,
1 otherwise. docs/operations/deploying.md`)

const SCOPE = 'deploy:check'

const { stdout: runId } = readCommand(
  `gh run list -R ${HOSTING.githubRepository} --workflow ${HOSTING.productionWorkflow} --limit 1 --json databaseId -q ".[0].databaseId"`
)
if (!runId) {
  exitWithError(SCOPE, 'could not read the last deploy: is gh logged in?')
}
// GitHub lists a run a few seconds after its dispatch: its age tells the one before apart.
const { stdout: age } = readCommand(
  `gh run view ${runId} -R ${HOSTING.githubRepository} --json createdAt --template "{{timeago .createdAt}}"`
)
printStep(SCOPE, `last deploy started ${age}`)

const readServedBuild = async (): Promise<string | null> => {
  try {
    const response = await fetch(
      `https://${HOSTING.productionDomain}/api/health`
    )
    const body: unknown = response.ok ? await response.json() : null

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

const isGreen = runCommand(
  `gh run watch ${runId} -R ${HOSTING.githubRepository} --exit-status`
)
const served = await readServedBuild()

printStep(SCOPE, `production serves ${served ?? 'nothing: it did not answer'}`)

if (!isGreen) {
  exitWithError(
    SCOPE,
    `the last deploy failed: https://github.com/${HOSTING.githubRepository}/actions/runs/${runId}`
  )
}
if (served === null) {
  process.exit(1)
}
