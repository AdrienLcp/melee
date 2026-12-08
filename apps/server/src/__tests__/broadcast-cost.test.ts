import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'

import {
  DEFAULT_QUIZ_SETTINGS,
  DEFAULT_REFLEX_SETTINGS
} from '@melee/protocol/game'
import {
  DEFAULT_MODE_SETTINGS,
  DEFAULT_ROOM_SETTINGS,
  MAX_PLAYERS_PER_ROOM,
  type RoomSettings
} from '@melee/protocol/room'
import type { PlayerServerMessage } from '@melee/protocol/server-message'

import { FALSE_START_FLOOR_MS } from '@melee/core/reflex/reaction'

import { nowMs } from '@/infrastructure/clock'

import { startRoomHarness } from './node-room-harness'
import {
  hostView,
  type Peer,
  playerView,
  type RoomHarness,
  reflexRound,
  sleep,
  waitFor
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
 * Two bounds below rest on timing measured in one process, where 24 harness
 * sockets parse every view on the server's own event loop: a burst landing
 * inside one send window, and a press stamped as it arrives. On a workstation
 * busy with other sessions a burst spread past the window (166 KB a screen)
 * and a press drifted up to 2.9 s; both pass on CI. The pre-push hook sets
 * this so a busy machine is not refused a push, and CI still holds both.
 */
const onAQuietMachine = process.env.MELEE_BUSY_MACHINE !== '1'

const bytesOf = (frames: readonly { raw: string }[]): number =>
  frames.reduce((total, { raw }) => total + raw.length, 0)

describe('what a full table costs', () => {
  let harness: RoomHarness

  beforeEach(async () => {
    harness = await startRoomHarness()
  })

  afterEach(async () => {
    await harness.stop()
  })

  /** Every seat taken, under a name as long as a table writes. */
  const fullTable = async (settings: RoomSettings) => {
    const { code, host } = await harness.openRoom(settings)
    const seats: Peer<PlayerServerMessage>[] = []

    for (let index = 0; index < MAX_PLAYERS_PER_ROOM; index++) {
      seats.push(
        await harness.seat({
          code,
          nickname: `Long seated name ${String(index).padStart(2, '0')}`
        })
      )
    }

    await waitFor(
      () => hostView(host)?.players.length === MAX_PLAYERS_PER_ROOM,
      'every seat on the console'
    )

    return { host, seats }
  }

  const openQuestion = async (settings: RoomSettings) => {
    const { host, seats } = await fullTable(settings)
    const framesBefore = seats.map(({ frames }) => frames.length)

    host.send({ type: 'host.startRound' })
    await waitFor(
      () => seats.every((seat) => playerView(seat)?.phase === 'playing'),
      'the question to open on every seat',
      5_000
    )

    const roundId = seats
      .map((seat) => playerView(seat)?.round?.id)
      .find((id) => id !== undefined)

    return { framesBefore, host, roundId: roundId ?? '', seats }
  }

  const answer = ({
    roundId,
    seat
  }: {
    roundId: string
    seat: Peer<PlayerServerMessage>
  }) => {
    seat.send({
      answer: { choiceIndex: 0, kind: 'choice' },
      roundId,
      type: 'player.answer'
    })
  }

  const untilEverySeatSeesTheReveal = (seats: Peer<PlayerServerMessage>[]) =>
    waitFor(
      () => seats.every((seat) => playerView(seat)?.phase === 'revealed'),
      'the reveal on every seat',
      10_000
    )

  const mostReceived = ({
    framesBefore,
    seats
  }: {
    framesBefore: number[]
    seats: Peer<PlayerServerMessage>[]
  }) =>
    Math.max(
      ...seats.map((seat, index) =>
        bytesOf(seat.frames.slice(framesBefore[index]))
      )
    )

  it.runIf(onAQuietMachine)(
    '[broadcast] reveals a burst of every seat answering at once within a window, at a few views a screen',
    async () => {
      const { framesBefore, roundId, seats } =
        await openQuestion(FULL_CHOICE_QUIZ)
      const burstAt = nowMs()

      for (const seat of seats) {
        answer({ roundId, seat })
      }

      await untilEverySeatSeesTheReveal(seats)

      const revealMs = nowMs() - burstAt
      const received = mostReceived({ framesBefore, seats })

      console.info('[broadcast] burst', {
        mostReceivedKb: Math.round(received / 1024),
        revealMs
      })
      expect(received).toBeLessThan(MOST_A_SCREEN_RECEIVES_A_QUESTION / 4)
    },
    30_000
  )

  it('[broadcast] keeps a table answering one seat after another under a quarter megabyte a screen', async () => {
    const { framesBefore, roundId, seats } =
      await openQuestion(FULL_CHOICE_QUIZ)

    for (const seat of seats) {
      answer({ roundId, seat })
      await sleep(40)
    }

    await untilEverySeatSeesTheReveal(seats)

    const received = mostReceived({ framesBefore, seats })

    console.info('[broadcast] spread', {
      mostReceivedKb: Math.round(received / 1024)
    })
    expect(received).toBeLessThan(MOST_A_SCREEN_RECEIVES_A_QUESTION)
  }, 30_000)

  it.runIf(onAQuietMachine)(
    '[broadcast] stamps every press of a full heat as it arrives',
    async () => {
      const { host, seats } = await fullTable(FULL_REFLEX)

      host.send({ type: 'host.startRound' })
      await waitFor(
        () => seats.every((seat) => playerView(seat)?.phase === 'playing'),
        'the heat to open on every seat',
        5_000
      )

      const flipsAt = reflexRound(hostView(host))?.flipsAt ?? 0

      await sleep(Math.max(0, flipsAt + FALSE_START_FLOOR_MS + 20 - nowMs()))

      const roundId = hostView(host)?.round?.id ?? ''
      const sentAt = new Map<string, number>()

      await Promise.all(
        seats.map(async (seat, index) => {
          await sleep(index * 6)
          sentAt.set(playerView(seat)?.youId ?? '', nowMs())
          seat.send({ roundId, type: 'player.buzz' })
        })
      )

      await waitFor(
        () => reflexRound(hostView(host))?.presses.length === seats.length,
        'every press on the console',
        5_000
      )

      const drifts = (reflexRound(hostView(host))?.presses ?? []).map(
        ({ atServerTime, playerId }) =>
          atServerTime - (sentAt.get(playerId) ?? 0)
      )
      const worstDriftMs = Math.max(...drifts)

      console.info('[broadcast] reflex', { worstDriftMs })
      // Same process: the drift also carries the harness parsing every view
      // it receives, so this bounds the server from above.
      expect(worstDriftMs).toBeLessThan(25)
    },
    30_000
  )
})
