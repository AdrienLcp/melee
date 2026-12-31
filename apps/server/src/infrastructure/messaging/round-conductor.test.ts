import { Result } from '@adrienlcp/result'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'

import { DEFAULT_MODE_SETTINGS } from '@melee/protocol/room'
import type { HostTrack } from '@melee/protocol/track'

import { generateHostToken } from '@melee/core/room/host-token'
import {
  ABANDONED_SEAT_MS,
  RECONNECT_GRACE_MS
} from '@melee/core/room/seat-presence'
import { COUNT_IN_LEAD_MS } from '@melee/core/time/count-in'

import { newRoom } from '@/domain/room/new-room'
import type { Room } from '@/domain/room/room'
import {
  joinAsPlayer,
  markPlayerDisconnected
} from '@/domain/room/room-service'
import {
  finishGame,
  openRound,
  revealRound,
  TRACK_DRAW_LEAD_MS
} from '@/domain/round/round-service'
import type { drawPlayableTrack } from '@/domain/round/track-pool'
import {
  type MusicSourceFailure,
  NOTHING_PLAYABLE
} from '@/infrastructure/music/music-source'

import type { Connection } from './connection'
import { commitRoom, createRoomEngine, deadlinesOf } from './room-engine'
import { replaceUnplayableClip, wakeRoom } from './round-conductor'

type DrawOutcome = Awaited<ReturnType<typeof drawPlayableTrack>>

const draw = vi.hoisted(() => ({
  next: (): Promise<DrawOutcome> => Promise.reject(new Error('unset draw'))
}))

vi.mock('@/domain/round/track-pool', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/domain/round/track-pool')>()),
  drawPlayableTrack: () => draw.next(),
  replacementTrackFor: () => draw.next(),
  stockPool: async () => ({ faults: [], hasFilled: false, isStocked: true })
}))

const OPENED_AT = 1_000_000
const COUNTDOWN_MS = 3_000
/** The countdown phase: the room's count and the silent beat before it. */
const COUNT_IN_MS = COUNTDOWN_MS + COUNT_IN_LEAD_MS
const HOLD_MS = 8_000
const REVEALED_AT = OPENED_AT + 20_000
const HELD_UNTIL = REVEALED_AT + HOLD_MS
const DRAW_DUE_AT = HELD_UNTIL - COUNT_IN_MS - TRACK_DRAW_LEAD_MS
const OPENS_AT = HELD_UNTIL - COUNT_IN_MS

const FIRST_TRACK: HostTrack = {
  artist: 'Daft Punk',
  coverUrl: null,
  film: null,
  id: '1',
  previewUrl: 'https://cdnt-preview.dzcdn.net/1.mp3',
  title: 'Around the World'
}

const NEXT_TRACK: HostTrack = {
  artist: 'Justice',
  coverUrl: null,
  film: null,
  id: '2',
  previewUrl: 'https://cdnt-preview.dzcdn.net/2.mp3',
  title: 'Genesis'
}

const OUTAGE: MusicSourceFailure = {
  code: 'music_source_unavailable',
  faults: [
    { detail: '503', kind: 'http_error', path: '/playlist/3155776842/tracks' }
  ]
}

const host: Connection = {
  close: () => {},
  playerId: null,
  role: 'host',
  send: () => {},
  sessionId: 'host-session'
}

const revealedBlindtest = (): Room => {
  const room = newRoom({
    code: 'ABCD',
    games: ['blindtest'],
    hostTokenDigest: generateHostToken(),
    locale: 'fr',
    now: OPENED_AT
  })

  room.settings.countdownMs = COUNTDOWN_MS
  room.settings.autoAdvanceMs = HOLD_MS
  room.settings.roundCount = 10

  openRound({
    content: {
      choices: [],
      clip: { startMs: 0, windowMs: null },
      clipId: 'clip-1',
      correctChoiceIndex: null,
      kind: 'blindtest',
      playback: { hasEnded: false, isPaused: false, restarts: 0 },
      track: FIRST_TRACK
    },
    id: 'round-1',
    now: OPENED_AT,
    room
  })
  revealRound(room, REVEALED_AT)

  return room
}

/** A room on a clock the test moves, woken when it asked to be, as an alarm would. */
const heldRoom = () => {
  const clock = { now: REVEALED_AT }
  const wakes: (number | null)[] = []
  const engine = createRoomEngine(revealedBlindtest(), {
    background: () => {},
    connections: { add: () => {}, all: () => [host], remove: () => {} },
    discard: () => {},
    now: () => clock.now,
    persist: () => {},
    wakeAt: (wakeAt) => {
      wakes.push(wakeAt)
    }
  })

  commitRoom(engine)

  return {
    clock,
    engine,
    fire: (): Promise<void> => {
      clock.now = wakes.at(-1) ?? clock.now

      return wakeRoom(engine)
    },
    nextWake: () => wakes.at(-1) ?? null
  }
}

