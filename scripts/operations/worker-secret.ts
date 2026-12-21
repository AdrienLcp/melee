import { join } from 'node:path'
import { parseArgs } from 'node:util'

import { readSecret } from './bitwarden.ts'
import { HOSTING } from './hosting.ts'
import { SECRET_ENTRIES } from './secret-entries.ts'
import {
  exitWithError,
  printStep,
  REPOSITORY_ROOT,
  runCommand
} from './shell.ts'

const SCOPE = 'worker:secret'
const ENVIRONMENTS = ['production', 'staging'] as const

const USAGE = `pnpm worker:secret — sets a secret of one environment's Worker from its
Bitwarden entry, the value going from Bitwarden to Wrangler without being
printed or written. Run it after adding or renewing a value the Worker reads
at run time.

Usage: pnpm worker:secret <NAME> <entry> --env <production|staging> [--dry-run]

  <NAME>      the variable the Worker reads (ADMIN_TOKEN)
  <entry>     the personal Bitwarden entry holding it ("melee ADMIN_TOKEN staging")
  --env       the Worker to set it on: production (melee) or staging (melee-staging)
  --dry-run   read both secrets, say what would be set, set nothing
  -h, --help  this help

Needs wrangler and wrangler.jsonc in HOSTING.workerDirectory (hosting.ts), the Worker
deployed once, and the environment's Bitwarden deploy token
("${SECRET_ENTRIES.cloudflareDeployToken.production}" or
"${SECRET_ENTRIES.cloudflareDeployToken.staging}", docs/operations/secrets.md).
Exits 0 once set, 1 when a secret cannot be read or Wrangler refuses, 2 on a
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

const unwrap = (secret: ReturnType<typeof readSecret>) =>
  secret.status === 'success' ? secret.data : exitWithError(SCOPE, secret.error)

const value = unwrap(readSecret(entry))
const cloudflareToken = unwrap(
  readSecret(SECRET_ENTRIES.cloudflareDeployToken[environment])
)
const wranglerEnv = environment === 'staging' ? ' --env staging' : ''

if (values['dry-run']) {
  printStep(
    SCOPE,
    `dry run: would set ${name} on ${environment} from "${entry}" with wrangler secret put${wranglerEnv}`
  )
  process.exit(0)
}

// the value reaches Wrangler on stdin only; its own output stays on the console
const set = runCommand(`pnpm exec wrangler secret put ${name}${wranglerEnv}`, {
  cwd: join(REPOSITORY_ROOT, HOSTING.workerDirectory),
  env: {
    ...process.env,
    CLOUDFLARE_ACCOUNT_ID: HOSTING.cloudflareAccountId,
    CLOUDFLARE_API_TOKEN: cloudflareToken
  },
  input: value
})
if (!set) {
  exitWithError(
    SCOPE,
    `wrangler refused ${name}: see docs/operations/hosting.md`
  )
}

printStep(SCOPE, `${name} set on ${environment} from "${entry}"`)
