import { env } from 'cloudflare:workers'

import { ROOM_SOCKET_ROUTE } from '@melee/protocol/routes'

import { normalizeRoomCode } from '@melee/core/room/room-code'

import { env as serverEnv } from '@/env'
import {
  fetchHashedAsset,
  HASHED_ASSET_ROUTE,
  servedHashedAsset
} from '@/infrastructure/http/hashed-asset'
import { createHttpApp } from '@/infrastructure/http/http-app'
import { refuseForeignOrigins } from '@/infrastructure/http/origin-guard'
import {
  addressLimitsWith,
  limitRoomSocketsWith
} from '@/infrastructure/http/rate-limit'
import { registerHttpRoutes } from '@/infrastructure/http/routes'
import {
  shellLocaleFor,
  shellServedIn
} from '@/infrastructure/http/shell-document'
import {
  PRERENDER_MANIFEST,
  prerenderManifestSchema,
  ROOT_DOCUMENT,
  robotsTxt,
  sitemapXml
} from '@/infrastructure/http/site-index'
import { logger } from '@/infrastructure/logging/logger'
import { mailBugReportsWith } from '@/infrastructure/reports/bug-report-mail'
import { keepServerReportsIn } from '@/infrastructure/reports/server-reports'
import { d1ReportStore } from '@/infrastructure/worker/d1-report-store'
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

/**
 * The `BUG_REPORT_MAIL` binding of `wrangler.jsonc` sends to this address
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

app.get(HASHED_ASSET_ROUTE, async (context) => {
  const { asks, response } = await fetchHashedAsset({
    fetchAsset: () => env.ASSETS.fetch(context.req.raw),
    wait: (ms) => new Promise((resolve) => setTimeout(resolve, ms))
  })

  if (asks > 1) {
    logger.warn('A hashed asset answered 5xx and was asked again', {
      asks,
      path: new URL(context.req.url).pathname,
      status: response.status
    })
  }

  return servedHashedAsset(response)
})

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
 * write the language into.
 */
app.get('*', async (context, next) => {
  const url = new URL(context.req.url)
  const locale = shellLocaleFor({
    acceptLanguage: context.req.header('Accept-Language') ?? null,
    pathname: url.pathname
  })

  if (locale === null) {
    return next()
  }

  return shellServedIn({
    locale,
    shell: await env.ASSETS.fetch(new URL(url.pathname, url))
  })
})

/**
 * The daily Cron Trigger of `wrangler.jsonc`: reports past their thirty days,
 * and live-room rows no room has touched in a day. A failed run throws, so
 * Cloudflare lists it as failed and the next day tries again.
 */
const purgeObservability: ExportedHandlerScheduledHandler<Env> = async (
  controller
) => {
  const purged = await reports.purge({ now: controller.scheduledTime })

  logger.info('Purged expired observability rows', purged)
}

export default {
  fetch: app.fetch,
  scheduled: purgeObservability
} satisfies ExportedHandler<Env>
