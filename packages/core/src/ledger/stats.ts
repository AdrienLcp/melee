import type { LedgerRound, LedgerTable } from '@melee/protocol/ledger'

import { hasPlayed, playedMinutesOf, tablesOf } from './tables'

/**
 * How often a question must have been played before `/admin` shows it on its
 * own: below that, one table's luck reads as the question's difficulty, and
 * the page shows the rubric and level it belongs to instead.
 */
export const QUESTION_STATS_MIN_ROUNDS = 15

const LENGTH_BUCKETS = [
  { label: '<5', under: 5 },
  { label: '5-15', under: 15 },
  { label: '15-30', under: 30 },
  { label: '30-60', under: 60 },
  { label: '60-120', under: 120 },
  { label: '120+', under: Number.POSITIVE_INFINITY }
] as const

type Tally = { answers: number; correct: number; flags: number; rounds: number }

const tallyOf = (rows: readonly LedgerRound[]): Tally => ({
  answers: rows.reduce((sum, row) => sum + row.answers, 0),
  correct: rows.reduce((sum, row) => sum + row.correct, 0),
  flags: rows.reduce((sum, row) => sum + row.flags, 0),
  rounds: rows.length
})

const groupedBy = <Row>(rows: readonly Row[], keyOf: (row: Row) => string) => [
  ...Map.groupBy(rows, keyOf).values()
]

const byMostRounds = <Group extends { rounds: number }>(
  left: Group,
  right: Group
): number => right.rounds - left.rounds

const DAY_MS = 86_400_000

/** The UTC midnight the instant falls after, in milliseconds. */
const dayOf = (at: number): number => at - (at % DAY_MS)

const meanOf = (values: readonly number[]): number | null =>
  values.length === 0
    ? null
    : Math.round(values.reduce((sum, value) => sum + value, 0) / values.length)

const medianOf = (values: readonly number[]): number | null => {
  const sorted = values.toSorted((left, right) => left - right)
  const middle = Math.floor(sorted.length / 2)

  if (sorted.length === 0) {
    return null
  }

  return sorted.length % 2 === 1
    ? (sorted[middle] ?? null)
    : ((sorted[middle - 1] ?? 0) + (sorted[middle] ?? 0)) / 2
}

/** Picks summed over a question's rounds, the right candidate apart from the decoys. */
const picksOf = (
  rows: readonly LedgerRound[]
): { decoys: number[]; right: number } | null => {
  const counted = rows.flatMap((row) =>
    row.choiceCounts === null ? [] : [row.choiceCounts]
  )

  if (counted.length === 0) {
    return null
  }

  const decoys: number[] = []
  let right = 0

  for (const { correct, counts } of counted) {
    right += counts[correct] ?? 0
    // shortcut: decoys are summed by rank within each round, not by identity; a bank whose decoys move between rounds would need their ids on the row.
    counts
      .filter((_, at) => at !== correct)
      .toSorted((left, other) => other - left)
      .forEach((picks, rank) => {
        decoys[rank] = (decoys[rank] ?? 0) + picks
      })
  }

  return { decoys, right }
}

type BankSize = { game: string; rubric: string; size: number }

const isMarked = (row: { isDriven: boolean; isOwn: boolean }): boolean =>
  row.isOwn || row.isDriven

/**
 * Everything `/admin` and `pnpm stats` draw, from the rows closed in the
 * window. Computed where it is read: a month of rows takes the Worker a
 * hundred times the processor the Free plan gives a request.
 */
