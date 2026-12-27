import { afterEach, describe, expect, it, vi } from 'vite-plus/test'

import { generateHostToken } from '@melee/core/room/host-token'
import { COUNT_IN_LEAD_MS, RULE_COUNTDOWN_MS } from '@melee/core/time/count-in'

import { newRoom } from '@/domain/room/new-room'
import type { Room } from '@/domain/room/room'
import {
  ABANDONED_ROOM_GRACE_MS,
  IDLE_ROOM_CEILING_MS
} from '@/domain/room/room-deadlines'
import { joinAsPlayer } from '@/domain/room/room-service'
import {
  openRound,
  registerBuzz,
  revealRound,
  startRoundClock
} from '@/domain/round/round-service'

import type { Connection } from './connection'
import {
  BROADCAST_WINDOW_MS,
  commitRoom,
  createRoomEngine,
  publishRoom,
  type RoomEngine
} from './room-engine'
import { wakeRoom } from './round-conductor'

const OPENED_AT = 1_000_000
const COUNTDOWN_MS = 3_000
/** The countdown phase: the room's count and the silent beat before it. */
const COUNT_IN_MS = COUNTDOWN_MS + COUNT_IN_LEAD_MS
/** The same on a game's first round, counted in long enough to read its rule. */
const FIRST_COUNT_IN_MS = RULE_COUNTDOWN_MS + COUNT_IN_LEAD_MS
const ANSWER_WINDOW_MS = 10_000
const HOLD_MS = 5_000

const host: Connection = {
  close: () => {},
  playerId: null,
  role: 'host',
  send: () => {},
  sessionId: 'host-session'
}

/**
 * A room as a runtime that evicted it would find it again: the snapshot and
 * the sockets still attached, and no timer, closure or map from before.
 */
const restore = (snapshot: Room, { at }: { at: number }) => {
  const clock = { now: at }
  const wakes: (number | null)[] = []
  const discarded = { count: 0 }
  const engine: RoomEngine = createRoomEngine(structuredClone(snapshot), {
    background: () => {},
    connections: { add: () => {}, all: () => [host], remove: () => {} },
    discard: () => {
      discarded.count += 1
    },
    now: () => clock.now,
    persist: () => {},
    wakeAt: (wakeAt) => {
      wakes.push(wakeAt)
    }
  })

  commitRoom(engine)

  return {
    clock,
    discarded,
    engine,
    /** Runs the room at the moment it asked to be woken, as an alarm would. */
    fire: (): Promise<void> => {
      clock.now = wakes.at(-1) ?? clock.now

      return wakeRoom(engine)
    },
    nextWake: () => wakes.at(-1) ?? null
  }
}

const buzzerRoomInCountdown = (): Room => {
  const room = newRoom({
    code: 'ABCD',
    games: ['buzzer'],
    hostTokenDigest: generateHostToken(),
    locale: 'fr',
    now: OPENED_AT
  })

  room.settings.countdownMs = COUNTDOWN_MS
  room.settings.autoAdvanceMs = HOLD_MS

  if (room.settings.mode.kind === 'buzzer') {
    room.settings.mode.answerWindowMs = ANSWER_WINDOW_MS
  }

  joinAsPlayer({
    askedPiece: null,
    newPlayerId: 'alice',
    nickname: 'Alice',
    now: OPENED_AT,
    room,
    sessionId: 'alice-session'
  })
  openRound({
    content: { kind: 'buzzer' },
    id: 'round-1',
    now: OPENED_AT,
    room
  })

  return room
}

