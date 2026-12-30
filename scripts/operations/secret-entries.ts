/**
 * The Bitwarden entries the operations scripts read, by name, in the personal
 * account. Each secret lives there only: never in a file of this repository.
 * docs/operations/secrets.md says what each one must hold.
 */
export const SECRET_ENTRIES = {
  cloudflareDeployToken: {
    production: 'melee Cloudflare deploy production',
    staging: 'melee Cloudflare deploy staging'
  },
  /** Reads the account's figures: `pnpm usage` and `pnpm storage`. */
  cloudflareToken: 'Cloudflare Pages token',
  githubToken: 'Github PAT'
} as const
