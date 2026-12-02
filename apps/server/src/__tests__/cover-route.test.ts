import { afterEach, describe, expect, it, vi } from 'vitest'

import { API_ROUTES } from '@melee/protocol/routes'

import { createApp } from '@/infrastructure/node/node-app'

const COVER =
  'https://cdn-images.dzcdn.net/images/cover/0123456789abcdef/250x250-000000-80-0-0.jpg'

const JPEG_BYTES = new Uint8Array([0xff, 0xd8, 0xff, 0xe0])

const coverRequest = (src: string) =>
  `${API_ROUTES.cover}?${new URLSearchParams({ src })}`

const cdnAnswering = (response: () => Response) => {
  const fetched = vi.fn(async (_url: string, _init?: RequestInit) => response())

  vi.stubGlobal('fetch', fetched)

  return fetched
}

describe('the cover route', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('[cover-route] hands back a cover from Deezer’s CDN, as Deezer said to keep it', async () => {
    const fetched = cdnAnswering(
      () =>
        new Response(JPEG_BYTES, {
          headers: {
            'cache-control': 'public, max-age=31536000',
            'content-type': 'image/jpeg'
          },
          status: 200
        })
    )
    const { app } = createApp()

    const response = await app.request(coverRequest(COVER))

    expect(response.status).toBe(200)
    expect(response.headers.get('content-type')).toBe('image/jpeg')
    expect(response.headers.get('cache-control')).toBe(
      'public, max-age=31536000'
    )
    expect(new Uint8Array(await response.arrayBuffer())).toEqual(JPEG_BYTES)
    expect(fetched).toHaveBeenCalledWith(
      COVER,
      expect.objectContaining({ redirect: 'manual' })
    )
  })

  it.each([
    ['another host', 'https://example.com/images/cover/a/250x250.jpg'],
    [
      'a host merely ending in the name',
      'https://evildzcdn.net/images/cover/a.jpg'
    ],
    ['plain http', 'http://cdn-images.dzcdn.net/images/cover/a/250x250.jpg'],
    [
      'a clip rather than a cover',
      'https://cdnt-preview.dzcdn.net/api/1/1/a.mp3'
    ],
    ['no address at all', 'not a url'],
    ['a port', 'https://cdn-images.dzcdn.net:8443/images/cover/a/250x250.jpg'],
    [
      'credentials before the host',
      'https://user:pw@cdn-images.dzcdn.net/images/cover/a/250x250.jpg'
    ],
    [
      'another subdomain of the CDN',
      'https://cdnt-preview.dzcdn.net/images/cover/a/250x250.jpg'
    ]
  ])('[cover-route] refuses %s without fetching anything', async (_, src) => {
    const fetched = cdnAnswering(() => new Response(JPEG_BYTES))
    const { app } = createApp()

    const response = await app.request(coverRequest(src))

    expect(response.status).toBe(400)
    expect(fetched).not.toHaveBeenCalled()
  })

  it.each([
    [
      'a redirect, which would fetch another host',
      () =>
        new Response(null, {
          headers: { location: 'https://example.com/' },
          status: 302
        })
    ],
    [
      'an SVG, a document that would run as this origin',
      () =>
        new Response('<svg/>', {
          headers: { 'content-type': 'image/svg+xml' },
          status: 200
        })
    ],
    [
      'a page rather than an image',
      () =>
        new Response('<html></html>', {
          headers: { 'content-type': 'text/html' },
          status: 200
        })
    ],
    [
      'a body past a cover’s size',
      () =>
        new Response(new Uint8Array(600 * 1024), {
          headers: { 'content-type': 'image/jpeg' },
          status: 200
        })
    ],
    ['the CDN failing', () => new Response(null, { status: 404 })]
  ])('[cover-route] passes nothing on from %s', async (_, answer) => {
    cdnAnswering(answer)
    const { app } = createApp()

    const response = await app.request(coverRequest(COVER))

    expect(response.status).toBe(502)
    expect(await response.arrayBuffer()).toHaveProperty('byteLength', 0)
  })
})
