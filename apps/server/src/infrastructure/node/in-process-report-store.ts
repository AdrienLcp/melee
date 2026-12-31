import type {
  AdminLiveRoom,
  AdminReportSummary,
  AdminReportsQuery
} from '@melee/protocol/admin'

import {
  LEDGER_RETENTION_MS,
  type RoundRow,
  type TableRow
} from '@/infrastructure/reports/ledger-rows'
import {
  LIVE_ROOM_STALE_MS,
  LIVE_ROOMS_LISTED_MAX,
  parsedContext,
  REPORT_RETENTION_MS,
  type ReportStore,
  type StoredReport
} from '@/infrastructure/reports/report-store'

type KeptReport = StoredReport & { id: number }

export type InProcessReportStore = ReportStore & {
  /** What was kept, oldest first, for a suite to read back. */
  kept: KeptReport[]
  /** Each room's row as it last wrote it, by room code. */
  liveRoomRows: Map<string, AdminLiveRoom>
  /** `rounds`, by round id. */
  roundRows: Map<string, RoundRow>
  /** `tables`, by table id. */
  tableRows: Map<string, TableRow>
}

const summaryOf = ({
  context: _,
  ...summary
}: KeptReport): AdminReportSummary => summary

const matches =
  (query: AdminReportsQuery) =>
  (report: KeptReport): boolean =>
    (query.before === undefined || report.id < query.before) &&
    (query.kind === undefined || report.kind === query.kind) &&
    (query.game === undefined || report.game === query.game) &&
    (query.browser === undefined || report.browserName === query.browser) &&
    (query.room === undefined ||
      report.roomCode === query.room.toUpperCase()) &&
    (query.from === undefined || report.receivedAt >= query.from) &&
    (query.to === undefined || report.receivedAt <= query.to) &&
    (query.build === undefined ||
      report.clientBuild === query.build ||
      report.serverBuild === query.build)

/** The database's stand-in for the Node suites, held in one process's memory. */
export const inProcessReportStore = (): InProcessReportStore => {
  const kept: KeptReport[] = []
  const liveRoomRows = new Map<string, AdminLiveRoom>()
  const roundRows = new Map<string, RoundRow>()
  const tableRows = new Map<string, TableRow>()
  let lastId = 0

  const dropBefore = <Row>(
    rows: Map<string, Row>,
    endedAt: (row: Row) => number,
    cutoff: number
  ): number => {
    const stale = [...rows].filter(([, row]) => endedAt(row) < cutoff)

    for (const [id] of stale) {
      rows.delete(id)
    }

    return stale.length
  }

  return {
    clearFlags: async (contents) => {
      for (const [roundId, row] of roundRows) {
        if (
          contents.some(
            ({ contentId, game }) =>
              row.contentId === contentId && row.game === game
          )
        ) {
          roundRows.set(roundId, { ...row, flags: 0 })
        }
      }
    },
    flagRound: async ({ flags, roundId }) => {
      const row = roundRows.get(roundId)

      if (row !== undefined) {
        roundRows.set(roundId, { ...row, flags })
      }
    },
    keepLiveRoom: async (row) => {
      liveRoomRows.set(row.code, row)
    },
    keepRound: async (row) => {
      roundRows.set(row.roundId, row)
    },
    keepTable: async (row) => {
      tableRows.set(row.tableId, row)
    },
    kept,
    ledger: async ({ from, to }) => ({
      rounds: [...roundRows.values()].filter(
        (row) => row.endedAt >= from && row.endedAt <= to
      ),
      tables: [...tableRows.values()].filter(
        (row) => row.closedAt >= from && row.closedAt <= to
      )
    }),
    liveRoomRows,
    liveRooms: async ({ closedSince }) =>
      [...liveRoomRows.values()]
        .filter(
          (row) =>
            row.seatCount > 0 &&
            (row.closedAt === null || row.closedAt >= closedSince)
        )
        .toSorted((first, second) => second.updatedAt - first.updatedAt)
        .slice(0, LIVE_ROOMS_LISTED_MAX),
    purge: async ({ now }) => {
      const before = kept.length
      const fresh = kept.filter(
        (report) => report.receivedAt >= now - REPORT_RETENTION_MS
      )

      kept.splice(0, kept.length, ...fresh)

      const staleCodes = [...liveRoomRows]
        .filter(([, room]) => room.updatedAt < now - LIVE_ROOM_STALE_MS)
        .map(([code]) => code)

      for (const code of staleCodes) {
        liveRoomRows.delete(code)
      }

      const cutoff = now - LEDGER_RETENTION_MS

      return {
        liveRooms: staleCodes.length,
        reports: before - kept.length,
        rounds: dropBefore(roundRows, (row) => row.endedAt, cutoff),
        tables: dropBefore(tableRows, (row) => row.closedAt, cutoff)
      }
    },
    record: async (report) => {
      lastId += 1
      kept.push({ ...report, id: lastId })

      return lastId
    },
    removeReports: async (ids) => {
      const before = kept.length
      const staying = kept.filter((report) => !ids.includes(report.id))

      kept.splice(0, before, ...staying)

      return before - staying.length
    },
    report: async (id) => {
      const found = kept.find((report) => report.id === id)

      return found === undefined
        ? null
        : { ...summaryOf(found), context: parsedContext(found.context) }
    },
    reports: async (query) => {
      const rows = kept.toReversed().filter(matches(query))
      const reports = rows.slice(0, query.limit).map(summaryOf)

      return {
        nextBefore:
          rows.length > query.limit ? (reports.at(-1)?.id ?? null) : null,
        reports
      }
    },
    roundRows,
    tableRows
  }
}
