import { z } from 'zod'

import {
  type AdminLiveRoom,
  type AdminReportSummary,
  type AdminReportsQuery,
  adminLiveRoomSchema,
  adminReportSummarySchema
} from '@melee/protocol/admin'
import { LEDGER_PAGE_ROWS, type LedgerQuery } from '@melee/protocol/ledger'

import { logger } from '@/infrastructure/logging/logger'
import {
  CITY_RETENTION_MS,
  LEDGER_RETENTION_MS
} from '@/infrastructure/reports/ledger-rows'
import {
  LIVE_ROOM_STALE_MS,
  LIVE_ROOMS_LISTED_MAX,
  parsedContext,
  REPORT_RETENTION_MS,
  type ReportStore
} from '@/infrastructure/reports/report-store'

const SUMMARY_COLUMNS = `id, received_at AS receivedAt, source, kind, code,
  error_name AS errorName, error_message AS errorMessage,
  server_build AS serverBuild, client_build AS clientBuild,
  browser_name AS browserName, browser_version AS browserVersion, system, role,
  game, phase, room_code AS roomCode`

const LIVE_ROOM_COLUMNS = `code, opened_at AS openedAt, updated_at AS updatedAt,
  game, game_count AS gameCount, phase, ready_made AS readyMade,
  round_count AS roundCount, round_index AS roundIndex, seat_count AS seatCount,
  wall_count AS wallCount, closed_at AS closedAt, console_id AS consoleId,
  browser_name AS browserName, system`

/**
 * A page of the ledger as one JSON text SQLite writes, which the Worker hands
 * on without parsing a row: the values follow the order of `ledgerRoundSchema`
 * and `ledgerTableSchema`.
 */
const ROUNDS_PAGE = `SELECT json_group_array(json_array(
    round_id, table_id, ended_at, game, rubric, mode, language, content_id,
    level, tier, players, answers, correct, median_ms, json(choice_counts),
    flags, is_dropped, is_own, is_driven, label, json(stake_counts))) AS page
  FROM (SELECT * FROM rounds
    WHERE (ended_at, round_id) > (?, ?) AND ended_at <= ?
    ORDER BY ended_at, round_id LIMIT ?)`

const TABLES_PAGE = `SELECT json_group_array(json_array(
    table_id, opened_at, closed_at, peak_seats, had_wall, json(games), rounds,
    ending, door, is_own, is_driven, console_id, browser_name, system,
    ready_made, ready_made_changed, city)) AS page
  FROM (SELECT * FROM tables
    WHERE (closed_at, table_id) > (?, ?) AND closed_at <= ?
    ORDER BY closed_at, table_id LIMIT ?)`

/** The rounds are found by the table's own hours, which `rounds_by_ended_at` serves; `table_id` has no index. */
const TABLE_DETAIL = `SELECT json_object(
    'settings', json(settings),
    'readyMadeSettings', json(ready_made_settings),
    'pays', json((SELECT json_group_object(round_id, json(pay)) FROM rounds
      WHERE ended_at BETWEEN tables.opened_at AND tables.closed_at + 60000
        AND rounds.table_id = tables.table_id AND pay IS NOT NULL))) AS detail
  FROM tables WHERE table_id = ?`

const storedLiveRoomRowSchema = adminLiveRoomSchema
  .omit({ console: true })
  .extend({
    browserName: z.string().nullable(),
    consoleId: z.string().nullable(),
    system: z.string().nullable()
  })
  .transform(({ browserName, consoleId, system, ...row }): AdminLiveRoom => ({
    ...row,
    console:
      consoleId === null || browserName === null || system === null
        ? null
        : { browser: browserName, id: consoleId, system }
  }))

/** Runs one write, and logs rather than throws when the database refuses it. */
const kept = async (failure: string, write: () => Promise<unknown>) => {
  try {
    await write()
  } catch (error) {
    logger.error(failure, {
      reason: error instanceof Error ? error.message : String(error)
    })
  }
}

