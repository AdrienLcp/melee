import { env } from 'cloudflare:workers'

import { ROOM_SOCKET_ROUTE } from '@melee/protocol/routes'

import { normalizeRoomCode } from '@melee/core/room/room-code'

import { env as serverEnv } from '@/env'
import { createHttpApp } from '@/infrastructure/http/http-app'
import { refuseForeignOrigins } from '@/infrastructure/http/origin-guard'
import {
  addressLimitsWith,
  limitRoomSocketsWith
} from '@/infrastructure/http/rate-limit'
import { registerHttpRoutes } from '@/infrastructure/http/routes'
import {
  isAppPage,
  shellLocaleFor,
  shellServedIn
} from '@/infrastructure/http/shell-document'
import {
  PRERENDER_MANIFEST,
  prerenderManifestSchema,
  ROOT_DOCUMENT,
  SHELL_DOCUMENT,
  robotsTxt,
  sitemapXml
} from '@/infrastructure/http/site-index'
import { logger } from '@/infrastructure/logging/logger'
import { mailBugReportsWith } from '@/infrastructure/reports/bug-report-mail'
import { keepServerReportsIn } from '@/infrastructure/reports/server-reports'
import { readSpendings } from '@/infrastructure/usage/cloudflare-usage'
import {
  checkUsageWith,
  USAGE_CHECK_CRON
} from '@/infrastructure/usage/usage-alert'
import { d1ReportStore } from '@/infrastructure/worker/d1-report-store'
import { d1ToldAlerts } from '@/infrastructure/worker/d1-told-alerts'
import {
  durableRoomDoor,
  durableWallPairings,
  roomObjectFor
} from '@/infrastructure/worker/durable-ports'

export { RoomObject } from '@/infrastructure/worker/room-object'
export { WallPairingObject } from '@/infrastructure/worker/wall-pairing-object'

const reports = d1ReportStore(env.OBSERVABILITY)

keepServerReportsIn(reports)

const app = createHttpApp()

/** Not a secret: `HOSTING` in `scripts/operations/hosting.ts` holds the same. */
const CLOUDFLARE_ACCOUNT_ID = '431a529079f2d76802b95056e39950f0'

/**
 * The `BUG_REPORT_MAIL` binding of `cloudflare.config.ts` sends to this address
 * alone, verified in the account's Email Routing, from the domain whose
 * Email Routing is on (`docs/observability.md`, _Alerts_).
 */
const BUG_REPORT_MAIL_TO = 'adrienlcp@gmail.com'
const BUG_REPORT_MAIL_FROM = 'melee@adrienlcp.com'

registerHttpRoutes({
  adminToken: serverEnv.ADMIN_TOKEN ?? null,
  app,
  bugReportLimiter: env.BUG_REPORT_LIMITER,
  limits: addressLimitsWith({
    adminRequests: env.ADMIN_LIMITER,
    bugReports: env.BUG_REPORT_ADDRESS_LIMITER,
    catalogueReads: env.CATALOGUE_LIMITER,
    clipReads: env.CLIP_LIMITER,
    coverReads: env.COVER_LIMITER,
    cspReports: env.CSP_REPORT_LIMITER,
    errorReports: env.REPORT_ADDRESS_LIMITER,
    mcpCalls: env.MCP_LIMITER,
    roomCreation: env.ROOM_CREATION_LIMITER,
    roomLookups: env.ROOM_LOOKUP_LIMITER,
    soundChecks: env.SOUND_CHECK_LIMITER,
    wallPairings: env.WALL_PAIRING_LIMITER,
    wallPolls: env.WALL_POLL_LIMITER
  }),
  mailBugReport: mailBugReportsWith({
    deployment: serverEnv.DEPLOYMENT,
    from: BUG_REPORT_MAIL_FROM,
    sender: env.BUG_REPORT_MAIL,
    to: BUG_REPORT_MAIL_TO
  }),
  reportLimiter: env.REPORT_LIMITER,
  reports,
  rooms: durableRoomDoor,
  walls: durableWallPairings
})

