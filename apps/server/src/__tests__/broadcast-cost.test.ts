import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'
import type { z } from 'zod'

import type { ClientMessage } from '@melee/protocol/client-message'
import {
  DEFAULT_QUIZ_SETTINGS,
  DEFAULT_REFLEX_SETTINGS
} from '@melee/protocol/game'
import type { HostToken } from '@melee/protocol/identifiers'
import {
  DEFAULT_MODE_SETTINGS,
  DEFAULT_ROOM_SETTINGS,
  MAX_PLAYERS_PER_ROOM,
  type RoomSettings
} from '@melee/protocol/room'
import {
  type HostServerMessage,
  hostServerMessageSchema,
  type PlayerServerMessage,
  playerServerMessageSchema
} from '@melee/protocol/server-message'
import { PROTOCOL_VERSION } from '@melee/protocol/version'

import { FALSE_START_FLOOR_MS } from '@melee/core/reflex/reaction'

import { nowMs } from '@/infrastructure/clock'
import {
  BROADCAST_WINDOW_MS,
  publishRoom,
  type RoomEngine
} from '@/infrastructure/messaging/room-engine'
import {
  type JoinedSocket,
  receiveFrame
} from '@/infrastructure/messaging/socket-handler'
import { newSocketMeter } from '@/infrastructure/messaging/socket-limits'
import { openRoomInProcess } from '@/infrastructure/node/in-process-rooms'

import {
  hostView,
  type Peer,
  playerView,
  reflexRound,
  ticked
} from './room-harness'

vi.mock('@/infrastructure/questions/question-bank', async () => {
  const { questionBankStub } = await import('./room-harness')

  return questionBankStub()
})

vi.mock('@/infrastructure/music/deezer-client', async () => {
  const { deezerClientStub } = await import('./room-harness')

  return deezerClientStub()
})

vi.mock('@melee/core/reflex/flip-schedule', async (importOriginal) => ({
  ...(await importOriginal<
    typeof import('@melee/core/reflex/flip-schedule')
  >()),
  drawFlipDelayMs: () => 60,
  reflexRoundDurationMs: () => 3_000
}))

/** A full table answering a question it has twenty seconds for. */
const FULL_CHOICE_QUIZ: RoomSettings = {
  ...DEFAULT_ROOM_SETTINGS,
  countdownMs: 20,
  game: { ...DEFAULT_QUIZ_SETTINGS, roundDurationMs: 20_000 },
  mode: DEFAULT_MODE_SETTINGS.choice,
  roundCount: 3
}

const FULL_REFLEX: RoomSettings = {
  ...DEFAULT_ROOM_SETTINGS,
  countdownMs: 20,
  game: DEFAULT_REFLEX_SETTINGS,
  mode: DEFAULT_MODE_SETTINGS.buzzer,
  roundCount: null
}

/** What `docs/realtime-protocol.md` holds a screen to for one question. */
const MOST_A_SCREEN_RECEIVES_A_QUESTION = 250 * 1024

/**
 * What one send to a full table may take of a processor: a press landing
 * behind it waits that long for its turn.
 */
const MOST_A_BROADCAST_COSTS_MS = 25

/** Enough of them that Windows, which counts a processor in 16 ms steps, reads one. */
const BROADCASTS_TIMED = 40

type Screen<TMessage> = Pick<Peer<TMessage>, 'frames' | 'send'>

/**
 * A screen on the room's own process with no socket between them, and the
 * clock in the test's hands: what a table costs is then the same on a machine
 * running ten other things as on an idle one.
 */
const screenOn = <TMessage>({
  engine,
  hello,
  schema
}: {
  engine: RoomEngine
  hello: Extract<ClientMessage, { type: 'hello' }>
  schema: z.ZodType<TMessage>
}): Screen<TMessage> => {
  const frames: Screen<TMessage>['frames'] = []
  const meter = newSocketMeter(nowMs())
  let joined: JoinedSocket | null = null

  const send = (message: ClientMessage) => {
    joined = receiveFrame({
      findEngine: () => engine,
      joined,
      meter,
      raw: JSON.stringify(message),
      socket: {
        close: () => {},
        send: (raw) => {
          frames.push({
            // Parsed when a test reads it, never on the server's time.
            get message() {
              return schema.parse(JSON.parse(raw))
            },
            raw,
            receivedAt: nowMs()
          })
        }
      },
      wasClosedByHost: () => false
    })
  }

  send(hello)

  return { frames, send }
}

const bytesOf = (frames: readonly { raw: string }[]): number =>
  frames.reduce((total, { raw }) => total + raw.length, 0)

