import { zValidator } from '@hono/zod-validator'
import type { Context, Hono, MiddlewareHandler } from 'hono'
import { createMiddleware } from 'hono/factory'
import { z } from 'zod'

import {
  type AdminLiveRoomsResponse,
  adminFlagsClearSchema,
  adminReportsEraseSchema,
  adminReportsQuerySchema
} from '@melee/protocol/admin'
import type { ApiErrorResponse } from '@melee/protocol/http'
import { ledgerQuerySchema } from '@melee/protocol/ledger'
import { API_PREFIX, API_ROUTES } from '@melee/protocol/routes'

import { nowMs } from '@/infrastructure/clock'
import { requireAdminToken } from '@/infrastructure/http/admin-access'
import { invalidInput } from '@/infrastructure/http/error-responses'
import { logger } from '@/infrastructure/logging/logger'
import {
  CLOSED_ROOM_SHOWN_MS,
  FINISHED_ROOM_SHOWN_MS,
  type ReportStore
} from '@/infrastructure/reports/report-store'

const reportIdSchema = z.coerce.number().int().positive()

/**
 * One line per admitted read: its path, which names a report by its id, and
 * never the key or the query, whose filters can name a room. A report holds
 * nicknames, so who read what is worth the seven days the log keeps.
 */
const logAdminRead = createMiddleware(async (context, next) => {
  logger.info('An admin read', {
    method: context.req.method,
    path: context.req.path
  })
  await next()
})

const reportGone: ApiErrorResponse = {
  code: 'not_found',
  message: 'No report is kept under this id'
}

const tableGone: ApiErrorResponse = {
  code: 'not_found',
  message: 'No table is kept under this id'
}

/**
 * What `/admin` reads: the rooms open now and the reports kept. Every route
 * sits behind `requireAdminToken`, registered first so no handler runs for a
 * request without the key — and behind its own limit before that, so a wrong
 * key is counted like a right one. An admitted request is logged, a refused
 * one is not: it is a 404 like any unknown path.
 */
export const registerAdminRoutes = ({
  adminToken,
  app,
  limitAdmin,
  reports
}: {
  /** `ADMIN_TOKEN`, a Worker secret; `null` keeps every admin route answering 404. */
  adminToken: string | null
  app: Hono
  /** Counted per address, apart from every other route's allowance. */
  limitAdmin: MiddlewareHandler
  reports: ReportStore
}): void => {
  app.use(
    `${API_PREFIX}/admin/*`,
    limitAdmin,
    requireAdminToken(adminToken),
    logAdminRead
  )

  app.get(API_ROUTES.adminRooms, async (context) => {
    const now = nowMs()
    const body: AdminLiveRoomsResponse = {
      now,
      rooms: await reports.liveRooms({
        closedSince: now - CLOSED_ROOM_SHOWN_MS,
        finishedSince: now - FINISHED_ROOM_SHOWN_MS
      })
    }

    return context.json(body)
  })

  app.get(
    API_ROUTES.adminReports,
    zValidator('query', adminReportsQuerySchema, invalidInput),
    async (context) =>
      context.json(await reports.reports(context.req.valid('query')))
  )

  app.delete(
    API_ROUTES.adminReports,
    zValidator('json', adminReportsEraseSchema, invalidInput),
    async (context) => {
      await reports.removeReports(context.req.valid('json').ids)

      return context.body(null, 204)
    }
  )

  app.delete(
    API_ROUTES.adminFlags,
    zValidator('json', adminFlagsClearSchema, invalidInput),
    async (context) => {
      await reports.clearFlags(context.req.valid('json').contents)

      return context.body(null, 204)
    }
  )

  // The database wrote these as JSON already, and parsing them here to write
  // them again is what the Free plan's 10 ms a request does not allow.
  const jsonText = (context: Context, text: string) =>
    context.body(text, 200, { 'Content-Type': 'application/json' })

  app.get(
    API_ROUTES.adminRounds,
    zValidator('query', ledgerQuerySchema, invalidInput),
    async (context) =>
      jsonText(context, await reports.roundsPage(context.req.valid('query')))
  )

  app.get(
    API_ROUTES.adminTables,
    zValidator('query', ledgerQuerySchema, invalidInput),
    async (context) =>
      jsonText(context, await reports.tablesPage(context.req.valid('query')))
  )

  app.get(API_ROUTES.adminTable, async (context) => {
    const detail = await reports.tableDetail(context.req.param('id'))

    return detail === null
      ? context.json(tableGone, 404)
      : jsonText(context, detail)
  })

  app.get(API_ROUTES.adminReport, async (context) => {
    const id = reportIdSchema.safeParse(context.req.param('id'))
    const report = id.success ? await reports.report(id.data) : null

    return report === null
      ? context.json(reportGone, 404)
      : context.json(report)
  })

  app.delete(API_ROUTES.adminReport, async (context) => {
    const id = reportIdSchema.safeParse(context.req.param('id'))
    const removed = id.success && (await reports.removeReports([id.data])) > 0

    return removed ? context.body(null, 204) : context.json(reportGone, 404)
  })
}
