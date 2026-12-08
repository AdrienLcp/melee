import { describe, expect, it } from 'vite-plus/test'

import { apiErrorResponseSchema } from '@melee/protocol/http'
import {
  API_ROUTES,
  fillRoute,
  MCP_ROUTE,
  ROOM_SOCKET_ROUTE
} from '@melee/protocol/routes'

import { isForeignOrigin } from '@/infrastructure/http/origin-guard'
import { createApp } from '@/infrastructure/node/node-app'

const FOREIGN = 'https://evil.example'
/** What `app.request` addresses a bare path to. */
const OWN = 'http://localhost'

const posted = (origin: string | null) => ({
  body: JSON.stringify({ games: ['buzzer'] }),
  headers: {
    'content-type': 'text/plain',
    ...(origin === null ? {} : { Origin: origin })
  },
  method: 'POST'
})

const POSTED_ROUTES = [
  API_ROUTES.rooms,
  API_ROUTES.walls,
  API_ROUTES.reports,
  API_ROUTES.bugReports,
  API_ROUTES.cspReports,
  fillRoute(API_ROUTES.wallPair, { pairingCode: 'ABCD' })
]

describe('foreign origins', () => {
  it.each(POSTED_ROUTES)(
    '[origin] refuses a POST to %s from a page of another origin',
    async (route) => {
      const { app } = createApp()

      const response = await app.request(route, posted(FOREIGN))

      expect(response.status).toBe(403)
      expect(apiErrorResponseSchema.parse(await response.json()).code).toBe(
        'foreign_origin'
      )
    }
  )

  it('[origin] opens a room for a page of its own origin, and for no page at all', async () => {
    const { app } = createApp()

    const own = await app.request(API_ROUTES.rooms, {
      ...posted(OWN),
      headers: { 'content-type': 'application/json', Origin: OWN }
    })
    const none = await app.request(API_ROUTES.rooms, {
      ...posted(null),
      headers: { 'content-type': 'application/json' }
    })

    expect(own.status).toBe(201)
    expect(none.status).toBe(201)
  })

  it('[origin] still answers a read from a page of another origin', async () => {
    const { app } = createApp()

    const response = await app.request(API_ROUTES.health, {
      headers: { Origin: FOREIGN }
    })

    expect(response.status).toBe(200)
  })

  it('[origin] refuses a socket upgrade from a page of another origin', async () => {
    const { app } = createApp()

    const response = await app.request(
      fillRoute(ROOM_SOCKET_ROUTE, { code: 'ABCD' }),
      {
        headers: {
          Connection: 'Upgrade',
          Origin: FOREIGN,
          Upgrade: 'websocket'
        }
      }
    )

    expect(response.status).toBe(403)
  })

  it('[origin] leaves /mcp open to every origin', async () => {
    const { app } = createApp()

    const response = await app.request(MCP_ROUTE, {
      body: JSON.stringify({ id: 1, jsonrpc: '2.0', method: 'tools/list' }),
      headers: { 'content-type': 'application/json', Origin: FOREIGN },
      method: 'POST'
    })

    expect(response.status).toBe(200)
  })

  it('[origin] lets through an origin the deployment allows', () => {
    expect(
      isForeignOrigin({
        allowedOrigins: [FOREIGN],
        origin: FOREIGN,
        url: `${OWN}/api/rooms`
      })
    ).toBe(false)
  })
})
