import { Result } from '@adrienlcp/result'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'

import { DEFAULT_BLINDTEST_SETTINGS } from '@melee/protocol/game'
import type { CatalogueTrack } from '@melee/protocol/http'
import { catalogueOf, EVERY_STRAND } from '@melee/protocol/track'

import { generateHostToken } from '@melee/core/room/host-token'

import { newRoom } from '@/domain/room/new-room'
import type { Room } from '@/domain/room/room'

import { drawPlayableTrack, READY_TRACKS, stockPool } from './track-pool'

const MINUTE = 60_000
/** What Deezer signs an address for. */
const PREVIEW_LIFE_MS = 15 * MINUTE

const CATALOGUE: CatalogueTrack[] = Array.from({ length: 60 }, (_, index) => ({
  artist: `Artist ${index}`,
  coverUrl: null,
  film: null,
  id: `song-${index}`,
  title: `Song ${index}`
}))

/** Deezer as the test sets it: its clock, what it refuses, what it was asked. */
const deezer = vi.hoisted(() => ({
  asked: { lists: 0, tracks: 0 },
  listed: 60,
  now: 0,
  refusals: 0
}))

const previewUrlOf = (id: string): string =>
  `https://cdnt-preview.dzcdn.net/${id}.mp3?hdnea=exp=${(deezer.now + PREVIEW_LIFE_MS) / 1_000}~acl=x`

const refusing = (path: string) => {
  if (deezer.refusals <= 0) {
    return null
  }

  deezer.refusals -= 1

  return Result.failure({
    code: 'music_source_unavailable' as const,
    faults: [{ detail: '403', kind: 'http_error' as const, path }]
  })
}

vi.mock('@/infrastructure/music/deezer-client', () => ({
  fetchHostTrack: async (trackId: string) => {
    deezer.asked.tracks += 1

    const track = CATALOGUE.find((candidate) => candidate.id === trackId)

    return (
      refusing(`/track/${trackId}`) ??
      (track === undefined
        ? Result.failure({ code: 'no_content_available', faults: [] })
        : Result.success({ ...track, previewUrl: previewUrlOf(trackId) }))
    )
  },
  fetchTracksFor: async () => {
    deezer.asked.lists += 1

    const tracks = CATALOGUE.slice(0, deezer.listed)

    return (
      refusing('/playlist/1/tracks') ??
      Result.success({
        faults: [],
        previews: new Map(tracks.map(({ id }) => [id, previewUrlOf(id)])),
        tracks
      })
    )
  }
}))

const settings = { ...DEFAULT_BLINDTEST_SETTINGS, source: EVERY_STRAND }

const emptyRoom = (): Room =>
  newRoom({
    code: 'ABCD',
    games: ['blindtest'],
    hostTokenDigest: generateHostToken(),
    locale: 'fr',
    now: 0
  })

const draw = async (room: Room) => {
  const drawing = drawPlayableTrack({ now: deezer.now, room, settings })

  await vi.runAllTimersAsync()

  return drawing
}

const stock = (room: Room, asked = settings) =>
  stockPool({
    canTopUp: true,
    isStillWanted: () => true,
    now: deezer.now,
    room,
    settings: asked
  })

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
  deezer.asked = { lists: 0, tracks: 0 }
  deezer.listed = 60
  deezer.now = 0
  deezer.refusals = 0
})

afterEach(() => {
  vi.useRealTimers()
})

describe('a blind test while Deezer refuses the server', () => {
  it('[refusal] opens every round of a block on the tracks in hand', async () => {
    const room = emptyRoom()

    await stock(room)
    deezer.refusals = Number.POSITIVE_INFINITY

    for (let round = 0; round < 10; round++) {
      deezer.now += MINUTE

      const drawn = await draw(room)

      expect(drawn.status).toBe('success')
    }
  })

  it('[refusal] holds through a block that starts once the first addresses have run out', async () => {
    const room = emptyRoom()

    await stock(room)
    deezer.now = PREVIEW_LIFE_MS
    await stock(room)
    deezer.refusals = Number.POSITIVE_INFINITY

    for (let round = 0; round < READY_TRACKS; round++) {
      deezer.now += MINUTE

      const drawn = await draw(room)

      expect(drawn.status).toBe('success')
    }
  })

  it('[refusal] never opens a round on an address about to run out', async () => {
    const room = emptyRoom()

    await stock(room)
    deezer.now = PREVIEW_LIFE_MS - MINUTE

    const drawn = await draw(room)

    expect(deezer.asked.tracks).toBe(1)
    expect(drawn.status === 'success' && drawn.data.track.previewUrl).toContain(
      `exp=${(deezer.now + PREVIEW_LIFE_MS) / 1_000}~`
    )
  })

  it('[refusal] spends no track nobody heard, and says the source is down rather than spent', async () => {
    const room = emptyRoom()

    await stock(room)
    room.trackPreviews = new Map()
    deezer.refusals = Number.POSITIVE_INFINITY

    const drawn = await draw(room)

    expect(drawn.status === 'failure' && drawn.error.code).toBe(
      'music_source_unavailable'
    )
    expect(room.trackPool).toHaveLength(CATALOGUE.length)
    expect(room.playedContentIds.size).toBe(0)
  })

  it('[refusal] asks again for a first list refused once', async () => {
    const room = emptyRoom()

    deezer.refusals = 1

    const drawn = await draw(room)

    expect(drawn.status).toBe('success')
    expect(drawn.status === 'success' && drawn.data.faults).toHaveLength(1)
  })
})

describe('what a table asks Deezer for ahead', () => {
  it('[stock] asks for no track the lists already gave the address of', async () => {
    const room = emptyRoom()

    await stock(room)
    await draw(room)

    expect(deezer.asked).toEqual({ lists: 1, tracks: 0 })
  })

  it('[stock] asks nothing more of a table already ahead', async () => {
    const room = emptyRoom()

    await stock(room)
    await stock(room)

    expect(deezer.asked).toEqual({ lists: 1, tracks: 0 })
  })

  it('[stock] stops at the first refusal and says it is not done', async () => {
    const room = emptyRoom()

    await stock(room)
    deezer.now = PREVIEW_LIFE_MS
    deezer.refusals = Number.POSITIVE_INFINITY

    const { isStocked } = await stock(room)

    expect(isStocked).toBe(false)
    expect(deezer.asked.tracks).toBe(1)
  })

  it('[stock] keeps the tracks in hand when a low pool cannot be topped up', async () => {
    const room = emptyRoom()

    deezer.listed = 5
    await stock(room)
    deezer.refusals = Number.POSITIVE_INFINITY

    const { isStocked } = await stock(room)

    expect(isStocked).toBe(false)
    expect(room.trackPool).toHaveLength(5)
    expect((await draw(room)).status).toBe('success')
  })

  it('[stock] keeps the pool of a table back from another game, and drops it for another source', async () => {
    const room = emptyRoom()

    await stock(room)
    room.settings.game = null
    await stock(room)

    expect(deezer.asked.lists).toBe(1)

    await stock(room, {
      ...settings,
      source: catalogueOf({ decades: ['1980s'] })
    })

    expect(deezer.asked.lists).toBe(2)
  })

  it('[stock] leaves the pool alone once the host has chosen another source', async () => {
    const room = emptyRoom()

    await stockPool({
      canTopUp: true,
      isStillWanted: () => false,
      now: 0,
      room,
      settings
    })

    expect(room.trackPool).toEqual([])
  })
})