const trackIdOf = (room: Room): string | null =>
  room.round?.content.kind === 'blindtest' ? room.round.content.track.id : null

const deferredDraw = () => {
  let settle: (outcome: DrawOutcome) => void = () => {}
  const pending = new Promise<DrawOutcome>((resolve) => {
    settle = resolve
  })

  draw.next = () => pending

  return { settle }
}

describe('a held blind test drawing its next track', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('[hold] starts drawing a countdown and a draw lead before the next clip', () => {
    const held = heldRoom()

    expect(held.nextWake()).toBe(DRAW_DUE_AT)
  })

  it('[hold] waits for the countdown to be due before opening a track that landed early, and starts it on the hold', async () => {
    const held = heldRoom()

    draw.next = async () => Result.success({ faults: [], track: NEXT_TRACK })

    const firing = held.fire()

    await vi.advanceTimersByTimeAsync(OPENS_AT - DRAW_DUE_AT - 1)

    expect(held.engine.room.phase).toBe('revealed')
    expect(held.engine.room.round?.index).toBe(1)

    held.clock.now = OPENS_AT
    await vi.advanceTimersByTimeAsync(1)
    await firing

    expect(held.engine.room.phase).toBe('countdown')
    expect(held.engine.room.round?.index).toBe(2)
    expect(held.engine.room.round?.startsAt).toBe(HELD_UNTIL)
  })

  it('[hold] opens nothing when the host left while the track was being drawn', async () => {
    const held = heldRoom()
    const { settle } = deferredDraw()

    const firing = held.fire()

    if (held.engine.room.round !== null) {
      held.engine.room.round.advancesAt = null
    }

    settle(Result.success({ faults: [], track: NEXT_TRACK }))
    await vi.advanceTimersByTimeAsync(HOLD_MS)
    await firing

    expect(held.engine.room.phase).toBe('revealed')
    expect(held.engine.room.round?.index).toBe(1)
  })

  it('[hold] opens nothing when the game ended while the track was being drawn', async () => {
    const held = heldRoom()
    const { settle } = deferredDraw()

    const firing = held.fire()

    finishGame(held.engine.room, held.clock.now)
    settle(Result.success({ faults: [], track: NEXT_TRACK }))
    await vi.advanceTimersByTimeAsync(HOLD_MS)
    await firing

    expect(held.engine.room.phase).toBe('finished')
    expect(held.engine.room.round).toBeNull()
  })

  it('[hold] tries again by itself after a catalogue outage, and opens the round then', async () => {
    const held = heldRoom()

    draw.next = async () => Result.failure(OUTAGE)

    await held.fire()

    expect(held.engine.room.phase).toBe('revealed')
    expect(held.engine.room.round?.advancesAt).not.toBeNull()

    const retriesAt = held.nextWake()

    expect(retriesAt).toBeGreaterThan(DRAW_DUE_AT)

    draw.next = async () => Result.success({ faults: [], track: NEXT_TRACK })

    const firing = held.fire()

    await vi.advanceTimersByTimeAsync(COUNT_IN_MS + TRACK_DRAW_LEAD_MS)
    await firing

    expect(held.engine.room.phase).toBe('countdown')
    expect(trackIdOf(held.engine.room)).toBe(NEXT_TRACK.id)
  })

  it('[hold] draws once for one round when the room is committed while the drawn track waits to open', async () => {
    const held = heldRoom()
    let draws = 0

    draw.next = async () => {
      draws += 1

      return Result.success({ faults: [], track: NEXT_TRACK })
    }

    const firing = held.fire()

    await vi.advanceTimersByTimeAsync(1)
    commitRoom(held.engine)

    // Woken again at the same moment, as a duplicate alarm would: the only
    // deadline left while the draw is out is the idle ceiling, a day away.
    const refiring = wakeRoom(held.engine)

    held.clock.now = OPENS_AT
    await vi.advanceTimersByTimeAsync(OPENS_AT - DRAW_DUE_AT)
    await Promise.all([firing, refiring])

    expect(draws).toBe(1)
    expect(held.engine.room.phase).toBe('countdown')
    expect(held.engine.room.round?.index).toBe(2)
  })

  it('[hold] spends the hold when the source has nothing left to play', async () => {
    const held = heldRoom()

    draw.next = async () => Result.failure(NOTHING_PLAYABLE)

    await held.fire()

    expect(held.engine.room.phase).toBe('revealed')
    expect(held.engine.room.round?.advancesAt).toBeNull()
    expect(
      deadlinesOf(held.engine).some((deadline) => deadline.kind === 'advance')
    ).toBe(false)
  })
})

