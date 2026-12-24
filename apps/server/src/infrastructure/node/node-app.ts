import { upgradeWebSocket } from '@hono/node-server'
import { WebSocketServer } from 'ws'

import { ROOM_SOCKET_ROUTE } from '@melee/protocol/routes'

import { normalizeRoomCode } from '@melee/core/room/room-code'

import { env } from '@/env'
import { createHttpApp } from '@/infrastructure/http/http-app'
import { refuseForeignOrigins } from '@/infrastructure/http/origin-guard'
import {
  type AddressLimitedRoute,
  addressLimitsWith,
  limitRoomSocketsWith
} from '@/infrastructure/http/rate-limit'
import { registerHttpRoutes } from '@/infrastructure/http/routes'
import { createRoomSocketEvents } from '@/infrastructure/messaging/socket-handler'
import { inProcessRateLimiter } from '@/infrastructure/node/in-process-rate-limit'
import { inProcessReportStore } from '@/infrastructure/node/in-process-report-store'
import {
  findRoomEngine,
  inProcessRoomDoor,
  wasClosedByHost
} from '@/infrastructure/node/in-process-rooms'
import { inProcessWallPairings } from '@/infrastructure/node/in-process-wall-pairings'
import {
  type BugReportMailer,
  mailNoBugReports
} from '@/infrastructure/reports/bug-report-mail'
import { keepServerReportsIn } from '@/infrastructure/reports/server-reports'

/** What `http-routes.test.ts` spends to the last room before it is refused. */
export const ROOMS_BEFORE_RATE_LIMIT = 30

/** What `http-routes.test.ts` spends from one address before the next check is refused. */
export const SOUND_CHECKS_BEFORE_RATE_LIMIT = 10

/** What `error-reports.test.ts` spends from one room before the next is refused. */
export const REPORTS_BEFORE_RATE_LIMIT = 20
export const BUG_REPORTS_BEFORE_RATE_LIMIT = 2
/** What `error-reports.test.ts` spends from one address across rooms before the next is refused. */
export const REPORTS_PER_ADDRESS_BEFORE_RATE_LIMIT = 60
/** What `bug-reports.test.ts` spends from one address across rooms before the next is refused. */
export const BUG_REPORTS_PER_ADDRESS_BEFORE_RATE_LIMIT = 10

/**
 * What `rate-limits.test.ts` spends from one address before the next request
 * is refused, route by route.
 */
export const REQUESTS_BEFORE_RATE_LIMIT = {
  adminRequests: 60,
  bugReports: BUG_REPORTS_PER_ADDRESS_BEFORE_RATE_LIMIT,
  catalogueReads: 30,
  clipReads: 600,
  coverReads: 300,
  cspReports: 120,
  errorReports: REPORTS_PER_ADDRESS_BEFORE_RATE_LIMIT,
  mcpCalls: 60,
  roomCreation: ROOMS_BEFORE_RATE_LIMIT,
  roomLookups: 120,
  soundChecks: SOUND_CHECKS_BEFORE_RATE_LIMIT,
  wallPairings: 10,
  wallPolls: 120
} as const satisfies Record<AddressLimitedRoute, number>

export const SOCKETS_BEFORE_RATE_LIMIT = 300

/**
 * The engine on one Node process, which is what the socket suites run: their
 * `vi.mock` of the music client and the question bank only reaches code in the
 * test's own process. Nothing deploys it — production is `worker.ts`.
 */
export const createApp = ({
  adminToken = null,
  mailBugReport = mailNoBugReports
}: {
  /** What opens `/api/admin/*` in this process; none by default, as on a server with no secret set. */
  adminToken?: string | null
  /** What tells the owner of a report sent from the menu; nothing by default. */
  mailBugReport?: BugReportMailer
} = {}) => {
  const app = createHttpApp()
  const websocket = { server: new WebSocketServer({ noServer: true }) }
  const reports = inProcessReportStore()

  keepServerReportsIn(reports)

  app.get(
    ROOM_SOCKET_ROUTE,
    refuseForeignOrigins({ allowedOrigins: env.allowedOrigins, reads: true }),
    limitRoomSocketsWith(inProcessRateLimiter(SOCKETS_BEFORE_RATE_LIMIT)),
    upgradeWebSocket((context) => {
      const raw = context.req.param('code')
      const code = raw === undefined ? null : normalizeRoomCode(raw)

      return createRoomSocketEvents({
        findEngine: () => (code === null ? null : findRoomEngine(code)),
        wasClosedByHost: () => code !== null && wasClosedByHost(code)
      })
    })
  )

  registerHttpRoutes({
    adminToken,
    app,
    bugReportLimiter: inProcessRateLimiter(BUG_REPORTS_BEFORE_RATE_LIMIT),
    limits: addressLimitsWith({
      adminRequests: inProcessRateLimiter(
        REQUESTS_BEFORE_RATE_LIMIT.adminRequests
      ),
      bugReports: inProcessRateLimiter(REQUESTS_BEFORE_RATE_LIMIT.bugReports),
      catalogueReads: inProcessRateLimiter(
        REQUESTS_BEFORE_RATE_LIMIT.catalogueReads
      ),
      clipReads: inProcessRateLimiter(REQUESTS_BEFORE_RATE_LIMIT.clipReads),
      coverReads: inProcessRateLimiter(REQUESTS_BEFORE_RATE_LIMIT.coverReads),
      cspReports: inProcessRateLimiter(REQUESTS_BEFORE_RATE_LIMIT.cspReports),
      errorReports: inProcessRateLimiter(
        REQUESTS_BEFORE_RATE_LIMIT.errorReports
      ),
      mcpCalls: inProcessRateLimiter(REQUESTS_BEFORE_RATE_LIMIT.mcpCalls),
      roomCreation: inProcessRateLimiter(
        REQUESTS_BEFORE_RATE_LIMIT.roomCreation
      ),
      roomLookups: inProcessRateLimiter(REQUESTS_BEFORE_RATE_LIMIT.roomLookups),
      soundChecks: inProcessRateLimiter(REQUESTS_BEFORE_RATE_LIMIT.soundChecks),
      wallPairings: inProcessRateLimiter(
        REQUESTS_BEFORE_RATE_LIMIT.wallPairings
      ),
      wallPolls: inProcessRateLimiter(REQUESTS_BEFORE_RATE_LIMIT.wallPolls)
    }),
    mailBugReport,
    reportLimiter: inProcessRateLimiter(REPORTS_BEFORE_RATE_LIMIT),
    reports,
    rooms: inProcessRoomDoor,
    walls: inProcessWallPairings
  })

  return { app, reports, websocket }
}
