import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'

import { API_ROUTES, fillRoute } from '@melee/protocol/routes'

import { startRoomHarness } from './node-room-harness'
import {
  blindtestRound,
  hostContent,
  hostView,
  PREVIEW_HOST,
  type RoomHarness,
  waitFor
} from './room-harness'

vi.mock('@/infrastructure/music/deezer-client', async () => {
  const { deezerClientStub } = await import('./room-harness')
  const { fetchClip } = await vi.importActual<
    typeof import('@/infrastructure/music/deezer-client')
  >('@/infrastructure/music/deezer-client')

  return { ...deezerClientStub(), fetchClip }
})

const MP3_BYTES = new Uint8Array([0x49, 0x44, 0x33, 0x04])
const realFetch = globalThis.fetch

/** Stands in for Deezer's CDN alone: the room itself is reached for real. */
const cdnAnswering = (response: () => Response) => {
  const asked = vi.fn((_url: string, _init?: RequestInit) => response())

  vi.stubGlobal('fetch', async (input: string, init?: RequestInit) =>
    new URL(input).hostname === PREVIEW_HOST
      ? asked(input, init)
      : realFetch(input, init)
  )

  return asked
}

const mp3 = (init: ResponseInit = {}) =>
  new Response(MP3_BYTES, {
    ...init,
    headers: { 'content-type': 'audio/mpeg', ...init.headers }
  })

let room: RoomHarness

beforeEach(async () => {
  room = await startRoomHarness()
})

afterEach(async () => {
  vi.unstubAllGlobals()
  await room.stop()
})

const roomPlayingAClip = async () => {
  const { code, host } = await room.openRoom()

  await room.seat({ code, nickname: 'Alice' })
  host.send({ type: 'host.startRound' })
  await waitFor(() => hostView(host)?.phase === 'playing', 'the clip to start')

  const clipId = blindtestRound(hostView(host))?.clipId ?? ''
  const audioUrl = hostContent(host)?.audioUrl

  return {
    ask: (id = clipId, init: RequestInit = {}) =>
      fetch(
        `http://${room.origin}${fillRoute(API_ROUTES.roomClip, { clipId: id, code })}`,
        init
      ),
    audioUrl,
    clipId,
    host
  }
}

describe('the clip route', () => {
  it('[clip-route] plays the clip on screen, kept nowhere and by this site alone', async () => {
    const asked = cdnAnswering(() => mp3())
    const { ask, audioUrl } = await roomPlayingAClip()

    const response = await ask()

    expect(response.status).toBe(200)
    expect(new Uint8Array(await response.arrayBuffer())).toEqual(MP3_BYTES)
    expect(response.headers.get('cache-control')).toBe('no-store')
    expect(response.headers.get('cross-origin-resource-policy')).toBe(
      'same-origin'
    )
    expect(asked).toHaveBeenCalledWith(
      audioUrl,
      expect.objectContaining({ redirect: 'manual' })
    )
  })

  it('[clip-route] hands a range through, which Safari plays nothing without', async () => {
    const asked = cdnAnswering(() =>
      mp3({ headers: { 'content-range': 'bytes 0-3/4' }, status: 206 })
    )
    const { ask } = await roomPlayingAClip()

    const response = await ask(undefined, { headers: { range: 'bytes=0-3' } })

    expect(response.status).toBe(206)
    expect(response.headers.get('content-range')).toBe('bytes 0-3/4')
    expect(asked.mock.lastCall?.[1]?.headers).toMatchObject({
      range: 'bytes=0-3'
    })
  })

  it('[clip-route] says nothing that names the track', async () => {
    cdnAnswering(() =>
      mp3({ headers: { etag: '"the-file"', 'x-object': 'africa.mp3' } })
    )
    const { ask, audioUrl, clipId } = await roomPlayingAClip()

    const response = await ask()

    expect(response.headers.get('etag')).toBeNull()
    expect(response.headers.get('x-object')).toBeNull()
    expect(audioUrl).not.toContain(clipId)
  })

  it('[clip-route] answers to the clip on screen alone', async () => {
    const asked = cdnAnswering(() => mp3())
    const { ask, clipId, host } = await roomPlayingAClip()

    expect((await ask('another')).status).toBe(404)

    host.send({
      roundId: hostView(host)?.round?.id ?? '',
      type: 'host.reveal'
    })
    await waitFor(() => hostView(host)?.phase === 'revealed', 'the reveal')
    host.send({ type: 'host.nextRound' })
    await waitFor(
      () => blindtestRound(hostView(host))?.clipId !== clipId,
      'the next clip'
    )

    expect((await ask(clipId)).status).toBe(404)
    expect(asked).not.toHaveBeenCalled()
  })

  it.each([
    ['a dead address', () => new Response(null, { status: 403 })],
    [
      'a redirect, which would fetch another host',
      () =>
        new Response(null, {
          headers: { location: 'https://example.com/' },
          status: 302
        })
    ],
    [
      'a page rather than a clip',
      () => new Response('<html>', { headers: { 'content-type': 'text/html' } })
    ]
  ])('[clip-route] passes nothing on from %s', async (_, answer) => {
    cdnAnswering(answer)
    const { ask } = await roomPlayingAClip()

    const response = await ask()

    expect(response.status).toBe(502)
    expect(await response.text()).toBe('')
  })
})
