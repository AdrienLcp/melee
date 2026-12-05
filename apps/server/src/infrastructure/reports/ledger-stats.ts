import {
  type AdminStatsResponse,
  QUESTION_STATS_MIN_ROUNDS
} from '@melee/protocol/admin'

import type { RoundRow, TableRow } from './ledger-rows'

/** The window `/admin` opens on when the query names none. */
export const STATS_DEFAULT_DAYS = 30

const LENGTH_BUCKETS = [
  { label: '<5', under: 5 },
  { label: '5-15', under: 15 },
  { label: '15-30', under: 30 },
  { label: '30-60', under: 60 },
  { label: '60-120', under: 120 },
  { label: '120+', under: Number.POSITIVE_INFINITY }
] as const

type Tally = { answers: number; correct: number; flags: number; rounds: number }

const tallyOf = (rows: readonly RoundRow[]): Tally => ({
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

const isMarked = (row: { isDriven: boolean; isOwn: boolean }): boolean =>
  row.isOwn || row.isDriven

/** Everything `/admin` and `pnpm stats` read, from the rows of one window. */
export const statsOf = ({
  from,
  rounds: allRounds,
  tables: allTables,
  to,
  withOwn
}: {
  from: number
  rounds: readonly RoundRow[]
  tables: readonly TableRow[]
  to: number
  withOwn: boolean
}): AdminStatsResponse => {
  const rounds = withOwn ? allRounds : allRounds.filter((row) => !isMarked(row))
  const tables = withOwn ? allTables : allTables.filter((row) => !isMarked(row))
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

  return {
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
          players: kept.reduce((sum, row) => sum + row.players, 0)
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
        contentId: group[0]?.contentId ?? '',
        game: group[0]?.game ?? '',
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
      tables: allTables.length - tables.length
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
            const minutes = (row.closedAt - row.openedAt) / 60_000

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
      rounds: tables.reduce((sum, row) => sum + row.rounds, 0),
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
