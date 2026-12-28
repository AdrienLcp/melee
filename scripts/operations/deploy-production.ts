import { parseArgs } from 'node:util'

import { HOSTING } from './hosting.ts'
import { exitWithError, printStep, runCommand } from './shell.ts'

const SCOPE = 'deploy:production'

const USAGE = `pnpm deploy:production — starts the production deploy, and nothing else: it
looks at no table and waits for no result.

Usage: pnpm deploy:production [--commit <sha>] [--dry-run]

  --commit <sha>  commit of main to deploy, full or short; also the rollback
                  (default: the one staging runs)
  --dry-run       print the command, run nothing
  -h, --help      this help

Before, if you want to know who is playing: pnpm tables:live
After, to follow it and read what production serves: pnpm deploy:check

Needs gh logged in. Exits 0 once the deploy is started, 1 when it could not
start, 2 on a bad option. docs/operations/deploying.md`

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
    process.stderr.write(
      `${SCOPE}: ${error instanceof Error ? error.message : String(error)}\n${USAGE}\n`
    )
    process.exit(2)
  }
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

const dispatch = `gh workflow run ${HOSTING.productionWorkflow} -R ${HOSTING.githubRepository}${commit ? ` -f commit=${commit}` : ''}`

if (options['dry-run']) {
  printStep(SCOPE, `dry run, would run: ${dispatch}`)
  process.exit(0)
}

if (!runCommand(dispatch)) {
  exitWithError(SCOPE, 'could not start the deploy: is gh logged in?')
}

printStep(
  SCOPE,
  `started ${commit ?? 'the commit staging runs'}; pnpm deploy:check follows it`
)
