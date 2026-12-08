import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'

import { DEFAULT_TRAILS_SETTINGS } from '@melee/protocol/game'
import {
  DEFAULT_MODE_SETTINGS,
  DEFAULT_ROOM_SETTINGS,
  type RoomSettings
} from '@melee/protocol/room'
import type { PlayerServerMessage } from '@melee/protocol/server-message'

import { playTrails, trailsLastedOf } from '@melee/core/trails/trails-play'

import { nowMs } from '@/infrastructure/clock'

import { startRoomHarness } from './node-room-harness'
import {
  errorsIn,
  hostView,
  type Peer,
  playerView,
  type RoomHarness,
  trailsRound,
  waitFor
} from './room-harness'

vi.mock('@/infrastructure/music/deezer-client', async () => {
  const { deezerClientStub } = await import('./room-harness')

  return deezerClientStub()
})

vi.mock('@/env', async (importOriginal) => {
  const { env } = await importOriginal<typeof import('@/env')>()

  return { env: { ...env, TRIAL_GAMES: true } }
})

/**
 * Two hundred milliseconds a step is a dozen seconds a board across a suite,
 * so a step is sixty here: what is checked is where a turn is filed and where
 * the board ends, not how fast it runs.
 */
const STEP_MS = 60

vi.mock('@melee/core/trails/trails-board', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@melee/core/trails/trails-board')>()),
  TRAILS_LEAD_IN_MS: 0,
  TRAILS_STEP_MS: 60
}))

/** On trial, so a settings frame reaches it on a deployment whose switch is on. */
const TRAILS_GAME: RoomSettings = {
  ...DEFAULT_ROOM_SETTINGS,
  countdownMs: 20,
  game: DEFAULT_TRAILS_SETTINGS,
  mode: DEFAULT_MODE_SETTINGS.steer,
  roundCount: null
}

let room: RoomHarness

beforeEach(async () => {
  room = await startRoomHarness()
})

afterEach(async () => {
  await room.stop()
})

const openTrails = async (nicknames: readonly string[]) => {
  const { code, host } = await room.openRoom(TRAILS_GAME)
  const seats: Peer<PlayerServerMessage>[] = []

  for (const nickname of nicknames) {
    seats.push(await room.seat({ code, nickname }))
  }

  host.send({ type: 'host.startRound' })
  await waitFor(() => hostView(host)?.phase === 'playing', 'the board')

  const round = hostView(host)?.round

  if (round == null) {
    throw new Error('The round vanished as it opened')
  }

  return { host, round, seats }
}

describe('a board of lines', () => {
  it('[trails] files a turn on the move after the next one and sends every screen the same board', async () => {
    const { host, round, seats } = await openTrails(['Alice', 'Bob'])
    const [alice, bob] = seats

    if (alice === undefined || bob === undefined) {
      throw new Error('Two seats were opened')
    }

    const opened = trailsRound(playerView(alice))

    expect(opened?.starts).toHaveLength(2)
    expect(opened?.stepMs).toBe(STEP_MS)
    expect(opened?.stoppedAt).toBeNull()
    expect(hostView(host)?.currentContent).toEqual({ kind: 'trails' })

    alice.send({ roundId: round.id, side: 1, type: 'trails.turn' })
    await waitFor(
      () => (trailsRound(playerView(bob))?.turns.length ?? 0) > 0,
      'the turn on the other seat'
    )

    const [turn] = trailsRound(playerView(bob))?.turns ?? []
    const filedAtOrAfter =
      Math.floor(
        (nowMs() - (trailsRound(playerView(bob))?.opensAt ?? 0)) / STEP_MS
      ) + 1

    expect(turn).toMatchObject({ playerId: playerView(alice)?.youId, side: 1 })
    expect(turn?.step).toBeGreaterThanOrEqual(2)
    expect(turn?.step).toBeLessThanOrEqual(filedAtOrAfter + 1)
    expect(trailsRound(playerView(alice))?.turns).toEqual(
      trailsRound(playerView(bob))?.turns
    )
  })

  it('[trails] ends on the move one line is left and pays each line its moves over the longest', async () => {
    const { host, seats } = await openTrails(['Alice', 'Bob'])
    const [alice] = seats

    if (alice === undefined) {
      throw new Error('A seat was opened')
    }

    await waitFor(
      () => hostView(host)?.phase === 'revealed',
      'the reveal',
      10_000
    )

    const board = trailsRound(playerView(alice))

    if (board === null || board.stoppedAt === null) {
      throw new Error('The board did not stop')
    }

    const play = playTrails({ ...board, toStep: board.maxSteps })
    const lasted = trailsLastedOf({
      endStep: board.stoppedAt,
      lines: play.lines
    })
    const best = Math.max(...lasted.values())

    expect(board.stoppedAt).toBe(play.endStep)
    expect(hostView(host)?.round?.awards).toHaveLength(2)

    for (const award of hostView(host)?.round?.awards ?? []) {
      expect(award.verdict).toEqual({
        bestHits: best,
        hits: lasted.get(award.playerId),
        kind: 'count'
      })
    }
  })

  it('[trails] puts nine seats on the board in two waves and refuses a turn from the wave watching', async () => {
    const nicknames = Array.from({ length: 9 }, (_, index) => `Seat ${index}`)
    const { round, seats } = await openTrails(nicknames)
    const [first] = seats

    if (first === undefined) {
      throw new Error('Nine seats were opened')
    }

    const board = trailsRound(playerView(first))
    const onBoard = new Set(board?.starts.map(({ playerId }) => playerId))
    const watching = seats.find(
      (seat) => !onBoard.has(playerView(seat)?.youId ?? '')
    )

    expect(board?.wave).toEqual({ count: 2, index: 0 })
    expect(onBoard.size).toBe(5)

    watching?.send({ roundId: round.id, side: -1, type: 'trails.turn' })

    await waitFor(
      () =>
        watching !== undefined &&
        errorsIn(watching).some(({ code }) => code === 'not_your_turn'),
      'the refusal'
    )
  })
})
