import type { AdminTablesResponse } from '@melee/protocol/admin'

import type { RoundRow, TableRow } from './ledger-rows'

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
  rounds: readonly RoundRow[]
  tables: readonly TableRow[]
  to: number
  withOwn: boolean
}): AdminTablesResponse => {
  const roundsByTable = Map.groupBy(
    rounds.toSorted((left, right) => left.endedAt - right.endedAt),
    (row) => row.tableId
  )

  return {
    from,
    tables: tables
      .filter(
        (row) =>
          row.closedAt >= from &&
          row.closedAt <= to &&
          (withOwn || !isMarked(row))
      )
      .toSorted((left, right) => right.closedAt - left.closedAt)
      .map((row) => ({
        closedAt: row.closedAt,
        console: row.console,
        door: row.door,
        ending: row.ending,
        games: row.games,
        hadWall: row.hadWall,
        isOwn: row.isOwn,
        isReadyMadeChanged: row.isReadyMadeChanged,
        openedAt: row.openedAt,
        peakSeats: row.peakSeats,
        readyMade: row.readyMade,
        readyMadeSettings: row.readyMadeSettings,
        rounds: (roundsByTable.get(row.tableId) ?? []).map(
          ({ build: _, isDriven: __, isOwn: ___, tableId: ____, ...round }) =>
            round
        ),
        settings: row.settings,
        tableId: row.tableId
      })),
    to
  }
}
