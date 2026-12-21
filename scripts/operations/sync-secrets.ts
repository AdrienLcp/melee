import { readSecret } from './bitwarden.ts'
import { HOSTING } from './hosting.ts'
import { SECRET_ENTRIES } from './secret-entries.ts'
import {
  exitOnHelp,
  exitWithError,
  printStep,
  readCommand,
  runCommand
} from './shell.ts'

exitOnHelp(`pnpm secrets:sync — writes the GitHub secrets the CI deploys read, from the
personal Bitwarden account: CLOUDFLARE_ACCOUNT_ID for the repository, and
CLOUDFLARE_API_TOKEN for each of the production and staging environments.
Run it for a new repository, or after renewing a Cloudflare deploy token.

Usage: pnpm secrets:sync [-h, --help]

Needs the Bitwarden CLI set up and the entries listed in
docs/operations/secrets.md. Writes the repository's and environments' secrets
on GitHub. Exits 0 once all are set, 1 when a secret cannot be read or written.`)

/**
 * Each deploy token is an *environment* secret: only a job that names that
 * environment, on a branch the environment accepts (`main`), can read it, so
 * the staging job never holds the token that replaces production.
 */

const SCOPE = 'secrets:sync'

const DEPLOY_ENVIRONMENTS = ['production', 'staging'] as const

const unwrap = (secret: ReturnType<typeof readSecret>) =>
  secret.status === 'success' ? secret.data : exitWithError(SCOPE, secret.error)

const githubToken = unwrap(readSecret(SECRET_ENTRIES.githubToken))
const deployTokens = DEPLOY_ENVIRONMENTS.map((environment) => ({
  environment,
  token: unwrap(readSecret(SECRET_ENTRIES.cloudflareDeployToken[environment]))
}))

const githubEnv = { ...process.env, GH_TOKEN: githubToken }

/** The value reaches `gh` on stdin: never on a command line, never printed. */
const setSecret = ({
  name,
  value,
  environment
}: {
  name: string
  value: string
  /** Absent for a repository secret. */
  environment?: string
}) => {
  const scope = environment === undefined ? '' : ` --env ${environment}`
  const { ok } = readCommand(
    `gh secret set ${name} -R ${HOSTING.githubRepository}${scope}`,
    { env: githubEnv, input: value }
  )
  const where = environment ?? 'repository'
  if (!ok) {
    exitWithError(
      SCOPE,
      `could not set ${name} (${where}): does "${SECRET_ENTRIES.githubToken}" still have access to ${HOSTING.githubRepository}?`
    )
  }
  printStep(SCOPE, `${name} set (${where})`)
}

setSecret({ name: 'CLOUDFLARE_ACCOUNT_ID', value: HOSTING.cloudflareAccountId })
for (const { environment, token } of deployTokens) {
  setSecret({ environment, name: 'CLOUDFLARE_API_TOKEN', value: token })
}

runCommand(`gh secret list -R ${HOSTING.githubRepository}`, { env: githubEnv })
for (const environment of DEPLOY_ENVIRONMENTS) {
  runCommand(
    `gh secret list -R ${HOSTING.githubRepository} --env ${environment}`,
    {
      env: githubEnv
    }
  )
}
