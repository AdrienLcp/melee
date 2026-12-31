import type { LedgerRound, LedgerTable } from '@melee/protocol/ledger'

/** A closed table with the rounds it kept, oldest first. */
export type PlayedTable = LedgerTable & { rounds: LedgerRound[] }

/** Whether a round went to its reveal: a table opened and left, or dropped mid-round, was not played. */
export const hasPlayed = (table: PlayedTable): boolean =>
  table.rounds.some((round) => !round.isDropped)

/**
 * When a table played: its first round to its last results, or its opening
 * twice with none. Never its closing, nor a round dropped by it: a table
 * outlives its last screen by an hour.
 */
export const playedSpanOf = (
  table: PlayedTable
): { from: number; to: number } => ({
  from: table.rounds[0]?.endedAt ?? table.openedAt,
  to:
    table.rounds.findLast((round) => !round.isDropped)?.endedAt ??
    table.openedAt
})

export const playedMinutesOf = (table: PlayedTable): number => {
  const { from, to } = playedSpanOf(table)

  return Math.max(to - from, 0) / 60_000
}

const isMarked = (row: { isDriven: boolean; isOwn: boolean }): boolean =>
  row.isOwn || row.isDriven

/**
 * The tables closed inside the window, newest first, each with the rounds it
 * kept in the order they ended. The rows carry no room code and no name, so
 * neither does what `/admin` reads here.
 */
export const tablesOf = ({
  from,
  rounds,
  tables,
  to,
  withOwn
}: {
  from: number
  rounds: readonly LedgerRound[]
  tables: readonly LedgerTable[]
  to: number
  withOwn: boolean
}): PlayedTable[] => {
  const roundsByTable = Map.groupBy(
    rounds.toSorted((left, right) => left.endedAt - right.endedAt),
    (row) => row.tableId
  )

  return tables
    .filter(
      (row) =>
        row.closedAt >= from &&
        row.closedAt <= to &&
        (withOwn || !isMarked(row))
    )
    .toSorted((left, right) => right.closedAt - left.closedAt)
    .map((row) => ({ ...row, rounds: roundsByTable.get(row.tableId) ?? [] }))
}