describe('a room restored from a snapshot', () => {
  it('[deadline] lands its countdown when it was due, not a countdown later', async () => {
    const snapshot = buzzerRoomInCountdown()
    const restored = restore(snapshot, { at: OPENED_AT + 1_000 })

    expect(restored.nextWake()).toBe(OPENED_AT + FIRST_COUNT_IN_MS)

    await restored.fire()

    expect(restored.engine.room.phase).toBe('playing')
  })

  it('[deadline] runs out the floor on the window the buzz was given', async () => {
    const snapshot = buzzerRoomInCountdown()
    const startedAt = OPENED_AT + FIRST_COUNT_IN_MS
    const buzzedAt = startedAt + 2_000

    startRoundClock({ now: startedAt, room: snapshot, roundId: 'round-1' })
    registerBuzz({
      now: buzzedAt,
      playerId: 'alice',
      room: snapshot,
      roundId: 'round-1'
    })

    const restored = restore(snapshot, { at: buzzedAt + 4_000 })

    expect(restored.nextWake()).toBe(buzzedAt + ANSWER_WINDOW_MS)

    await restored.fire()

    expect(restored.engine.room.round?.activeBuzz).toBeNull()
    expect(restored.engine.room.round?.lockedOutPlayerIds.has('alice')).toBe(
      true
    )
  })

  it('[deadline] opens the next round a countdown before its hold ends, and starts it when the hold does', async () => {
    const snapshot = buzzerRoomInCountdown()
    const revealedAt = OPENED_AT + FIRST_COUNT_IN_MS + 1_000

    startRoundClock({
      now: OPENED_AT + FIRST_COUNT_IN_MS,
      room: snapshot,
      roundId: 'round-1'
    })
    revealRound(snapshot, revealedAt)

    const restored = restore(snapshot, { at: revealedAt + 1_000 })

    expect(restored.nextWake()).toBe(revealedAt + HOLD_MS - COUNT_IN_MS)

    await restored.fire()

    expect(restored.engine.room.phase).toBe('countdown')
    expect(restored.engine.room.round?.index).toBe(2)
    expect(restored.engine.room.round?.startsAt).toBe(revealedAt + HOLD_MS)
  })

  it('[deadline] counts the whole countdown in when the alarm opening it fires late', async () => {
    const snapshot = buzzerRoomInCountdown()
    const revealedAt = OPENED_AT + FIRST_COUNT_IN_MS + 1_000
    const lateMs = 700

    startRoundClock({
      now: OPENED_AT + FIRST_COUNT_IN_MS,
      room: snapshot,
      roundId: 'round-1'
    })
    revealRound(snapshot, revealedAt)

    const restored = restore(snapshot, { at: revealedAt + 1_000 })
    const firesAt = (restored.nextWake() ?? 0) + lateMs

    restored.clock.now = firesAt
    await wakeRoom(restored.engine)

    expect(restored.engine.room.phase).toBe('countdown')
    expect(restored.engine.room.round?.startsAt).toBe(firesAt + COUNT_IN_MS)
  })

  it('[deadline] asks for nothing while the round is frozen for an absent host', () => {
    const snapshot = buzzerRoomInCountdown()
    const restored = restore(snapshot, { at: OPENED_AT })

    restored.engine.connections.all = () => []
    commitRoom(restored.engine)

    expect(restored.nextWake()).toBe(OPENED_AT + ABANDONED_ROOM_GRACE_MS)
  })

  it('[deadline] discards what it stored once nobody came back to it', async () => {
    const restored = restore(buzzerRoomInCountdown(), { at: OPENED_AT })

    restored.engine.connections.all = () => []
    commitRoom(restored.engine)
    await restored.fire()

    expect(restored.discarded.count).toBe(1)
    expect(restored.engine.isClosed).toBe(true)
  })

  it('[clock] closes a room a wall keeps open once a day passed with nobody acting', async () => {
    const lobby = newRoom({
      code: 'ABCD',
      games: ['buzzer'],
      hostTokenDigest: generateHostToken(),
      locale: 'fr',
      now: OPENED_AT
    })
    const restored = restore(lobby, { at: OPENED_AT })
    const wall: Connection = {
      aspect: null,
      close: () => {},
      isSpeaker: true,
      number: 1,
      playerId: null,
      role: 'wall',
      send: () => {},
      sessionId: 'wall-session'
    }

    restored.engine.connections.all = () => [wall]
    commitRoom(restored.engine)

    expect(restored.nextWake()).toBe(OPENED_AT + IDLE_ROOM_CEILING_MS)

    await restored.fire()

    expect(restored.discarded.count).toBe(1)
    expect(restored.engine.isClosed).toBe(true)
  })
})

describe('a published room', () => {
  it('[persistence] is handed to storage before any screen is sent it', () => {
    const events: string[] = []
    const wall: Extract<Connection, { role: 'wall' }> = {
      aspect: null,
      close: () => {},
      isSpeaker: false,
      number: 1,
      playerId: null,
      role: 'wall',
      send: () => {
        events.push('send')
      },
      sessionId: 'wall-session'
    }
    const engine = createRoomEngine(buzzerRoomInCountdown(), {
      background: () => {},
      connections: { add: () => {}, all: () => [wall], remove: () => {} },
      discard: () => {},
      now: () => OPENED_AT,
      persist: () => {
        events.push(wall.isSpeaker ? 'persist speaker' : 'persist')
      },
      wakeAt: () => {}
    })

    publishRoom(engine)

    expect(events).toEqual(['persist speaker', 'send'])
  })
})

describe('a burst of changes', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  const countingEngine = () => {
    const clock = { now: OPENED_AT }
    const sent = { count: 0 }
    const screen: Connection = {
      ...host,
      send: () => {
        sent.count += 1
      }
    }
    const engine = createRoomEngine(buzzerRoomInCountdown(), {
      background: () => {},
      connections: { add: () => {}, all: () => [screen], remove: () => {} },
      discard: () => {},
      now: () => clock.now,
      persist: () => {},
      wakeAt: () => {}
    })

    return { clock, engine, sent }
  }

  it('[broadcast] sends the first change at once and the rest of its window as one view', () => {
    vi.useFakeTimers()
    const { clock, engine, sent } = countingEngine()

    publishRoom(engine)
    clock.now += 10
    publishRoom(engine)
    publishRoom(engine)

    expect(sent.count).toBe(1)

    clock.now += BROADCAST_WINDOW_MS
    vi.advanceTimersByTime(BROADCAST_WINDOW_MS)

    expect(sent.count).toBe(2)
  })

  it('[broadcast] never holds a phase turning over', () => {
    vi.useFakeTimers()
    const { clock, engine, sent } = countingEngine()

    publishRoom(engine)
    clock.now += 10
    engine.room.phase = 'playing'
    publishRoom(engine)

    expect(sent.count).toBe(2)
  })
})
