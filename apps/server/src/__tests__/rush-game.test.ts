import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'

import { DEFAULT_RUSH_SETTINGS } from '@melee/protocol/game'
import {
  DEFAULT_MODE_SETTINGS,
  DEFAULT_ROOM_SETTINGS,
  type RoomSettings
} from '@melee/protocol/room'
import { POINT } from '@melee/protocol/scoring'
import type { PlayerServerMessage } from '@melee/protocol/server-message'

import { burstsAfterMs, potAt } from '@melee/core/rush/pot'
import { countedPoints } from '@melee/core/scoring/counted-points'

import { nowMs } from '@/infrastructure/clock'

import { startRoomHarness } from './node-room-harness'
import {
  errorsIn,
  hostView,
  type Peer,
  playerView,
  type RoomHarness,
  rushRound,
  sleep,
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
 * Twenty-five seconds of climb is minutes across a suite, so the pot climbs
 * in one second here, and the burst is pinned rather than drawn: what is
 * checked is the take, the burst and the last seat in, not the draw.
 */
const CLIMB_MS = 1_000
const pinned = vi.hoisted(() => ({ burst: 64_000 }))

vi.mock('@melee/core/rush/pot', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@melee/core/rush/pot')>()),
  drawBurst: () => pinned.burst,
  RUSH_CLIMB_MS: 1_000
}))

/** On trial, so a settings frame reaches it on a deployment whose switch is on. */
const RUSH_GAME: RoomSettings = {
  ...DEFAULT_ROOM_SETTINGS,
  countdownMs: 20,
  game: DEFAULT_RUSH_SETTINGS,
  mode: DEFAULT_MODE_SETTINGS.buzzer,
  roundCount: null
}

let room: RoomHarness

beforeEach(async () => {
  pinned.burst = 64 * POINT
  room = await startRoomHarness()
})

afterEach(async () => {
  await room.stop()
})

const openRush = async (nicknames: readonly string[]) => {
  const { code, host } = await room.openRoom(RUSH_GAME)
  const seats: Peer<PlayerServerMessage>[] = []

  for (const nickname of nicknames) {
    seats.push(await room.seat({ code, nickname }))
  }

  host.send({ type: 'host.startRound' })
  await waitFor(() => hostView(host)?.phase === 'playing', 'the climb')

  const round = hostView(host)?.round

  if (round == null || round.startsAt === null) {
    throw new Error('The round vanished as it opened')
  }

  const seatAt = (index: number) => {
    const seat = seats[index]

    if (seat === undefined) {
      throw new Error(`No seat ${index} was opened`)
    }

    return seat
  }

  return {
    host,
    idOf: (index: number) => playerView(seatAt(index))?.youId ?? '',
    round,
    seatAt,
    startsAt: round.startsAt
  }
}

const untilClimbed = (startsAt: number, climbedMs: number) =>
  sleep(Math.max(0, startsAt + climbedMs - nowMs()))

