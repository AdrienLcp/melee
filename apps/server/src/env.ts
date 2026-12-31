import { z } from 'zod'

const listedOrigins = (value: string) =>
  value
    .split(',')
    .map((origin) => origin.trim())
    .filter((origin) => origin !== '')

/** A browser sends `https://x.com`, never `https://x.com/` or `HTTPS://X.com`: an entry written another way would never match. */
const isExactOrigin = (entry: string) =>
  URL.canParse(entry) && new URL(entry).origin === entry

const envSchema = z.object({
  /** A Worker secret (`wrangler secret put ADMIN_TOKEN`) that opens `/api/admin/*`; absent, those routes answer 404. */
  ADMIN_TOKEN: z.string().optional(),
  /**
   * Comma-separated origins besides the server's own that may call the API
   * from a page. None by default: production serves its own pages, and the
   * Vite dev proxy drops the `Origin` it would otherwise forward.
   */
  ALLOWED_ORIGINS: z
    .string()
    .default('')
    .refine((value) => listedOrigins(value).every(isExactOrigin), {
      message: 'Each entry must be an origin exactly as a browser sends it'
    }),
  /** A Worker secret, production's alone: reads what the account spent (_Account Analytics · Read_). Absent, the hourly usage check fails and says so by mail. */
  CLOUDFLARE_ANALYTICS_TOKEN: z.string().optional(),
  DEEZER_API_URL: z.url().default('https://api.deezer.com'),
  /** `staging` on staging: which back office a bug report's mail links to. */
  DEPLOYMENT: z.enum(['production', 'staging']).default('production'),
  /**
   * Where every room and wall pairing is created. Absent means `eu`, so a
   * deploy can only leave the Union by saying so; `none` is for the local
   * runtime alone, which refuses a jurisdiction (`docs/operations/hosting.md`).
   */
  DURABLE_OBJECT_JURISDICTION: z.enum(['eu', 'none']).default('eu'),
  /** Set by the deploy job to the commit it ships. Absent from a checkout. */
  GIT_COMMIT: z.string().optional(),
  /** Set beside it: when that commit was made, in seconds since the epoch (`git log -1 --format=%ct`). */
  GIT_COMMIT_EPOCH: z.coerce.number().int().positive().optional(),
  /** `false` on staging, which a search engine must never list beside the real address. */
  INDEXABLE: z.stringbool().default(true),
  /**
   * `true` on staging alone: the games on trial (`trialGames`) are served and
   * offered there, and refused wherever this is off. Read at run time, since
   * both Workers are built from one config.
   */
  TRIAL_GAMES: z.stringbool().default(false)
})

export const parsedEnv = (source: Record<string, string | undefined>) => {
  const result = envSchema.safeParse(source)
  if (!result.success) {
    throw new Error(`Invalid environment: ${z.prettifyError(result.error)}`)
  }
  return result.data
}

const parsed = parsedEnv(process.env)

const SHORT_COMMIT_LENGTH = 7
const MILLISECONDS_PER_SECOND = 1000

export const env = {
  ...parsed,
  allowedOrigins: listedOrigins(parsed.ALLOWED_ORIGINS),
  build: parsed.GIT_COMMIT?.slice(0, SHORT_COMMIT_LENGTH) ?? 'dev',
  committedAt:
    parsed.GIT_COMMIT_EPOCH === undefined
      ? null
      : parsed.GIT_COMMIT_EPOCH * MILLISECONDS_PER_SECOND
}