describe('a clip replaced before its round starts', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  const countingDown = async () => {
    const held = heldRoom()

    draw.next = async () => Result.success({ faults: [], track: NEXT_TRACK })

    const firing = held.fire()

    held.clock.now = OPENS_AT
    await vi.advanceTimersByTimeAsync(OPENS_AT - DRAW_DUE_AT)
    await firing

    const roundId = held.engine.room.round?.id

    if (roundId === undefined) {
      throw new Error('no round is counting down')
    }

    return { ...held, roundId }
  }

  it('[clip] holds the countdown while the replacement is fetched', async () => {
    const { engine, roundId } = await countingDown()
    const { settle } = deferredDraw()

    const replacing = replaceUnplayableClip(engine, {
      reporter: null,
      roundId
    })

    expect(
      deadlinesOf(engine).some((deadline) => deadline.kind === 'countdown')
    ).toBe(false)

    settle(Result.success({ faults: [], track: FIRST_TRACK }))
    await replacing

    expect(
      deadlinesOf(engine).some((deadline) => deadline.kind === 'countdown')
    ).toBe(true)
  })

  it('[clip] leaves the speaker time to load a replacement that landed past the start', async () => {
    const { clock, engine, roundId } = await countingDown()
    const { settle } = deferredDraw()

    const replacing = replaceUnplayableClip(engine, {
      reporter: null,
      roundId
    })

    clock.now = HELD_UNTIL + 500
    settle(Result.success({ faults: [], track: FIRST_TRACK }))
    await replacing

    expect(engine.room.phase).toBe('countdown')
    expect(trackIdOf(engine.room)).toBe(FIRST_TRACK.id)
    expect(engine.room.round?.startsAt).toBe(HELD_UNTIL + 500 + 1_000)
  })

  it('[clip] keeps the answer in the duo of a round whose clip was replaced', async () => {
    const { engine, roundId } = await countingDown()
    const { round } = engine.room

    if (round === null) {
      throw new Error('no round is counting down')
    }

    round.mode = DEFAULT_MODE_SETTINGS.staked
    engine.room.settings.mode = DEFAULT_MODE_SETTINGS.staked
    engine.room.trackPool = ['a', 'b', 'c', 'd'].map((id) => ({
      artist: `Artist ${id}`,
      coverUrl: null,
      film: null,
      id,
      title: `Song ${id}`
    }))
    // No position the replacement can draw, so a duo left as it was shows.
    round.duoChoiceIndexes = [-1, -2]
    draw.next = async () => Result.success({ faults: [], track: FIRST_TRACK })
    await replaceUnplayableClip(engine, { reporter: null, roundId })

    const { content } = round

    expect(content.kind).toBe('blindtest')
    expect(round.duoChoiceIndexes).toContain(
      content.kind === 'blindtest' ? content.correctChoiceIndex : null
    )
  })

  it("[clip] replaces a round's clip once", async () => {
    const { engine, roundId } = await countingDown()

    draw.next = async () => Result.success({ faults: [], track: FIRST_TRACK })
    await replaceUnplayableClip(engine, { reporter: null, roundId })

    draw.next = async () => Result.success({ faults: [], track: NEXT_TRACK })
    await replaceUnplayableClip(engine, { reporter: null, roundId })

    expect(trackIdOf(engine.room)).toBe(FIRST_TRACK.id)
  })
})

describe('a seat whose screen went away', () => {
  const roomWithADroppedSeat = () => {
    const clock = { now: OPENED_AT }
    const frames: string[] = []
    const wakes: (number | null)[] = []
    const room = newRoom({
      code: 'ABCD',
      games: ['blindtest'],
      hostTokenDigest: generateHostToken(),
      locale: 'fr',
      now: OPENED_AT
    })
    const joined = joinAsPlayer({
      askedPiece: null,
      newPlayerId: 'player-zoe',
      nickname: 'Zoe',
      now: OPENED_AT,
      room,
      sessionId: 'session-zoe'
    })

    if (joined.status !== 'success') {
      throw new Error('the seat should have been taken')
    }

    markPlayerDisconnected(room, joined.data.id, OPENED_AT)

    const engine = createRoomEngine(room, {
      background: () => {},
      connections: {
        add: () => {},
        all: () => [
          {
            ...host,
            send: (frame) => {
              frames.push(frame)
            }
          }
        ],
        remove: () => {}
      },
      discard: () => {},
      now: () => clock.now,
      persist: () => {},
      wakeAt: (wakeAt) => {
        wakes.push(wakeAt)
      }
    })

    commitRoom(engine)

    return { clock, engine, frames, wakes }
  }

  it('[presence] asks to be woken as the grace runs out', () => {
    const { wakes } = roomWithADroppedSeat()

    expect(wakes.at(-1)).toBe(OPENED_AT + RECONNECT_GRACE_MS)
  })

  it('[presence] shows the seat away on that wake, and is not woken for it again', async () => {
    const { clock, engine, frames, wakes } = roomWithADroppedSeat()

    clock.now = OPENED_AT + RECONNECT_GRACE_MS
    await wakeRoom(engine)

    expect(frames.at(-1)).toContain('"isConnected":false')
    expect(wakes.at(-1)).toBe(OPENED_AT + ABANDONED_SEAT_MS)
  })
})
