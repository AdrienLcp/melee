import type { LedgerRound, LedgerTable } from '@melee/protocol/ledger'

/** A closed table with the rounds it kept, oldest first. */
export type PlayedTable = LedgerTable & { rounds: LedgerRound[] }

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
