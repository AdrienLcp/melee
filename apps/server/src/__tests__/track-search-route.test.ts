import { describe, expect, it, vi } from 'vite-plus/test'

import { trackListResponseSchema } from '@melee/protocol/http'
import { API_ROUTES, fillRoute } from '@melee/protocol/routes'
import { PLAYLIST_ID_MAX_LENGTH } from '@melee/protocol/track'

import { fetchTracksFor } from '@/infrastructure/music/deezer-client'
import { createApp } from '@/infrastructure/node/node-app'

import { CATALOGUE } from './room-harness'

vi.mock('@/infrastructure/music/deezer-client', async () => {
  const { deezerClientStub } = await import('./room-harness')
  const stub = deezerClientStub()

  return { ...stub, fetchTracksFor: vi.fn(stub.fetchTracksFor) }
})

describe('the track search route', () => {
  it('[catalogue] takes what the host typed from the body', async () => {
    const { app } = createApp()

    const response = await app.request(API_ROUTES.trackSearch, {
      body: JSON.stringify({ difficulty: 'hard', q: 'goldman' }),
      headers: { 'content-type': 'application/json' },
      method: 'POST'
    })

    expect(response.status).toBe(200)
    expect(trackListResponseSchema.parse(await response.json()).tracks).toEqual(
      CATALOGUE
    )
    expect(fetchTracksFor).toHaveBeenLastCalledWith(
      expect.objectContaining({
        difficulty: 'hard',
        source: { kind: 'search', query: 'goldman' }
      })
    )
  })

  it('[catalogue] never reads a search from the address, which the request log keeps', async () => {
    const { app } = createApp()

    const response = await app.request(`${API_ROUTES.trackSearch}?q=goldman`)

    expect(response.status).toBe(404)
  })

  it('[catalogue] refuses a playlist id longer than a stored source may hold', async () => {
    const { app } = createApp()
    const playlistTracks = (playlistId: string) =>
      app.request(fillRoute(API_ROUTES.playlistTracks, { playlistId }))

    expect(
      (await playlistTracks('1'.repeat(PLAYLIST_ID_MAX_LENGTH))).status
    ).toBe(200)
    expect(
      (await playlistTracks('1'.repeat(PLAYLIST_ID_MAX_LENGTH + 1))).status
    ).toBe(400)
  })
})
