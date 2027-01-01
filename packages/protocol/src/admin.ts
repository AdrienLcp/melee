import { z } from 'zod'

import {
  BUG_REPORT_KIND,
  clientReportKinds,
  reportBrowsers,
  serverReportKinds
} from './http'
import { roomSettingsSchema, stakeSchema } from './room'
import { awardSchema } from './scoring'
import { pawnHeadSchema } from './team'

/**
 * The `/admin` page's reads: the rooms open now and the error reports kept.
 * Every field is what the database holds, written by the server itself — so a
 * stored value is read back as text rather than through the enums a screen's
 * report is checked against, because a row written by an older build may name
 * a game or a phase this one no longer knows, and the page must still list it.
 */
/** The device that opened a table, as stored: see `tableConsoleSchema`. */
const adminConsoleSchema = z.object({
  browser: z.string(),
  id: z.string(),
  system: z.string()
})

export const adminLiveRoomSchema = z.object({
  /** When the room said it closed, `null` while it is open. */
  closedAt: z.number().int().nullable(),
  code: z.string(),
  /** The device that opened it; `null` when it refused audience measurement, or opened it before the column. */
  console: adminConsoleSchema.nullable(),
  game: z.string().nullable(),
  /** How many different games the evening's line-up plays. */
  gameCount: z.number().int().nonnegative(),
  openedAt: z.number().int(),
  phase: z.string(),
  /** The ready-made evening the room still plays (`ReadyMadeLineUpId`), `null` for anything else. */
  readyMade: z.string().nullable(),
  roundCount: z.number().int().nullable(),
  roundIndex: z.number().int().nullable(),
  seatCount: z.number().int().nonnegative(),
  /** When the room last wrote its row — at least every `LIVE_ROOM_TOUCH_MS` while anything happens in it — or when its game ended, while it is finished. */
  updatedAt: z.number().int(),
  wallCount: z.number().int().nonnegative()
})

export const adminLiveRoomsResponseSchema = z.object({
  /** The server's clock as it answered, which every age on the page is counted from. */
  now: z.number().int(),
  rooms: z.array(adminLiveRoomSchema)
})

export const ADMIN_REPORTS_PAGE_DEFAULT = 50
export const ADMIN_REPORTS_PAGE_MAX = 100

/** The reports one press erases together; a request, because the admin routes answer sixty a minute. */
export const ADMIN_REPORTS_ERASED_MAX = 1000

export const adminReportsEraseSchema = z.object({
  ids: z.array(z.number().int().positive()).min(1).max(ADMIN_REPORTS_ERASED_MAX)
})

/** The flagged contents one press clears together, each the pair `byQuestion` counts it under. */
export const ADMIN_FLAGS_CLEARED_MAX = 500

export const adminFlagsClearSchema = z.object({
  contents: z
    .array(
      z.object({
        contentId: z.string().min(1).max(2000),
        game: z.string().min(1).max(64)
      })
    )
    .min(1)
    .max(ADMIN_FLAGS_CLEARED_MAX)
})

export type FlaggedContent = z.infer<
  typeof adminFlagsClearSchema
>['contents'][number]

const optionalText = z
  .string()
  .trim()
  .max(64)
  .transform((value) => (value === '' ? undefined : value))
  .optional()

/** A query string's fields: each filter narrows, and an empty one is no filter. */
export const adminReportsQuerySchema = z.object({
  /** The id of the last row already shown; the page answers the older ones. */
  before: z.coerce.number().int().positive().optional(),
  browser: z.enum(reportBrowsers).optional(),
  /** Matched against either build, the screen's entry chunk or the server's commit. */
  build: optionalText,
  from: z.coerce.number().int().nonnegative().optional(),
  game: optionalText,
  kind: z
    .enum([...clientReportKinds, BUG_REPORT_KIND, ...serverReportKinds])
    .optional(),
  limit: z.coerce
    .number()
    .int()
    .positive()
    .max(ADMIN_REPORTS_PAGE_MAX)
    .default(ADMIN_REPORTS_PAGE_DEFAULT),
  room: optionalText,
  to: z.coerce.number().int().nonnegative().optional()
})

