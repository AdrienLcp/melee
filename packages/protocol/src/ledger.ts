import { z } from 'zod'

// Imports zod alone, with no relative path: `pnpm stats` runs it under plain
// Node, which finds no import written without its extension.

/**
 * The most rows a page of the ledger holds. The database writes a page as one
 * JSON text the Worker hands on unread, since the Free plan gives a request
 * 10 ms of processor: a page has to stay well under the 2 MB D1 allows a value.
 */
export const LEDGER_PAGE_ROWS = 4000

/** Where the next page starts: past the last row of the one before. */
export type LedgerCursor = { at: number; id: string }

/** A window of the ledger, by the instant each row was closed at. */
export const ledgerQuerySchema = z.object({
  afterAt: z.coerce.number().int().nonnegative().optional(),
  afterId: z.string().max(64).optional(),
  from: z.coerce.number().int().nonnegative(),
  to: z.coerce.number().int().nonnegative()
})

const count = z.number().int().nonnegative()
const flag = z.number().transform((value) => value === 1)
const text = z.string().nullable()

/**
 * A round as its page carries it: values alone, in the order `d1-report-store`
 * selects them, a third of the size of named fields.
 */
export const ledgerRoundSchema = z
  .tuple([
    z.string(),
    z.string(),
    z.number().int(),
    z.string(),
    text,
    z.string(),
    text,
    text,
    text,
    text,
    count,
    count,
    count,
    count.nullable(),
    z.object({ correct: count, counts: z.array(count) }).nullable(),
    count,
    flag,
    flag,
    flag,
    text,
    z.object({ cash: count, duo: count, square: count }).nullable()
  ])
  .transform(
    ([
      roundId,
      tableId,
      endedAt,
      game,
      rubric,
      mode,
      language,
      contentId,
      level,
      tier,
      players,
      answers,
      correct,
      medianMs,
      choiceCounts,
      flags,
      isDropped,
      isOwn,
      isDriven,
      label,
      stakeCounts
    ]) => ({
      answers,
      /** Picks per candidate in the order the round showed them, and which was right; `null` outside a pick. */
      choiceCounts,
      contentId,
      correct,
      endedAt,
      flags,
      game,
      isDriven,
      isDropped,
      isOwn,
      /** What the round dealt, in the bank's French words. */
      label,
      language,
      level,
      medianMs,
      mode,
      players,
      roundId,
      rubric,
      /** How many seats took each help in a staked round; `null` in any other, and in one kept before the column. */
      stakeCounts,
      tableId,
      tier
    })
  )

/** A closed table as its page carries it, never with its code; its settings come with `adminTableDetailSchema`. */
export const ledgerTableSchema = z
  .tuple([
    z.string(),
    z.number().int(),
    z.number().int(),
    count,
    flag,
    z.array(z.string()),
    count,
    z.string(),
    text,
    flag,
    flag,
    text,
    text,
    text,
    text,
    flag.nullable(),
    text
  ])
  .transform(
    ([
      tableId,
      openedAt,
      closedAt,
      peakSeats,
      hadWall,
      games,
      roundCount,
      ending,
      door,
      isOwn,
      isDriven,
      consoleId,
      browser,
      system,
      readyMade,
      isReadyMadeChanged,
      city
    ]) => ({
      /** Where Cloudflare placed the device that opened it; `null` past thirty days, with no `console`, or when it could not tell. */
      city,
      closedAt,
      /** The device that opened it; `null` when it refused audience measurement, or opened it before the column. */
      console:
        consoleId === null || browser === null || system === null
          ? null
          : { browser, id: consoleId, system },
      door,
      ending,
      games,
      hadWall,
      isDriven,
      isOwn,
      /** Whether the host changed the ready-made line-up after loading it. */
      isReadyMadeChanged: isReadyMadeChanged ?? false,
      openedAt,
      peakSeats,
      /** The ready-made line-up the table loaded; `null` on none, or closed before the column. */
      readyMade,
      roundCount,
      tableId
    })
  )

export const ledgerRoundsPageSchema = z.array(ledgerRoundSchema)
export const ledgerTablesPageSchema = z.array(ledgerTableSchema)

export type LedgerQuery = z.infer<typeof ledgerQuerySchema>
export type LedgerRound = z.infer<typeof ledgerRoundSchema>
export type LedgerTable = z.infer<typeof ledgerTableSchema>
