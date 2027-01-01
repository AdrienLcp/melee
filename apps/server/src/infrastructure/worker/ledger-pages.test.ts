import { readdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { DatabaseSync, type SQLInputValue } from 'node:sqlite'

import { describe, expect, it } from 'vite-plus/test'

import { adminTableDetailSchema } from '@melee/protocol/admin'
import {
  ledgerRoundsPageSchema,
  ledgerTablesPageSchema
} from '@melee/protocol/ledger'
import { DEFAULT_ROOM_SETTINGS } from '@melee/protocol/room'
import { API_ROUTES, fillRoute } from '@melee/protocol/routes'

import { inProcessReportStore } from '@/infrastructure/node/in-process-report-store'
import { createApp } from '@/infrastructure/node/node-app'
import {
  CITY_RETENTION_MS,
  type RoundRow,
  type TableRow
} from '@/infrastructure/reports/ledger-rows'
import type { ReportStore } from '@/infrastructure/reports/report-store'

import { d1ReportStore } from './d1-report-store'

const MIGRATIONS = resolve(import.meta.dirname, '../../../migrations')

const round: RoundRow = {
  answers: 4,
  build: 'b',
  choiceCounts: { correct: 1, counts: [1, 3] },
  contentId: 'q1',
  correct: 3,
  endedAt: 2000,
  flags: 1,
  game: 'quiz',
  isDriven: false,
  isDropped: false,
  isOwn: true,
  label: 'Où ? — « Là »',
  language: 'fr',
  level: null,
  medianMs: 1500,
  mode: 'choice',
  pay: {
    board: 'points',
    catchUp: false,
    durationMs: 20_000,
    length: null,
    paysForSpeed: true,
    proposals: {
      correct: 1,
      counts: [1, 3],
      labels: ['Ici', 'Là']
    },
    seats: [],
    teams: []
  },
  players: 5,
  roundId: 'r1',
  rubric: 'history',
  stakeCounts: null,
  tableId: 't1',
  tier: 'easy'
}

const table: TableRow = {
  build: 'b',
  city: 'Lyon',
  closedAt: 5000,
  console: { browser: 'chrome', id: 'abcdefghijkl', system: 'android' },
  door: 'lobby',
  ending: 'closed',
  games: ['quiz'],
  hadWall: true,
  isDriven: false,
  isOwn: false,
  isReadyMadeChanged: false,
  openedAt: 1000,
  peakSeats: 5,
  readyMade: null,
  readyMadeSettings: null,
  rounds: 1,
  settings: DEFAULT_ROOM_SETTINGS,
  tableId: 't1'
}

/** What the store asks of D1, over the SQLite Node carries, on the real migrations. */
const databaseStore = (): ReportStore => {
  const database = new DatabaseSync(':memory:')

  for (const file of readdirSync(MIGRATIONS).toSorted()) {
    database.exec(readFileSync(resolve(MIGRATIONS, file), 'utf8'))
  }

  const prepare = (sql: string) => ({
    bind: (...values: SQLInputValue[]) => ({
      all: async () => ({ results: database.prepare(sql).all(...values) }),
      first: async (column: string) =>
        database.prepare(sql).get(...values)?.[column] ?? null,
      run: async () => ({ meta: database.prepare(sql).run(...values) })
    })
  })

  return d1ReportStore({
    batch: async (statements: { run: () => Promise<unknown> }[]) =>
      Promise.all(statements.map(async (statement) => statement.run())),
    prepare
  })
}

const hours = { from: 0, to: 10_000 }

describe.each([
  ['D1', databaseStore],
  ['in process', inProcessReportStore]
])('the ledger’s pages, %s', (_, storeOf) => {
  it('[ledger] carry each value under its own name', async () => {
    const store = storeOf()
    await store.keepRound(round)
    await store.keepTable(table)

    const { build: _build, pay, ...roundListed } = round
    const {
      build: __build,
      readyMadeSettings,
      rounds,
      settings,
      ...tableListed
    } = table

    expect(
      ledgerRoundsPageSchema.parse(JSON.parse(await store.roundsPage(hours)))
    ).toEqual([roundListed])
    expect(
      ledgerTablesPageSchema.parse(JSON.parse(await store.tablesPage(hours)))
    ).toEqual([{ ...tableListed, roundCount: rounds }])
    expect(
      adminTableDetailSchema.parse(
        JSON.parse((await store.tableDetail('t1')) ?? '')
      )
    ).toEqual({ pays: { r1: pay }, readyMadeSettings, settings })
    expect(await store.tableDetail('none')).toBeNull()
  })

  it('[ledger] stops listing a finished table once it is still, never one being played', async () => {
    const store = storeOf()
    const room = {
      closedAt: null,
      console: null,
      game: 'quiz',
      gameCount: 1,
      openedAt: 1,
      readyMade: null,
      roundCount: 10,
      roundIndex: null,
      seatCount: 1,
      wallCount: 0
    }

    for (const [code, phase, updatedAt] of [
      ['ABCD', 'finished', 99],
      ['EFGH', 'finished', 100],
      ['GHJK', 'playing', 50]
    ] as const) {
      await store.keepLiveRoom({ ...room, code, phase, updatedAt })
    }

    const listed = await store.liveRooms({ closedSince: 0, finishedSince: 100 })

    expect(listed.map(({ code }) => code)).toEqual(['EFGH', 'GHJK'])
  })

  it('[ledger] forgets a table’s city after thirty days and keeps its row', async () => {
    const store = storeOf()
    await store.keepTable({ ...table })
    const cityAt = async (now: number) => {
      await store.purge({ now })

      return ledgerTablesPageSchema
        .parse(JSON.parse(await store.tablesPage(hours)))
        .map(({ city }) => city)
    }

    expect(await cityAt(table.closedAt + CITY_RETENTION_MS)).toEqual(['Lyon'])
    expect(await cityAt(table.closedAt + CITY_RETENTION_MS + 1)).toEqual([null])
  })
})

describe('the ledger', () => {
  it('[ledger] goes on past the last row of a page, two rounds ending together included', async () => {
    const store = databaseStore()

    for (const [roundId, endedAt] of [
      ['a', 0],
      ['b', 2000],
      ['c', 2000],
      ['d', 3000],
      ['e', 20_000]
    ] as const) {
      await store.keepRound({ ...round, endedAt, roundId })
    }

    const idsAfter = async (cursor: { afterAt?: number; afterId?: string }) =>
      ledgerRoundsPageSchema
        .parse(JSON.parse(await store.roundsPage({ ...hours, ...cursor })))
        .map(({ roundId }) => roundId)

    expect(await idsAfter({})).toEqual(['a', 'b', 'c', 'd'])
    expect(await idsAfter({ afterAt: 2000, afterId: 'b' })).toEqual(['c', 'd'])
  })

  it('[admin] is served with the key alone, and a table never kept answers 404', async () => {
    const adminToken = 'a-long-enough-admin-key-for-the-suite-0123'
    const { app, reports } = createApp({ adminToken })
    await reports.keepRound(round)
    const headers = { Authorization: `Bearer ${adminToken}` }
    const path = `${API_ROUTES.adminRounds}?from=0&to=10000`
    const answer = await app.request(path, { headers })

    expect((await app.request(path)).status).toBe(404)
    expect(answer.headers.get('Content-Type')).toBe('application/json')
    expect(ledgerRoundsPageSchema.parse(await answer.json())).toHaveLength(1)
    expect(
      (
        await app.request(fillRoute(API_ROUTES.adminTable, { id: 'none' }), {
          headers
        })
      ).status
    ).toBe(404)
  })
})
