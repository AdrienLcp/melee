import { afterEach, describe, expect, it, vi } from 'vite-plus/test'

import {
  adminLiveRoomsResponseSchema,
  adminReportResponseSchema,
  adminReportsResponseSchema
} from '@melee/protocol/admin'
import type { ErrorReport } from '@melee/protocol/http'
import { API_ROUTES, fillRoute } from '@melee/protocol/routes'

import { nowMs } from '@/infrastructure/clock'
import { createApp } from '@/infrastructure/node/node-app'
import { storedClientReport } from '@/infrastructure/reports/report-store'

const ADMIN_TOKEN = 'a-long-enough-admin-key-for-the-suite-0123'

const REPORT: ErrorReport = {
  audio: {
    armingRefusal: null,
    contextState: 'running',
    mediaErrorCode: null,
    volume: null
  },
  browser: { name: 'chrome', system: 'windows', version: '131' },
  build: 'index-B3x9q',
  code: null,
  devicePixelRatio: 1,
  error: { message: 'boom', name: 'TypeError', stack: 'at render' },
  frames: [{ direction: 'out', type: 'host.startRound' }],
  game: 'quiz',
  isSpeaker: false,
  kind: 'uncaught',
  phase: 'playing',
  role: 'player',
  roomCode: 'ABCD',
  roundIndex: 1,
  route: '/play/ABCD',
  viewport: { height: 800, width: 400 }
}

const asAdmin = { headers: { Authorization: `Bearer ${ADMIN_TOKEN}` } }

const appHolding = async (reports: ErrorReport[]) => {
  const created = createApp({ adminToken: ADMIN_TOKEN })

  for (const [index, report] of reports.entries()) {
    await created.reports.record(
      storedClientReport({
        receivedAt: 1000 + index,
        report,
        serverBuild: 'abc1234'
      })
    )
  }

  return created
}

