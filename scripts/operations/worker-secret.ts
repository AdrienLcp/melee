import { join } from 'node:path'
import { parseArgs } from 'node:util'

import { readSecret } from './bitwarden.ts'
import { HOSTING } from './hosting.ts'
import {
  exitWithError,
  printStep,
  REPOSITORY_ROOT,
  runCommand
} from './shell.ts'

const SCOPE = 'worker:secret'
const ENVIRONMENTS = ['production', 'staging'] as const

const USAGE = `pnpm worker:secret — sets a secret of one environment's Worker from its
Bitwarden entry, the value going from Bitwarden to cf without being
printed or written. Run it after adding or renewing a value the Worker reads
at run time.

Usage: pnpm worker:secret <NAME> <entry> --env <production|staging> [--dry-run]

  <NAME>      the variable the Worker reads (ADMIN_TOKEN)
  <entry>     the personal Bitwarden entry holding it ("melee ADMIN_TOKEN staging")
  --env       the Worker to set it on: production (melee) or staging (melee-staging)
  --dry-run   read the entry, say what would be set, set nothing
  -h, --help  this help

Needs cf and cloudflare.config.ts in HOSTING.workerDirectory (hosting.ts), the Worker
deployed once, and this machine logged in to Cloudflare (\`cf auth login\`).
Exits 0 once set, 1 when a secret cannot be read or cf refuses, 2 on a
bad option.`

const readOptions = () => {
  try {
    return parseArgs({
      allowPositionals: true,
      options: {
        'dry-run': { type: 'boolean' },
        env: { type: 'string' },
        help: { short: 'h', type: 'boolean' }
      }
    })
  } catch (error) {
    process.stderr.write(
      `${SCOPE}: ${error instanceof Error ? error.message : String(error)}\n${USAGE}\n`
    )
    process.exit(2)
  }
}

const { positionals, values } = readOptions()
if (values.help) {
  process.stdout.write(`${USAGE}\n`)
  process.exit(0)
}

const [name, entry] = positionals
if (
  !name ||
  !entry ||
  positionals.length > 2 ||
  !/^[A-Z][A-Z0-9_]*$/.test(name) ||
  // the entry reaches `bw get` through the shell: letters, digits, spaces, dots and dashes only
  !/^[\w .-]+$/.test(entry)
) {
  process.stderr.write(
    `${SCOPE}: give the variable in capitals, then the Bitwarden entry (letters, digits, spaces, dots, dashes)\n${USAGE}\n`
  )
  process.exit(2)
}

const environment = ENVIRONMENTS.find((known) => known === values.env)
if (!environment) {
  process.stderr.write(
    `${SCOPE}: --env takes production or staging\n${USAGE}\n`
  )
  process.exit(2)
}

const secret = readSecret(entry)
const value =
  secret.status === 'success' ? secret.data : exitWithError(SCOPE, secret.error)
const workerName = HOSTING.workerNames[environment]

if (values['dry-run']) {
  printStep(
    SCOPE,
    `dry run: would set ${name} on ${environment} from "${entry}" with cf workers secrets update --worker ${workerName}`
  )
  process.exit(0)
}

// a token left in the terminal would win over the login
const { CLOUDFLARE_API_TOKEN: _token, ...loginEnv } = process.env

// the value reaches cf on stdin only; its own output stays on the console
const set = runCommand(
  `pnpm exec cf workers secrets update ${name} --worker ${workerName} --type secret_text`,
  {
    cwd: join(REPOSITORY_ROOT, HOSTING.workerDirectory),
    env: {
      ...loginEnv,
      CLOUDFLARE_ACCOUNT_ID: HOSTING.cloudflareAccountId
    },
    input: value
  }
)
if (!set) {
  exitWithError(SCOPE, `cf refused ${name}: see docs/operations/hosting.md`)
}

printStep(SCOPE, `${name} set on ${environment} from "${entry}"`)