export const statsOf = ({
  banks,
  from,
  rounds: everyRound,
  tables: everyTable,
  to,
  withOwn
}: {
  /** Each bank's own size, by game and rubric: `QUIZ_BANK_SIZES`. */
  banks: readonly BankSize[]
  from: number
  rounds: readonly LedgerRound[]
  tables: readonly LedgerTable[]
  to: number
  withOwn: boolean
}) => {
  const allRounds = everyRound.filter(
    ({ endedAt }) => endedAt >= from && endedAt <= to
  )
  const allTables = everyTable.filter(
    ({ closedAt }) => closedAt >= from && closedAt <= to
  )
  const rounds = withOwn ? allRounds : allRounds.filter((row) => !isMarked(row))
  const closed = tablesOf({
    from,
    rounds: everyRound,
    tables: everyTable,
    to,
    withOwn
  })
  const tables = closed.filter(hasPlayed)
  const played = rounds.filter((row) => !row.isDropped)
  const days = new Map<number, { rounds: number; tables: number }>()

  for (const row of rounds) {
    const day = days.get(dayOf(row.endedAt)) ?? { rounds: 0, tables: 0 }
    days.set(dayOf(row.endedAt), { ...day, rounds: day.rounds + 1 })
  }

  for (const row of tables) {
    const day = days.get(dayOf(row.closedAt)) ?? { rounds: 0, tables: 0 }
    days.set(dayOf(row.closedAt), { ...day, tables: day.tables + 1 })
  }

  const lengths = tables.map(playedMinutesOf)
  const seats = tables.map((row) => row.peakSeats)
  const medianSeats = medianOf(seats)

  return {
    banks: banks.map(({ game, rubric, size }) => ({
      game,
      rubric,
      served: new Set(
        rounds
          .filter((row) => row.game === game && row.rubric === rubric)
          .map((row) => row.contentId)
      ).size,
      size
    })),
    byDay: [...days]
      .map(([day, counts]) => ({ day, ...counts }))
      .toSorted((left, right) => left.day - right.day),
    byGame: groupedBy(rounds, (row) => row.game)
      .map((group) => {
        const kept = group.filter((row) => !row.isDropped)

        return {
          ...tallyOf(kept),
          dropped: group.length - kept.length,
          game: group[0]?.game ?? '',
          medianMs: meanOf(
            kept.flatMap((row) => (row.medianMs === null ? [] : [row.medianMs]))
          ),
          players: kept.reduce((sum, row) => sum + row.players, 0),
          tables: new Set(group.map((row) => row.tableId)).size
        }
      })
      .toSorted(byMostRounds),
    byMode: groupedBy(played, (row) => `${row.game}\u0000${row.mode}`)
      .map((group) => ({
        ...tallyOf(group),
        game: group[0]?.game ?? '',
        mode: group[0]?.mode ?? ''
      }))
      .toSorted(byMostRounds),
    byQuestion: groupedBy(
      played.filter((row) => row.contentId !== null),
      (row) => `${row.game}\u0000${row.contentId}`
    )
      .map((group) => ({
        ...tallyOf(group),
        /** What the round dealt in French, as the ledger kept it. */
        caption: group.findLast((row) => row.label !== null)?.label ?? null,
        contentId: group[0]?.contentId ?? '',
        game: group[0]?.game ?? '',
        picks: picksOf(group),
        rubric: group[0]?.rubric ?? null,
        tier: group[0]?.tier ?? null
      }))
      .filter(
        (question) =>
          question.rounds >= QUESTION_STATS_MIN_ROUNDS || question.flags > 0
      )
      .toSorted(
        (left, right) => right.flags - left.flags || right.rounds - left.rounds
      ),
    byRubric: groupedBy(
      played,
      (row) => `${row.game}\u0000${row.rubric}\u0000${row.tier}`
    )
      .map((group) => ({
        ...tallyOf(group),
        game: group[0]?.game ?? '',
        rubric: group[0]?.rubric ?? null,
        tier: group[0]?.tier ?? null
      }))
      .toSorted(byMostRounds),
    from,
    hidden: {
      rounds: allRounds.length - rounds.length,
      tables: allTables.length - closed.length
    },
    tables: {
      byDoor: groupedBy(tables, (row) => String(row.door)).map((group) => ({
        door: group[0]?.door ?? null,
        tables: group.length
      })),
      byEnding: groupedBy(tables, (row) => row.ending).map((group) => ({
        ending: group[0]?.ending ?? '',
        tables: group.length
      })),
      byLength: LENGTH_BUCKETS.map(({ label, under }, at) => {
        const over = at === 0 ? 0 : (LENGTH_BUCKETS[at - 1]?.under ?? 0)

        return {
          minutes: label,
          tables: tables.filter((row) => {
            const minutes = playedMinutesOf(row)

            return minutes >= over && minutes < under
          }).length
        }
      }),
      byPeakSeats: groupedBy(tables, (row) => String(row.peakSeats))
        .map((group) => ({
          peakSeats: group[0]?.peakSeats ?? 0,
          tables: group.length
        }))
        .toSorted((left, right) => left.peakSeats - right.peakSeats),
      count: tables.length,
      medianMinutes: medianOf(lengths),
      peakSeats:
        medianSeats === null
          ? null
          : {
              max: Math.max(...seats),
              median: Math.round(medianSeats),
              min: Math.min(...seats)
            },
      rounds: tables.reduce((sum, row) => sum + row.roundCount, 0),
      /** Opened then left with no round revealed: in no other figure here. */
      unplayed: closed.length - tables.length,
      withWall: tables.filter((row) => row.hadWall).length
    },
    to,
    totals: {
      ...tallyOf(played),
      dropped: rounds.length - played.length,
      players: played.reduce((sum, row) => sum + row.players, 0)
    },
    withOwn
  }
}

export type LedgerStats = ReturnType<typeof statsOf>