describe('what a full table costs', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  /** Every seat taken, under a name as long as a table writes. */
  const fullTable = async (settings: RoomSettings) => {
    const opened = openRoomInProcess({ games: [], locale: 'fr' })

    if (opened === null) {
      throw new Error('No room was opened')
    }

    const { engine, hostToken } = opened
    const host = hostOn({ engine, hostToken })

    host.send({ settings: ticked(settings), type: 'host.updateSettings' })

    const seats = Array.from({ length: MAX_PLAYERS_PER_ROOM }, (_, index) =>
      screenOn<PlayerServerMessage>({
        engine,
        hello: {
          nickname: `Long seated name ${String(index).padStart(2, '0')}`,
          protocolVersion: PROTOCOL_VERSION,
          role: 'player',
          type: 'hello'
        },
        schema: playerServerMessageSchema
      })
    )

    await vi.advanceTimersByTimeAsync(BROADCAST_WINDOW_MS)
    expect(hostView(host)?.players).toHaveLength(MAX_PLAYERS_PER_ROOM)

    return { engine, host, seats }
  }

  const hostOn = ({
    engine,
    hostToken
  }: {
    engine: RoomEngine
    hostToken: HostToken
  }) =>
    screenOn<HostServerMessage>({
      engine,
      hello: {
        hostToken,
        protocolVersion: PROTOCOL_VERSION,
        role: 'host',
        type: 'hello'
      },
      schema: hostServerMessageSchema
    })

  /** Moves the clock on until every seat is shown `phase`. */
  const untilEverySeatIs = async ({
    phase,
    seats
  }: {
    phase: 'playing' | 'revealed'
    seats: Screen<PlayerServerMessage>[]
  }) => {
    for (let waited = 0; waited < 10_000; waited += 10) {
      if (seats.every((seat) => playerView(seat)?.phase === phase)) {
        return
      }

      await vi.advanceTimersByTimeAsync(10)
    }

    throw new Error(`The table never reached ${phase}`)
  }

  const openQuestion = async () => {
    const { host, seats } = await fullTable(FULL_CHOICE_QUIZ)
    const framesBefore = seats.map(({ frames }) => frames.length)

    host.send({ type: 'host.startRound' })
    await untilEverySeatIs({ phase: 'playing', seats })

    return {
      framesBefore,
      roundId: hostView(host)?.round?.id ?? '',
      seats
    }
  }

  /** Every seat answers, `everyMs` apart, and the table goes to its reveal. */
  const mostReceivedAnswering = async ({ everyMs }: { everyMs: number }) => {
    const { framesBefore, roundId, seats } = await openQuestion()

    for (const seat of seats) {
      seat.send({
        answer: { choiceIndex: 0, kind: 'choice' },
        roundId,
        type: 'player.answer'
      })
      await vi.advanceTimersByTimeAsync(everyMs)
    }

    await untilEverySeatIs({ phase: 'revealed', seats })

    return Math.max(
      ...seats.map((seat, index) =>
        bytesOf(seat.frames.slice(framesBefore[index]))
      )
    )
  }

  it('[broadcast] reveals a burst of every seat answering at once at a few views a screen', async () => {
    const received = await mostReceivedAnswering({ everyMs: 1 })

    expect(received).toBeLessThan(MOST_A_SCREEN_RECEIVES_A_QUESTION / 4)
  })

  it('[broadcast] keeps a table answering one seat after another under a quarter megabyte a screen', async () => {
    const received = await mostReceivedAnswering({ everyMs: 40 })

    expect(received).toBeLessThan(MOST_A_SCREEN_RECEIVES_A_QUESTION)
  })

  it('[broadcast] stamps every press of a full heat as it arrives, and sends the table once a window', async () => {
    const { host, seats } = await fullTable(FULL_REFLEX)

    host.send({ type: 'host.startRound' })
    await untilEverySeatIs({ phase: 'playing', seats })

    const round = hostView(host)?.round
    const flipsAt = reflexRound(hostView(host))?.flipsAt ?? 0

    await vi.advanceTimersByTimeAsync(
      Math.max(0, flipsAt + FALSE_START_FLOOR_MS + 20 - nowMs())
    )

    const framesBefore = host.frames.length
    const firstPressAt = nowMs()
    const sentAt = new Map<string, number>()

    for (const seat of seats) {
      sentAt.set(playerView(seat)?.youId ?? '', nowMs())
      seat.send({ roundId: round?.id ?? '', type: 'player.buzz' })
      await vi.advanceTimersByTimeAsync(6)
    }

    const heatMs = nowMs() - firstPressAt

    await vi.advanceTimersByTimeAsync(BROADCAST_WINDOW_MS)

    const presses = reflexRound(hostView(host))?.presses ?? []

    expect(
      new Map(
        presses.map(({ atServerTime, playerId }) => [playerId, atServerTime])
      )
    ).toEqual(sentAt)
    // One as the heat opens, one a window, and the reveal's own.
    expect(host.frames.length - framesBefore).toBeLessThanOrEqual(
      Math.ceil(heatMs / BROADCAST_WINDOW_MS) + 2
    )
  })

  it('[broadcast] sends a full table its views in under 25 ms of a processor', async () => {
    const { engine } = await fullTable(FULL_REFLEX)
    const before = process.cpuUsage()

    for (let index = 0; index < BROADCASTS_TIMED; index++) {
      await vi.advanceTimersByTimeAsync(BROADCAST_WINDOW_MS)
      publishRoom(engine)
    }

    const { system, user } = process.cpuUsage(before)

    // Time on the processor, not time on the wall: a machine busy elsewhere
    // makes the second longer and leaves the first alone.
    expect((system + user) / 1_000 / BROADCASTS_TIMED).toBeLessThan(
      MOST_A_BROADCAST_COSTS_MS
    )
  })
})