describe('admin routes', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('[admin] logs each admitted read by its path, and never the key, the query or a refusal', async () => {
    const infoLog = vi.spyOn(console, 'info').mockImplementation(() => {})
    const { app } = await appHolding([REPORT])

    await app.request(API_ROUTES.adminReports)
    await app.request(`${API_ROUTES.adminReports}?room=ABCD`, asAdmin)
    await app.request(fillRoute(API_ROUTES.adminReport, { id: '1' }), asAdmin)

    const lines = infoLog.mock.calls.map((call) => JSON.stringify(call[0]))
    const reads = lines.filter((line) =>
      line.includes('"message":"An admin read"')
    )

    expect(reads).toHaveLength(2)
    expect(reads[1]).toContain(fillRoute(API_ROUTES.adminReport, { id: '1' }))
    expect(lines.join(' ')).not.toContain(ADMIN_TOKEN)
    expect(lines.join(' ')).not.toContain('ABCD')
  })

  it('[admin] answers 404 and no data without the key, with a wrong one, or with none set', async () => {
    const { app } = await appHolding([REPORT])
    const { app: keyless } = createApp()

    const answers = await Promise.all([
      app.request(API_ROUTES.adminReports),
      app.request(API_ROUTES.adminRooms, {
        headers: {
          Authorization: 'Bearer not-the-key-at-all-not-the-key-at-all'
        }
      }),
      keyless.request(API_ROUTES.adminReports, asAdmin)
    ])

    expect(answers.map((response) => response.status)).toEqual([404, 404, 404])
    for (const response of answers) {
      expect(await response.text()).not.toContain('boom')
    }
  })

  it('[admin] lists reports newest first, narrowed by a filter, a page at a time', async () => {
    const { app } = await appHolding([
      REPORT,
      { ...REPORT, browser: { ...REPORT.browser, name: 'safari' } },
      REPORT,
      { ...REPORT, kind: 'refused-frame' }
    ])

    const firstPage = adminReportsResponseSchema.parse(
      await (
        await app.request(
          `${API_ROUTES.adminReports}?kind=uncaught&browser=chrome&limit=1`,
          asAdmin
        )
      ).json()
    )

    expect(firstPage.reports.map((report) => report.id)).toEqual([3])
    expect(firstPage.nextBefore).toBe(3)

    const secondPage = adminReportsResponseSchema.parse(
      await (
        await app.request(
          `${API_ROUTES.adminReports}?kind=uncaught&browser=chrome&limit=1&before=3`,
          asAdmin
        )
      ).json()
    )

    expect(secondPage.reports.map((report) => report.id)).toEqual([1])
    expect(secondPage.nextBefore).toBeNull()
  })

  it('[admin] hands one report back with its whole context', async () => {
    const { app } = await appHolding([REPORT])

    const response = await app.request(
      fillRoute(API_ROUTES.adminReport, { id: '1' }),
      asAdmin
    )
    const report = adminReportResponseSchema.parse(await response.json())

    expect(response.headers.get('Cache-Control')).toBe('no-store')
    expect(report.context).toEqual(REPORT)
    expect(
      (
        await app.request(
          fillRoute(API_ROUTES.adminReport, { id: '9' }),
          asAdmin
        )
      ).status
    ).toBe(404)
  })

  it('[admin] erases one report, and answers 404 once it is gone', async () => {
    const { app } = await appHolding([REPORT, REPORT])
    const first = fillRoute(API_ROUTES.adminReport, { id: '1' })
    const erase = { ...asAdmin, method: 'DELETE' }

    expect((await app.request(first, { method: 'DELETE' })).status).toBe(404)
    expect((await app.request(first, erase)).status).toBe(204)
    expect((await app.request(first, erase)).status).toBe(404)
    expect((await app.request(first, asAdmin)).status).toBe(404)
    expect(
      (
        await app.request(
          fillRoute(API_ROUTES.adminReport, { id: '2' }),
          asAdmin
        )
      ).status
    ).toBe(200)
  })

  it('[admin] erases the reports of one fault together, and no other', async () => {
    const { app } = await appHolding([REPORT, REPORT, REPORT])
    const erase = (body: unknown) =>
      app.request(API_ROUTES.adminReports, {
        body: JSON.stringify(body),
        headers: { ...asAdmin.headers, 'content-type': 'application/json' },
        method: 'DELETE'
      })
    const statusOf = async (id: string) =>
      (await app.request(fillRoute(API_ROUTES.adminReport, { id }), asAdmin))
        .status

    expect((await erase({ ids: [] })).status).toBe(400)
    expect((await erase({ ids: [1, 3, 99] })).status).toBe(204)
    expect(await statusOf('1')).toBe(404)
    expect(await statusOf('2')).toBe(200)
    expect(await statusOf('3')).toBe(404)
  })

  it('[admin] takes the flags off the contents named, and off no other', async () => {
    const { app, reports } = createApp({ adminToken: ADMIN_TOKEN })
    const keep = (roundId: string, contentId: string, game: string) =>
      reports.keepRound({
        answers: 1,
        build: 'abc1234',
        choiceCounts: null,
        contentId,
        correct: 1,
        endedAt: 1,
        flags: 1,
        game,
        isDriven: false,
        isDropped: false,
        isOwn: false,
        label: null,
        language: null,
        level: null,
        medianMs: null,
        mode: 'choice',
        pay: null,
        players: 1,
        roundId,
        rubric: null,
        stakeCounts: null,
        tableId: 'table',
        tier: null
      })
    const clear = (init: RequestInit, contents: unknown) =>
      app.request(API_ROUTES.adminFlags, {
        body: JSON.stringify({ contents }),
        headers: { ...init.headers, 'content-type': 'application/json' },
        method: 'DELETE'
      })
    const named = [{ contentId: 'one', game: 'quiz' }]

    await keep('first', 'one', 'quiz')
    await keep('again', 'one', 'quiz')
    await keep('other', 'two', 'quiz')
    await keep('sameId', 'one', 'scale')

    expect((await clear({}, named)).status).toBe(404)
    expect((await clear(asAdmin, [])).status).toBe(400)
    expect(reports.roundRows.get('first')?.flags).toBe(1)
    expect((await clear(asAdmin, named)).status).toBe(204)
    expect(
      [...reports.roundRows.values()].map(({ flags, roundId }) => [
        roundId,
        flags
      ])
    ).toEqual([
      ['first', 0],
      ['again', 0],
      ['other', 1],
      ['sameId', 1]
    ])
  })

  it('[admin] lists open rooms somebody still sits in, and the ones closed a moment ago', async () => {
    const { app, reports } = createApp({ adminToken: ADMIN_TOKEN })
    const row = {
      closedAt: null,
      code: 'ABCD',
      console: { browser: 'chrome', id: 'abcdefghijkl', system: 'macos' },
      game: 'quiz',
      gameCount: 1,
      openedAt: 1,
      phase: 'lobby',
      readyMade: null,
      roundCount: 10,
      roundIndex: null,
      seatCount: 3,
      updatedAt: 2,
      wallCount: 1
    }

    await reports.keepLiveRoom(row)
    await reports.keepLiveRoom({ ...row, closedAt: 3, code: 'EFGH' })
    await reports.keepLiveRoom({ ...row, code: 'JKLM', seatCount: 0 })
    await reports.keepLiveRoom({ ...row, code: 'FGHJ', phase: 'finished' })
    await reports.keepLiveRoom({
      ...row,
      closedAt: nowMs(),
      code: 'GHJK',
      seatCount: 0
    })

    const listed = adminLiveRoomsResponseSchema.parse(
      await (await app.request(API_ROUTES.adminRooms, asAdmin)).json()
    )

    expect(listed.rooms.map((room) => room.code)).toEqual(['ABCD'])
    expect(listed.rooms[0]?.console?.system).toBe('macos')
  })
})