app.get(
  ROOM_SOCKET_ROUTE,
  refuseForeignOrigins({
    allowedOrigins: serverEnv.allowedOrigins,
    reads: true
  }),
  limitRoomSocketsWith(env.ROOM_SOCKET_LIMITER),
  async (context) => {
    const code = normalizeRoomCode(context.req.param('code'))

    return code === null
      ? context.text('No room behind this address', 404)
      : await roomObjectFor(code).fetch(context.req.raw)
  }
)

const readAsset = async (url: URL, path: string): Promise<string | null> => {
  const response = await env.ASSETS.fetch(new URL(path, url))

  return response.ok ? response.text() : null
}

/**
 * The root is the language chooser the build writes apart from the shell, which
 * the asset server would answer `/` with: the shell is `noindex`, and the root
 * is the one address every link to the site carries.
 */
app.get('/', async (context) => {
  const url = new URL(context.req.url)

  return env.ASSETS.fetch(new URL(ROOT_DOCUMENT, url))
})

app.get('/sitemap.xml', async (context) => {
  const url = new URL(context.req.url)
  const manifest = await readAsset(url, `/${PRERENDER_MANIFEST}`)
  const documents =
    manifest === null ? [] : prerenderManifestSchema.parse(JSON.parse(manifest))

  return context.body(sitemapXml({ documents, origin: url.origin }), 200, {
    'Cache-Control': 'no-cache',
    'Content-Type': 'application/xml'
  })
})

app.get('/robots.txt', async (context) => {
  const url = new URL(context.req.url)
  const rules = (await readAsset(url, '/robots.txt')) ?? ''

  return context.text(
    robotsTxt({ isIndexable: serverEnv.INDEXABLE, origin: url.origin, rules })
  )
})

/**
 * A page that names no language — a room's screens, a wall being paired — is
 * the shell, which the build writes `lang="en"`: served as built, a French
 * table's browser is told the page is English until the app's script says
 * otherwise. Asked from the asset server by its address alone, so no
 * condition of the request's turns the answer into a 304 with nothing to
 * write the language into. Any other page the build holds no document for is
 * the shell as built, where the app says nothing is there.
 */
app.get('*', async (context, next) => {
  const url = new URL(context.req.url)

  if (!isAppPage(url.pathname)) {
    return next()
  }

  const shell = await env.ASSETS.fetch(new URL(SHELL_DOCUMENT, url))
  const locale = shellLocaleFor({
    acceptLanguage: context.req.header('Accept-Language') ?? null,
    pathname: url.pathname
  })

  return locale === null ? shell : shellServedIn({ locale, shell })
})

/**
 * The daily Cron Trigger of `cloudflare.config.ts`: reports past their thirty days,
 * and live-room rows no room has touched in a day. A failed run throws, so
 * Cloudflare lists it as failed and the next day tries again.
 */
const purgeObservability: ExportedHandlerScheduledHandler<Env> = async (
  controller
) => {
  const purged = await reports.purge({ now: controller.scheduledTime })

  logger.info('Purged expired observability rows', purged)
}

const checkUsage = checkUsageWith({
  from: BUG_REPORT_MAIL_FROM,
  readSpendings: async (since) => {
    const token = serverEnv.CLOUDFLARE_ANALYTICS_TOKEN

    if (token === undefined) {
      throw new Error('CLOUDFLARE_ANALYTICS_TOKEN is not set')
    }

    return readSpendings({ accountId: CLOUDFLARE_ACCOUNT_ID, since, token })
  },
  sender: env.BUG_REPORT_MAIL,
  to: BUG_REPORT_MAIL_TO,
  told: d1ToldAlerts(env.OBSERVABILITY)
})

const runScheduled: ExportedHandlerScheduledHandler<Env> = async (
  controller,
  bindings,
  context
) =>
  controller.cron === USAGE_CHECK_CRON
    ? checkUsage({ now: controller.scheduledTime })
    : purgeObservability(controller, bindings, context)

export default {
  fetch: app.fetch,
  scheduled: runScheduled
} satisfies ExportedHandler<Env>