const reportFilters = (
  query: AdminReportsQuery
): { binds: (number | string)[]; where: string } => {
  const clauses: string[] = []
  const binds: (number | string)[] = []
  const narrow = (clause: string, ...values: (number | string)[]) => {
    clauses.push(clause)
    binds.push(...values)
  }

  if (query.before !== undefined) narrow('id < ?', query.before)
  if (query.kind !== undefined) narrow('kind = ?', query.kind)
  if (query.game !== undefined) narrow('game = ?', query.game)
  if (query.browser !== undefined) narrow('browser_name = ?', query.browser)
  if (query.room !== undefined)
    narrow('room_code = ?', query.room.toUpperCase())
  if (query.from !== undefined) narrow('received_at >= ?', query.from)
  if (query.to !== undefined) narrow('received_at <= ?', query.to)
  if (query.build !== undefined) {
    narrow('(client_build = ? OR server_build = ?)', query.build, query.build)
  }

  return {
    binds,
    where: clauses.length === 0 ? '' : `WHERE ${clauses.join(' AND ')}`
  }
}

const pageOf = async ({
  database,
  query: { afterAt, afterId, from, to },
  sql
}: {
  database: D1Database
  query: LedgerQuery
  sql: string
}): Promise<string> =>
  (await database
    .prepare(sql)
    // No id sorts before the empty one, so the first page opens on `from`.
    .bind(afterAt ?? from, afterId ?? '', to, LEDGER_PAGE_ROWS)
    .first<string>('page')) ?? '[]'

