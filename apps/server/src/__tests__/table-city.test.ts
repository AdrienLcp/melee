import { describe, expect, it } from 'vite-plus/test'

import { createRoomResponseSchema } from '@melee/protocol/http'
import { API_ROUTES } from '@melee/protocol/routes'

import { requestCityOf } from '@/infrastructure/http/request-city'
import { findRoomEngine } from '@/infrastructure/node/in-process-rooms'
import { createApp } from '@/infrastructure/node/node-app'

const placed = (request: Request, cf: object): Request =>
  Object.assign(request, { cf })

const cityKeptFor = async (console: object | null) => {
  const { app } = createApp()
  const body = JSON.stringify({ console })
  const response = await app.request(
    placed(
      new Request(`http://localhost${API_ROUTES.rooms}`, {
        body,
        // Declared as a browser does: without it the body limit rebuilds the
        // request, which under Node loses `cf`.
        headers: {
          'content-length': String(body.length),
          'content-type': 'application/json'
        },
        method: 'POST'
      }),
      { city: 'Lyon' }
    )
  )
  const { code } = createRoomResponseSchema.parse(await response.json())

  return findRoomEngine(code)?.room.ledger.city
}

describe('the city a table is opened from', () => {
  it('[privacy] is the one Cloudflare hangs on the request, and none otherwise', () => {
    const request = () => new Request('http://localhost/')

    expect(requestCityOf(placed(request(), { city: 'Lyon' }))).toBe('Lyon')
    expect(requestCityOf(placed(request(), { country: 'FR' }))).toBeNull()
    expect(requestCityOf(request())).toBeNull()
  })

  it('[privacy] is not kept for a device that refused audience measurement', async () => {
    const device = { browser: 'chrome', id: 'abcdefghijkl', system: 'android' }

    expect(await cityKeptFor(device)).toBe('Lyon')
    expect(await cityKeptFor(null)).toBeNull()
  })
})
