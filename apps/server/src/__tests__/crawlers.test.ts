import { describe, expect, it } from 'vite-plus/test'

import { API_ROUTES } from '@melee/protocol/routes'

import { createApp } from '@/infrastructure/node/node-app'

const BROWSER =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36'

const openRoomAs = async (userAgent: string) => {
  const { app } = createApp()

  return app.request(API_ROUTES.rooms, {
    body: JSON.stringify({ games: ['buzzer'] }),
    headers: { 'content-type': 'application/json', 'User-Agent': userAgent },
    method: 'POST'
  })
}

describe('crawlers', () => {
  it('[crawler] refuses a room to a browser signed as a crawler', async () => {
    const response = await openRoomAs(
      `${BROWSER} (compatible; indexer/1.1 (+https://example.com/crawler))`
    )

    expect(response.status).toBe(403)
  })

  it('[crawler] opens a room for the same browser unsigned', async () => {
    expect((await openRoomAs(BROWSER)).status).toBe(201)
  })
})