export const adminReportSummarySchema = z.object({
  browserName: z.string().nullable(),
  browserVersion: z.string().nullable(),
  clientBuild: z.string().nullable(),
  code: z.string().nullable(),
  errorMessage: z.string().nullable(),
  errorName: z.string().nullable(),
  game: z.string().nullable(),
  id: z.number().int().positive(),
  kind: z.string(),
  phase: z.string().nullable(),
  receivedAt: z.number().int(),
  role: z.string().nullable(),
  roomCode: z.string().nullable(),
  serverBuild: z.string(),
  source: z.enum(['client', 'server']),
  system: z.string().nullable()
})

export const adminReportsResponseSchema = z.object({
  /** Pass it back as `before` for the next page; `null` once the oldest is shown. */
  nextBefore: z.number().int().positive().nullable(),
  reports: z.array(adminReportSummarySchema)
})

export const adminReportResponseSchema = adminReportSummarySchema.extend({
  /** The whole report as it was kept: a screen's `errorReportSchema`, or what the server noted. */
  context: z.record(z.string(), z.unknown())
})

/** Below this many rounds a rubric × level cell is drawn hatched, its rate not yet worth reading. */
export const RUBRIC_CELL_MIN_ROUNDS = 5

const count = z.number().int().nonnegative()

/**
 * How a round paid, as the ledger kept it at the reveal: the rules it was paid
 * under, every seat's awards — told apart by its pawn, never by its name — and
 * how far each pawn walked, so a score somebody doubts can be checked later.
 */
export const roundPaySchema = z.object({
  board: z.enum(['points', 'track']),
  catchUp: z.boolean(),
  durationMs: z.number().int().nonnegative().nullable(),
  /** The track's length as the round was revealed, which a host may move mid-game; `null` on points, and on a row kept before it was. */
  length: count.nullable().default(null),
  paysForSpeed: z.boolean(),
  /** The proposals the round showed, in the bank's French words, and how many took each; `null` with none, on a line the host wrote, and on a row kept before they were. */
  proposals: z
    .object({
      correct: count,
      counts: z.array(count),
      labels: z.array(z.string())
    })
    .nullable()
    .default(null),
  seats: z.array(
    z.object({
      /** Every award the round gave the seat, as paid; empty for a seat that answered nothing. */
      awards: z.array(awardSchema.omit({ playerId: true })),
      /** The seat's pawn before the round, in a room without teams — walked unseen on points; `null` otherwise. */
      caseBefore: count.nullable(),
      /** How far the round walked the seat's pawn, in a room without teams — unseen on points; `null` otherwise. */
      cases: count.nullable(),
      pawn: z.object({ colour: count, head: pawnHeadSchema }),
      /** The help taken in a `staked` round; `null` for none, and in every other mode. */
      stake: stakeSchema.nullable(),
      /** The colour of the seat's team; `null` with no teams. */
      team: count.nullable()
    })
  ),
  teams: z.array(
    z.object({
      caseBefore: count.nullable(),
      cases: count.nullable(),
      colour: count,
      points: z.number().int()
    })
  )
})

/**
 * What `/admin` reads as a table is opened, the ledger's pages leaving it out
 * for its weight. A value a later schema cannot read is `null` rather than a
 * table that never opens.
 */
export const adminTableDetailSchema = z.object({
  /** How each round paid each seat, by round id; a round kept before the column is absent. */
  pays: z.record(z.string(), roundPaySchema.nullable().catch(null)),
  /** The ready-made line-up's settings as the table loaded it; `null` on none, or closed before the column. */
  readyMadeSettings: roomSettingsSchema.nullable().catch(null),
  /** The settings it closed on, every word its host typed written `…`; `null` before the column. */
  settings: roomSettingsSchema.nullable().catch(null)
})

export type AdminLiveRoom = z.infer<typeof adminLiveRoomSchema>
export type AdminLiveRoomsResponse = z.infer<
  typeof adminLiveRoomsResponseSchema
>
export type AdminReportsQuery = z.infer<typeof adminReportsQuerySchema>
export type AdminReportsQueryInput = z.input<typeof adminReportsQuerySchema>
export type AdminReportSummary = z.infer<typeof adminReportSummarySchema>
export type AdminReportsResponse = z.infer<typeof adminReportsResponseSchema>
export type AdminReportResponse = z.infer<typeof adminReportResponseSchema>
export type AdminTableDetail = z.infer<typeof adminTableDetailSchema>

export type RoundPay = z.infer<typeof roundPaySchema>