describe('a pot nobody judges', () => {
  it('[rush] sends every seat the curve and never the burst before the reveal', async () => {
    const { host, round, seatAt, startsAt } = await openRush(['Alice', 'Bob'])
    const alice = seatAt(0)

    expect(rushRound(playerView(alice))).toMatchObject({
      burst: null,
      climbMs: CLIMB_MS,
      climbsFrom: startsAt,
      lastInId: null
    })
    expect(hostView(host)?.currentContent).toEqual({ kind: 'rush' })
    expect(hostView(host)?.round?.durationMs).toBeNull()

    alice.send({ roundId: round.id, type: 'player.buzz' })
    await waitFor(() => hostView(host)?.phase === 'revealed', 'the reveal')

    const framesBeforeReveal = alice.frames.filter(
      ({ message }) =>
        message.type === 'room.updated' && message.view.phase !== 'revealed'
    )

    expect(framesBeforeReveal.length).toBeGreaterThan(0)
    expect(
      framesBeforeReveal.every(
        ({ raw }) =>
          !raw.includes(String(pinned.burst)) && !raw.includes('"burst":6')
      )
    ).toBe(true)
    expect(rushRound(playerView(alice))?.burst).toBe(pinned.burst)
  })

  it('[rush] pays a take what the pot held at its stamp, the later one more', async () => {
    const { host, idOf, round, seatAt, startsAt } = await openRush([
      'Alice',
      'Bob',
      'Carol'
    ])
    const alice = seatAt(0)
    const bob = seatAt(1)

    await untilClimbed(startsAt, 300)
    alice.send({ roundId: round.id, type: 'player.buzz' })
    await waitFor(
      () => (rushRound(hostView(host))?.takes.length ?? 0) === 1,
      "Alice's take"
    )
    await untilClimbed(startsAt, 600)
    bob.send({ roundId: round.id, type: 'player.buzz' })
    await waitFor(() => hostView(host)?.phase === 'revealed', 'the reveal')

    const takes = rushRound(hostView(host))?.takes ?? []
    const [first, second] = takes

    expect(takes.map((take) => take.playerId)).toEqual([idOf(0), idOf(1)])
    expect(second?.points).toBeGreaterThan(first?.points ?? 0)

    for (const take of takes) {
      expect(take.points).toBe(
        potAt({ climbedMs: take.atServerTime - startsAt, climbMs: CLIMB_MS })
      )
      expect(
        hostView(host)?.players.find((player) => player.id === take.playerId)
          ?.score
      ).toBe(countedPoints(take.points))
    }
  })

  it('[rush] ends on the last seat in, who gets nothing, without waiting for the burst', async () => {
    const { host, idOf, round, seatAt, startsAt } = await openRush([
      'Alice',
      'Bob',
      'Carol'
    ])
    const alice = seatAt(0)
    const bob = seatAt(1)

    await untilClimbed(startsAt, 100)
    alice.send({ roundId: round.id, type: 'player.buzz' })
    bob.send({ roundId: round.id, type: 'player.buzz' })
    await waitFor(
      () => hostView(host)?.phase === 'revealed',
      'the round to end on the takes',
      400
    )

    expect(rushRound(hostView(host))?.lastInId).toBe(idOf(2))
    expect(
      hostView(host)?.round?.awards.some((award) => award.playerId === idOf(2))
    ).toBe(false)
  })

  it('[rush] lets the second of two seats press after the first takes', async () => {
    const { host, idOf, round, seatAt, startsAt } = await openRush([
      'Alice',
      'Bob'
    ])

    await untilClimbed(startsAt, 200)
    seatAt(1).send({ roundId: round.id, type: 'player.buzz' })
    await waitFor(
      () => rushRound(hostView(host))?.takes.length === 1,
      'the first take',
      300
    )

    expect(hostView(host)?.phase).toBe('playing')

    seatAt(0).send({ roundId: round.id, type: 'player.buzz' })
    await waitFor(() => hostView(host)?.phase === 'revealed', 'the reveal', 300)

    expect(rushRound(hostView(host))?.lastInId).toBeNull()
    expect(
      rushRound(hostView(host))?.takes.map((take) => take.playerId)
    ).toEqual([idOf(1), idOf(0)])
  })

  it('[rush] bursts on its own, paying nobody still in', async () => {
    const { host, seatAt, startsAt } = await openRush(['Alice', 'Bob'])
    const burstMs = burstsAfterMs({ burst: pinned.burst, climbMs: CLIMB_MS })

    await untilClimbed(startsAt, burstMs - 150)

    expect(hostView(host)?.phase).toBe('playing')

    await waitFor(
      () => hostView(host)?.phase === 'revealed',
      'the burst',
      1_000
    )

    expect(rushRound(playerView(seatAt(0)))).toMatchObject({
      burst: pinned.burst,
      lastInId: null,
      takes: []
    })
    expect(hostView(host)?.round?.awards).toEqual([])
  })
})

describe('a take refused', () => {
  it('[rush] refuses a take before the pot moves, and keeps it for the climb', async () => {
    const { code, host } = await room.openRoom({
      ...RUSH_GAME,
      countdownMs: 400
    })
    const alice = await room.seat({ code, nickname: 'Alice' })

    await room.seat({ code, nickname: 'Bob' })
    host.send({ type: 'host.startRound' })
    await waitFor(() => hostView(host)?.phase === 'countdown', 'the countdown')

    const roundId = hostView(host)?.round?.id ?? ''

    alice.send({ roundId, type: 'player.buzz' })
    await waitFor(() => errorsIn(alice).length > 0, 'the refusal')

    expect(errorsIn(alice)[0]?.code).toBe('pot_not_climbing')

    await waitFor(() => hostView(host)?.phase === 'playing', 'the climb')
    alice.send({ roundId, type: 'player.buzz' })
    await waitFor(() => hostView(host)?.phase === 'revealed', 'the reveal')

    expect(rushRound(hostView(host))?.takes).toHaveLength(1)
  })

  it('[rush] refuses a second take from the same seat', async () => {
    const { host, round, seatAt } = await openRush(['Alice', 'Bob', 'Carol'])
    const alice = seatAt(0)

    alice.send({ roundId: round.id, type: 'player.buzz' })
    await waitFor(
      () => (rushRound(hostView(host))?.takes.length ?? 0) === 1,
      "Alice's take"
    )
    alice.send({ roundId: round.id, type: 'player.buzz' })
    await waitFor(() => errorsIn(alice).length > 0, 'the refusal')

    expect(errorsIn(alice)[0]?.code).toBe('already_buzzed')
  })

  it('[rush] lets a seated host take like every seat, judging nothing', async () => {
    const { code, host } = await room.openRoom(RUSH_GAME, 'Hosta')

    await room.seat({ code, nickname: 'Alice' })
    host.send({ type: 'host.startRound' })
    await waitFor(() => hostView(host)?.phase === 'playing', 'the climb')
    host.send({
      roundId: hostView(host)?.round?.id ?? '',
      type: 'player.buzz'
    })
    await waitFor(() => hostView(host)?.phase === 'revealed', 'the reveal')

    expect(rushRound(hostView(host))?.takes[0]?.playerId).toBe(
      hostView(host)?.youId
    )
  })
})
