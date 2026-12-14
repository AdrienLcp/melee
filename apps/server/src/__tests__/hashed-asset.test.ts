import { describe, expect, it } from 'vite-plus/test'

import {
  ASSET_RETRY_DELAYS_MS,
  fetchHashedAsset,
  HASHED_ASSET_CACHE_CONTROL,
  servedHashedAsset
} from '@/infrastructure/http/hashed-asset'

const STALE_CACHE_CONTROL = 'public, max-age=0, must-revalidate'

describe('servedHashedAsset', () => {
  it('[assets] answers 404 where the asset server fell back to the shell', () => {
    const shell = new Response('<!DOCTYPE html>', {
      headers: { 'Content-Type': 'text/html; charset=utf-8' }
    })

    expect(servedHashedAsset(shell).status).toBe(404)
  })

  it('[assets] serves a stylesheet it holds with its body, cached for good', async () => {
    const stylesheet = new Response('a{}', {
      headers: {
        'Cache-Control': STALE_CACHE_CONTROL,
        'Content-Type': 'text/css'
      }
    })

    const served = servedHashedAsset(stylesheet)

    expect(served.status).toBe(200)
    expect(served.headers.get('Content-Type')).toBe('text/css')
    expect(served.headers.get('Cache-Control')).toBe(HASHED_ASSET_CACHE_CONTROL)
    expect(await served.text()).toBe('a{}')
  })

  it('[assets] keeps a revalidated chunk cached for good', () => {
    const notModified = new Response(null, {
      headers: { 'Cache-Control': STALE_CACHE_CONTROL },
      status: 304
    })

    expect(servedHashedAsset(notModified).headers.get('Cache-Control')).toBe(
      HASHED_ASSET_CACHE_CONTROL
    )
  })

  it('[assets] never caches a failure', () => {
    const failure = new Response('oops', {
      headers: { 'Content-Type': 'text/plain' },
      status: 500
    })

    expect(servedHashedAsset(failure).headers.get('Cache-Control')).toBeNull()
  })
})

const answering = (statuses: number[]) => {
  const left = [...statuses]

  return async () => new Response(null, { status: left.shift() ?? 200 })
}

describe('fetchHashedAsset', () => {
  it('[assets] asks again past a 5xx and serves the file once it answers', async () => {
    const waits: number[] = []

    const { asks, response } = await fetchHashedAsset({
      fetchAsset: answering([500, 503, 200]),
      wait: async (ms) => {
        waits.push(ms)
      }
    })

    expect(response.status).toBe(200)
    expect(asks).toBe(3)
    expect(waits).toEqual(ASSET_RETRY_DELAYS_MS.slice(0, 2))
  })

  it('[assets] asks once a file it holds, and once a file that is gone', async () => {
    const held = await fetchHashedAsset({
      fetchAsset: answering([200]),
      wait: async () => undefined
    })
    const gone = await fetchHashedAsset({
      fetchAsset: answering([404]),
      wait: async () => undefined
    })

    expect([held.asks, gone.asks]).toEqual([1, 1])
  })

  it('[assets] passes the failure on once every wait has run out', async () => {
    const { asks, response } = await fetchHashedAsset({
      fetchAsset: answering(Array.from({ length: 10 }, () => 500)),
      wait: async () => undefined
    })

    expect(response.status).toBe(500)
    expect(asks).toBe(ASSET_RETRY_DELAYS_MS.length + 1)
  })
})
