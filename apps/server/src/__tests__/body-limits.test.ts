import { describe, expect, it } from 'vite-plus/test'

import {
  BUG_REPORT_BODY_MAX_BYTES,
  CSP_REPORT_BODY_MAX_BYTES,
  REPORT_BODY_MAX_BYTES
} from '@melee/protocol/http'
import {
  CONTENT_ID_MAX_LENGTH,
  RECENT_CONTENT_MAX
} from '@melee/protocol/recent-content'
import { API_ROUTES, fillRoute, MCP_ROUTE } from '@melee/protocol/routes'

import {
  MCP_BODY_MAX_BYTES,
  ROOM_CREATION_BODY_MAX_BYTES,
  SMALL_BODY_MAX_BYTES
} from '@/infrastructure/http/body-limit'
import { inProcessReportStore } from '@/infrastructure/node/in-process-report-store'
import { createApp } from '@/infrastructure/node/node-app'
import { LIVE_ROOMS_LISTED_MAX } from '@/infrastructure/reports/report-store'

const PAIRING = { pairingCode: 'ABCD' }

const LIMITED_POSTS = [
  {
    contentType: 'application/json',
    maxBytes: MCP_BODY_MAX_BYTES,
    path: MCP_ROUTE
  },
  {
    contentType: 'application/json',
    maxBytes: REPORT_BODY_MAX_BYTES,
    path: API_ROUTES.reports
  },
  {
    contentType: 'application/json',
    maxBytes: BUG_REPORT_BODY_MAX_BYTES,
    path: API_ROUTES.bugReports
  },
  {
    contentType: 'application/csp-report',
    maxBytes: CSP_REPORT_BODY_MAX_BYTES,
    path: API_ROUTES.cspReports
  },
  {
    contentType: 'application/json',
    maxBytes: ROOM_CREATION_BODY_MAX_BYTES,
    path: API_ROUTES.rooms
  },
  {
    contentType: 'application/json',
    maxBytes: SMALL_BODY_MAX_BYTES,
    path: fillRoute(API_ROUTES.wall, PAIRING)
  },
  {
    contentType: 'application/json',
    maxBytes: SMALL_BODY_MAX_BYTES,
    path: fillRoute(API_ROUTES.wallPair, PAIRING)
  },
  {
    contentType: 'application/json',
    maxBytes: SMALL_BODY_MAX_BYTES,
    path: API_ROUTES.trackSearch
  }
] as const

/** A body that never says its length, so only counting what arrives can refuse it. */
const streamOf = (text: string): ReadableStream<Uint8Array> =>
  new ReadableStream({
    start: (controller) => {
      controller.enqueue(new TextEncoder().encode(text))
      controller.close()
    }
  })

describe('body limits', () => {
  it.each(LIMITED_POSTS)(
    '[http] refuses a body one byte over its ceiling on $path',
    async ({ contentType, maxBytes, path }) => {
      const { app } = createApp()
      const over = 'x'.repeat(maxBytes + 1)

      const declared = await app.request(path, {
        body: over,
        headers: {
          'content-length': String(over.length),
          'content-type': contentType
        },
        method: 'POST'
      })
      // `duplex` is what Node asks of a streamed body, and the DOM's types omit it.
      const streamedInit = {
        body: streamOf(over),
        duplex: 'half',
        headers: { 'content-type': contentType },
        method: 'POST'
      }
      const streamed = await app.request(path, streamedInit)

      expect(declared.status).toBe(413)
      expect(streamed.status).toBe(413)
    }
  )

  it('[http] still reads a body at its ceiling, a full memory of played content in it', async () => {
    const { app } = createApp()
    const recentContentIds = Array.from(
      { length: RECENT_CONTENT_MAX },
      (_, at) => String(at).padEnd(CONTENT_ID_MAX_LENGTH, 'x')
    )
    const body = JSON.stringify({ games: ['quiz'], recentContentIds }).padEnd(
      ROOM_CREATION_BODY_MAX_BYTES,
      ' '
    )

    const response = await app.request(API_ROUTES.rooms, {
      body,
      headers: { 'content-type': 'application/json' },
      method: 'POST'
    })

    expect(response.status).toBe(201)
  })

  it('[admin] lists the most recently moved live rooms, up to the ceiling', async () => {
    const store = inProcessReportStore()

    for (let index = 0; index <= LIVE_ROOMS_LISTED_MAX; index++) {
      await store.keepLiveRoom({
        closedAt: null,
        code: `R${index}`,
        console: null,
        game: null,
        gameCount: 0,
        openedAt: index,
        phase: 'lobby',
        readyMade: null,
        roundCount: 10,
        roundIndex: null,
        seatCount: 1,
        updatedAt: index,
        wallCount: 0
      })
    }

    const listed = await store.liveRooms({ closedSince: 0, finishedSince: 0 })

    expect(listed).toHaveLength(LIVE_ROOMS_LISTED_MAX)
    expect(listed[0]?.updatedAt).toBe(LIVE_ROOMS_LISTED_MAX)
  })
})