/** The Worker's store: the `OBSERVABILITY` database, one per environment. */
export const d1ReportStore = (database: D1Database): ReportStore => ({
  clearFlags: async (contents) => {
    await database
      .prepare(
        `UPDATE rounds SET flags = 0 WHERE flags > 0 AND (game, content_id) IN (
          SELECT json_extract(value, '$.game'), json_extract(value, '$.contentId')
          FROM json_each(?))`
      )
      .bind(JSON.stringify(contents))
      .run()
  },
  flagRound: async ({ flags, roundId }) => {
    await kept('Could not count a flagged round', () =>
      database
        .prepare('UPDATE rounds SET flags = ? WHERE round_id = ?')
        .bind(flags, roundId)
        .run()
    )
  },
  keepLiveRoom: async (row) => {
    try {
      await database
        .prepare(
          `INSERT OR REPLACE INTO rooms_live (code, opened_at, updated_at, game,
            game_count, phase, ready_made, round_count, round_index,
            seat_count, wall_count, closed_at, console_id, browser_name,
            system)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .bind(
          row.code,
          row.openedAt,
          row.updatedAt,
          row.game,
          row.gameCount,
          row.phase,
          row.readyMade,
          row.roundCount,
          row.roundIndex,
          row.seatCount,
          row.wallCount,
          row.closedAt,
          row.console?.id ?? null,
          row.console?.browser ?? null,
          row.console?.system ?? null
        )
        .run()
    } catch (error) {
      logger.error('Could not keep a live-room row', {
        code: row.code,
        reason: error instanceof Error ? error.message : String(error)
      })
    }
  },
  keepRound: async (row) => {
    await kept('Could not keep a round row', () =>
      database
        .prepare(
          `INSERT OR REPLACE INTO rounds (round_id, table_id, ended_at, game,
            rubric, mode, language, content_id, level, tier, players, answers,
            correct, median_ms, choice_counts, flags, is_dropped, is_own,
            is_driven, build, label, stake_counts, pay)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .bind(
          row.roundId,
          row.tableId,
          row.endedAt,
          row.game,
          row.rubric,
          row.mode,
          row.language,
          row.contentId,
          row.level,
          row.tier,
          row.players,
          row.answers,
          row.correct,
          row.medianMs,
          row.choiceCounts === null ? null : JSON.stringify(row.choiceCounts),
          row.flags,
          Number(row.isDropped),
          Number(row.isOwn),
          Number(row.isDriven),
          row.build,
          row.label,
          row.stakeCounts === null ? null : JSON.stringify(row.stakeCounts),
          row.pay === null ? null : JSON.stringify(row.pay)
        )
        .run()
    )
  },
  keepTable: async (row) => {
    await kept('Could not keep a table row', () =>
      database
        .prepare(
          `INSERT OR REPLACE INTO tables (table_id, opened_at, closed_at,
            peak_seats, had_wall, games, rounds, ending, door, is_own,
            is_driven, build, console_id, browser_name, system, ready_made,
            ready_made_changed, settings, ready_made_settings, city)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .bind(
          row.tableId,
          row.openedAt,
          row.closedAt,
          row.peakSeats,
          Number(row.hadWall),
          JSON.stringify(row.games),
          row.rounds,
          row.ending,
          row.door,
          Number(row.isOwn),
          Number(row.isDriven),
          row.build,
          row.console?.id ?? null,
          row.console?.browser ?? null,
          row.console?.system ?? null,
          row.readyMade,
          row.readyMade === null ? null : Number(row.isReadyMadeChanged),
          row.settings === null ? null : JSON.stringify(row.settings),
          row.readyMadeSettings === null
            ? null
            : JSON.stringify(row.readyMadeSettings),
          row.city
        )
        .run()
    )
  },
  liveRooms: async ({ closedSince, finishedSince }) => {
    const { results } = await database
      .prepare(
        `SELECT ${LIVE_ROOM_COLUMNS} FROM rooms_live
        WHERE seat_count > 0 AND (closed_at IS NULL OR closed_at >= ?)
          AND (phase <> 'finished' OR updated_at >= ?)
        ORDER BY updated_at DESC
        LIMIT ?`
      )
      .bind(closedSince, finishedSince, LIVE_ROOMS_LISTED_MAX)
      .all()

    return results.map((row) => storedLiveRoomRowSchema.parse(row))
  },
  purge: async ({ now }) => {
    const [reports, liveRooms, rounds, tables] = await database.batch([
      database
        .prepare('DELETE FROM reports WHERE received_at < ?')
        .bind(now - REPORT_RETENTION_MS),
      database
        .prepare('DELETE FROM rooms_live WHERE updated_at < ?')
        .bind(now - LIVE_ROOM_STALE_MS),
      database
        .prepare('DELETE FROM rounds WHERE ended_at < ?')
        .bind(now - LEDGER_RETENTION_MS),
      database
        .prepare('DELETE FROM tables WHERE closed_at < ?')
        .bind(now - LEDGER_RETENTION_MS),
      database
        .prepare(
          'UPDATE tables SET city = NULL WHERE closed_at < ? AND city IS NOT NULL'
        )
        .bind(now - CITY_RETENTION_MS)
    ])

    return {
      liveRooms: liveRooms?.meta.changes ?? 0,
      reports: reports?.meta.changes ?? 0,
      rounds: rounds?.meta.changes ?? 0,
      tables: tables?.meta.changes ?? 0
    }
  },
  record: async (report) => {
    try {
      const kept = await database
        .prepare(
          `INSERT INTO reports (received_at, source, kind, code, error_name,
            error_message, server_build, client_build, browser_name,
            browser_version, system, role, game, phase, room_code, context)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          RETURNING id`
        )
        .bind(
          report.receivedAt,
          report.source,
          report.kind,
          report.code,
          report.errorName,
          report.errorMessage,
          report.serverBuild,
          report.clientBuild,
          report.browserName,
          report.browserVersion,
          report.system,
          report.role,
          report.game,
          report.phase,
          report.roomCode,
          report.context
        )
        .first<{ id: number }>()

      return kept?.id ?? null
    } catch (error) {
      logger.error('Could not keep a report', {
        kind: report.kind,
        reason: error instanceof Error ? error.message : String(error)
      })

      return null
    }
  },
  // One bound list: D1 takes a hundred parameters a query at most.
  removeReports: async (ids) => {
    const { meta } = await database
      .prepare(
        'DELETE FROM reports WHERE id IN (SELECT value FROM json_each(?))'
      )
      .bind(JSON.stringify(ids))
      .run()

    return meta.changes
  },
  report: async (id) => {
    const row = await database
      .prepare(`SELECT ${SUMMARY_COLUMNS}, context FROM reports WHERE id = ?`)
      .bind(id)
      .first<Record<string, unknown> & { context: string }>()

    return row === null
      ? null
      : {
          ...adminReportSummarySchema.parse(row),
          context: parsedContext(row.context)
        }
  },
  reports: async (query) => {
    const { binds, where } = reportFilters(query)
    const { results } = await database
      .prepare(
        `SELECT ${SUMMARY_COLUMNS} FROM reports ${where}
        ORDER BY id DESC LIMIT ?`
      )
      .bind(...binds, query.limit + 1)
      .all()
    const rows = results.map((row): AdminReportSummary =>
      adminReportSummarySchema.parse(row)
    )
    const reports = rows.slice(0, query.limit)

    return {
      nextBefore:
        rows.length > query.limit ? (reports.at(-1)?.id ?? null) : null,
      reports
    }
  },
  roundsPage: async (query) => pageOf({ database, query, sql: ROUNDS_PAGE }),
  tableDetail: async (tableId) =>
    database.prepare(TABLE_DETAIL).bind(tableId).first<string>('detail'),
  tablesPage: async (query) => pageOf({ database, query, sql: TABLES_PAGE })
})
