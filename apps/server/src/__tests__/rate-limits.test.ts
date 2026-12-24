import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'

import { apiErrorResponseSchema } from '@melee/protocol/http'
import {
  API_ROUTES,
  fillRoute,
  MCP_ROUTE,
  ROOM_SOCKET_ROUTE
} from '@melee/protocol/routes'

import {
  createApp,
  REQUESTS_BEFORE_RATE_LIMIT,
  SOCKETS_BEFORE_RATE_LIMIT
} from '@/infrastructure/node/node-app'

const ADMIN_TOKEN = 'a'.repeat(48)

const ADDRESS = '203.0.113.7'

type Request = { init?: RequestInit; path: string }

const fromAddress = ({ init, path }: Request): [string, RequestInit] => [
  path,
  {
    ...init,
    headers: { ...init?.headers, 'CF-Connecting-IP': ADDRESS }
  }
]

const postJson = (path: string): Request => ({
  init: {
    body: '{}',
    headers: { 'content-type': 'application/json' },
    method: 'POST'
  },
  path
})

/**
 * Each request is one the route refuses for its own reason — a bad query, a
 * wrong key — because the count runs first, so none of them reaches a room or
 * Deezer while the allowance is spent.
 */
const spendThenRefuse = async ({
  allowance,
  requests
}: {
  allowance: number
  requests: readonly Request[]
}): Promise<{ refused: Response; statuses: number[] }> => {
  const { app } = createApp({ adminToken: ADMIN_TOKEN })
  const statuses: number[] = []

  for (let sent = 0; sent < allowance; sent++) {
    const request = requests[sent % requests.length]

    if (request !== undefined) {
      statuses.push((await app.request(...fromAddress(request))).status)
    }
  }

  const [last] = requests

  if (last === undefined) {
    throw new Error('No request to send')
  }

  return { refused: await app.request(...fromAddress(last)), statuses }
}

const expectRateLimited = async ({
  refused,
  statuses
}: {
  refused: Response
  statuses: number[]
}): Promise<void> => {
  expect(statuses).not.toContain(429)
  expect(refused.status).toBe(429)
  expect(apiErrorResponseSchema.parse(await refused.json()).code).toBe(
    'rate_limited'
  )
}

describe('rate limits per address', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', () => {
      throw new Error('A rate-limit test reached the network')
    })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('[rate-limit] stops one address from walking the room codes', async () => {
    await expectRateLimited(
      await spendThenRefuse({
        allowance: REQUESTS_BEFORE_RATE_LIMIT.roomLookups,
        requests: [{ path: fillRoute(API_ROUTES.room, { code: 'ABCD' }) }]
      })
    )
  })

  it('[rate-limit] counts searches and playlist previews against one Deezer allowance', async () => {
    const spent = await spendThenRefuse({
      allowance: REQUESTS_BEFORE_RATE_LIMIT.catalogueReads,
      requests: [
        postJson(API_ROUTES.trackSearch),
        {
          path: `${fillRoute(API_ROUTES.playlistTracks, {
            playlistId: '908622995'
          })}?difficulty=unknown`
        }
      ]
    })

    expect(new Set(spent.statuses)).toEqual(new Set([400]))
    await expectRateLimited(spent)
  })

  it('[rate-limit] stops one address from guessing a host token by pairing walls', async () => {
    await expectRateLimited(
      await spendThenRefuse({
        allowance: REQUESTS_BEFORE_RATE_LIMIT.wallPairings,
        requests: [
          postJson(fillRoute(API_ROUTES.wallPair, { pairingCode: 'ABCDEF' }))
        ]
      })
    )
  })

  it('[rate-limit] leaves a polling wall its checks and stops a flood of them', async () => {
    await expectRateLimited(
      await spendThenRefuse({
        allowance: REQUESTS_BEFORE_RATE_LIMIT.wallPolls,
        requests: [
          postJson(fillRoute(API_ROUTES.wall, { pairingCode: 'ABCDEF' }))
        ]
      })
    )
  })

  it('[rate-limit] leaves a full table its covers and stops a flood of them', async () => {
    await expectRateLimited(
      await spendThenRefuse({
        allowance: REQUESTS_BEFORE_RATE_LIMIT.coverReads,
        requests: [{ path: `${API_ROUTES.cover}?src=nowhere` }]
      })
    )
  })

  it('[rate-limit] leaves a full table its clips and stops a flood of them', async () => {
    await expectRateLimited(
      await spendThenRefuse({
        allowance: REQUESTS_BEFORE_RATE_LIMIT.clipReads,
        requests: [
          {
            path: fillRoute(API_ROUTES.roomClip, {
              clipId: 'nothing',
              code: 'ABCD'
            })
          }
        ]
      })
    )
  })

  it('[rate-limit] counts content policy reports before reading one', async () => {
    const spent = await spendThenRefuse({
      allowance: REQUESTS_BEFORE_RATE_LIMIT.cspReports,
      requests: [postJson(API_ROUTES.cspReports)]
    })

    expect(new Set(spent.statuses)).toEqual(new Set([415]))
    await expectRateLimited(spent)
  })

  it('[rate-limit] stops one address from flooding the assistant endpoint', async () => {
    await expectRateLimited(
      await spendThenRefuse({
        allowance: REQUESTS_BEFORE_RATE_LIMIT.mcpCalls,
        requests: [postJson(MCP_ROUTE)]
      })
    )
  })

  it('[rate-limit] counts a wrong admin key before checking it', async () => {
    const spent = await spendThenRefuse({
      allowance: REQUESTS_BEFORE_RATE_LIMIT.adminRequests,
      requests: [
        {
          init: { headers: { Authorization: 'Bearer wrong' } },
          path: API_ROUTES.adminRooms
        }
      ]
    })

    expect(new Set(spent.statuses)).toEqual(new Set([404]))
    await expectRateLimited(spent)
  })

  it('[rate-limit] refuses a socket upgrade before the room is asked', async () => {
    const { refused, statuses } = await spendThenRefuse({
      allowance: SOCKETS_BEFORE_RATE_LIMIT,
      requests: [{ path: fillRoute(ROOM_SOCKET_ROUTE, { code: 'ABCD' }) }]
    })

    expect(statuses).not.toContain(429)
    expect(refused.status).toBe(429)
  })
})
