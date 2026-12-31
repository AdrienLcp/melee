import { z } from 'zod'

import {
  BUG_REPORT_KIND,
  clientReportKinds,
  reportBrowsers,
  serverReportKinds
} from './http'
import { localizedTextSchema } from './locale'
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
  /** When the room last wrote its row — at least every `LIVE_ROOM_TOUCH_MS` while anything happens in it. */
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

/**
 * How often a question must have been played before `/admin` shows it on its
 * own: below that, one table's luck reads as the question's difficulty, and
 * the page shows the rubric and level it belongs to instead.
 */
export const QUESTION_STATS_MIN_ROUNDS = 15

/** Below this many rounds a rubric × level cell is drawn hatched, its rate not yet worth reading. */
export const RUBRIC_CELL_MIN_ROUNDS = 5

/**
 * The window the statistics cover. The rows of the owner's own tables, and of
 * a browser a program drove, are left out unless `withOwn` says otherwise.
 */
export const adminStatsQuerySchema = z.object({
  /** The window counted back from `to`, when `from` is not given. */
  days: z.coerce.number().int().positive().max(400).optional(),
  from: z.coerce.number().int().nonnegative().optional(),
  to: z.coerce.number().int().nonnegative().optional(),
  withOwn: z
    .enum(['true', 'false'])
    .transform((value) => value === 'true')
    .default(false)
})

const count = z.number().int().nonnegative()

/** What a set of rounds adds up to, whichever way it is grouped. */
const roundTallySchema = z.object({
  answers: count,
  correct: count,
  flags: count,
  rounds: count
})

export const adminStatsResponseSchema = z.object({
  /** A bank serving its own questions, against how many of them the window dealt. */
  banks: z.array(
    z.object({
      game: z.string(),
      rubric: z.string(),
      served: count,
      size: count
    })
  ),
  byDay: z.array(
    z.object({
      /** The day's UTC midnight, in milliseconds. */
      day: z.number().int(),
      rounds: count,
      tables: count
    })
  ),
  byGame: z.array(
    roundTallySchema.extend({
      dropped: count,
      game: z.string(),
      /** The mean of each round's median answer time, `null` with no timed answer. */
      medianMs: z.number().nonnegative().nullable(),
      players: count,
      /** Tables that played the game at least once. */
      tables: count
    })
  ),
  byMode: z.array(
    roundTallySchema.extend({ game: z.string(), mode: z.string() })
  ),
  /** Questions played at least `QUESTION_STATS_MIN_ROUNDS` times, or flagged once. */
  byQuestion: z.array(
    roundTallySchema.extend({
      /** What the round dealt in French, as the ledger kept it — every game's, where `label` is the quiz's alone. */
      caption: z.string().nullable(),
      contentId: z.string(),
      game: z.string(),
      /** The question and its answer as the bank words them, `null` for content no bank words. */
      label: z
        .object({ answer: localizedTextSchema, prompt: localizedTextSchema })
        .nullable(),
      /** Picks on the right candidate and on each decoy, most picked first; `null` outside `choice`. */
      picks: z.object({ decoys: z.array(count), right: count }).nullable(),
      rubric: z.string().nullable(),
      tier: z.string().nullable()
    })
  ),
  /** Rubric × level, the grain the difficulty is read at. */
  byRubric: z.array(
    roundTallySchema.extend({
      game: z.string(),
      rubric: z.string().nullable(),
      tier: z.string().nullable()
    })
  ),
  from: z.number().int(),
  /** How many rows the window holds that `withOwn: false` leaves out. */
  hidden: z.object({ rounds: count, tables: count }),
  tables: z.object({
    byDoor: z.array(z.object({ door: z.string().nullable(), tables: count })),
    byEnding: z.array(z.object({ ending: z.string(), tables: count })),
    /** Minutes from open to close, in the buckets `/admin` draws. */
    byLength: z.array(z.object({ minutes: z.string(), tables: count })),
    byPeakSeats: z.array(z.object({ peakSeats: count, tables: count })),
    count,
    medianMinutes: z.number().nonnegative().nullable(),
    peakSeats: z.object({ max: count, median: count, min: count }).nullable(),
    rounds: count,
    withWall: count
  }),
  to: z.number().int(),
  totals: roundTallySchema.extend({ dropped: count, players: count }),
  withOwn: z.boolean()
})

/** The tables `/admin` lists, the same window and filter as the statistics. */
export const adminTablesQuerySchema = adminStatsQuerySchema

const stakeCountsSchema = z.object({ cash: count, duo: count, square: count })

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

/** One round as the ledger kept it: counts and the bank's own words, never a name or an answer. */
export const adminTableRoundSchema = z.object({
  answers: count,
  /** Picks per candidate in the order the round showed them, and which was right; `null` outside a pick. */
  choiceCounts: z.object({ correct: count, counts: z.array(count) }).nullable(),
  contentId: z.string().nullable(),
  correct: count,
  endedAt: z.number().int(),
  flags: count,
  game: z.string(),
  isDropped: z.boolean(),
  label: z.string().nullable(),
  language: z.string().nullable(),
  level: z.string().nullable(),
  medianMs: z.number().int().nonnegative().nullable(),
  mode: z.string(),
  /** How the round paid each seat; `null` on a round kept before the column. */
  pay: roundPaySchema.nullable(),
  players: count,
  roundId: z.string(),
  rubric: z.string().nullable(),
  /** How many seats took each help in a staked round; `null` in any other, and in one kept before the column. */
  stakeCounts: stakeCountsSchema.nullable(),
  tier: z.string().nullable()
})

/** A closed table and every round it kept, never with its code. */
export const adminTableSchema = z.object({
  closedAt: z.number().int(),
  /** The device that opened it; `null` when it refused audience measurement, or opened it before the column. */
  console: adminConsoleSchema.nullable(),
  door: z.string().nullable(),
  ending: z.string(),
  games: z.array(z.string()),
  hadWall: z.boolean(),
  isOwn: z.boolean(),
  /** Whether the host changed the ready-made line-up after loading it. */
  isReadyMadeChanged: z.boolean(),
  openedAt: z.number().int(),
  peakSeats: count,
  /** The ready-made line-up the table loaded; `null` on none, or closed before the column. */
  readyMade: z.string().nullable(),
  /** The ready-made line-up's settings as the table loaded it; `null` on none, or closed before the column. */
  readyMadeSettings: roomSettingsSchema.nullable(),
  /** Oldest first. */
  rounds: z.array(adminTableRoundSchema),
  /** The settings it closed on, every word its host typed written `…`; `null` before the column. */
  settings: roomSettingsSchema.nullable(),
  tableId: z.string()
})

export const adminTablesResponseSchema = z.object({
  from: z.number().int(),
  /** Newest first. */
  tables: z.array(adminTableSchema),
  to: z.number().int()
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
export type AdminStatsQuery = z.infer<typeof adminStatsQuerySchema>
export type AdminStatsQueryInput = z.input<typeof adminStatsQuerySchema>
export type AdminStatsResponse = z.infer<typeof adminStatsResponseSchema>
export type AdminTableRound = z.infer<typeof adminTableRoundSchema>
export type AdminTable = z.infer<typeof adminTableSchema>
export type AdminTablesQuery = z.infer<typeof adminTablesQuerySchema>
export type AdminTablesQueryInput = z.input<typeof adminTablesQuerySchema>
export type AdminTablesResponse = z.infer<typeof adminTablesResponseSchema>

export type RoundPay = z.infer<typeof roundPaySchema>
