import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { DEFAULT_PUZZLES_SETTINGS } from '@melee/protocol/game'
import {
  DEFAULT_MODE_SETTINGS,
  DEFAULT_ROOM_SETTINGS,
  type RoomSettings,
  type RoundContent
} from '@melee/protocol/room'
import { POINT } from '@melee/protocol/scoring'
import type { PlayerServerMessage } from '@melee/protocol/server-message'
import type {
  SlidingBlock,
  SlidingBoard,
  SlidingMove
} from '@melee/protocol/sliding-blocks'

import { shortestWay } from '@melee/core/puzzles/sliding-blocks/solver'

import { startRoomHarness } from './node-room-harness'
import {
  errorsIn,
  hostView,
  type Peer,
  playerView,
  type RoomHarness,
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
 * Three small boards pinned rather than dealt, one, two and three moves from
 * the door: a real deal takes up to a second, and what is checked here is the
 * slide, the clear and the pay, not the deal.
 */
const PINNED = vi.hoisted(
  (): Record<'easy' | 'medium' | 'hard', SlidingBlock[]> => ({
    easy: [{ axis: 'row', column: 0, length: 2, row: 2 }],
    hard: [
      { axis: 'row', column: 0, length: 2, row: 2 },
      { axis: 'column', column: 3, length: 3, row: 1 },
      { axis: 'column', column: 5, length: 2, row: 2 }
    ],
    medium: [
      { axis: 'row', column: 0, length: 2, row: 2 },
      { axis: 'column', column: 4, length: 2, row: 2 }
    ]
  })
)

vi.mock('@melee/core/puzzles/sliding-blocks/deal', async (importOriginal) => {
  const original =
    await importOriginal<
      typeof import('@melee/core/puzzles/sliding-blocks/deal')
    >()
  const { shortestWay: wayOf } = await import(
    '@melee/core/puzzles/sliding-blocks/solver'
  )

  return {
    ...original,
    dealSlidingBoard: ({
      difficulty
    }: {
      difficulty: 'easy' | 'medium' | 'hard'
    }) => {
      const board = { blocks: PINNED[difficulty] }

      return { board, shortest: wayOf(board)?.length ?? 0 }
    }
  }
})

const PUZZLES_GAME: RoomSettings = {
  ...DEFAULT_ROOM_SETTINGS,
  countdownMs: 20,
  game: DEFAULT_PUZZLES_SETTINGS,
  mode: DEFAULT_MODE_SETTINGS.solve,
  roundCount: null
}

type PuzzlesContent = Extract<RoundContent, { kind: 'puzzles' }>

const puzzlesOf = (
  view: { round: { content: RoundContent } | null } | null
): PuzzlesContent | null => {
  const content = view?.round?.content

  return content?.kind === 'puzzles' ? content : null
}

let room: RoomHarness

beforeEach(async () => {
  room = await startRoomHarness()
})

afterEach(async () => {
  await room.stop()
})

const openPuzzles = async (nicknames: readonly string[]) => {
  const { code, host } = await room.openRoom(PUZZLES_GAME)
  const seats: Peer<PlayerServerMessage>[] = []

  for (const nickname of nicknames) {
    seats.push(await room.seat({ code, nickname }))
  }

  host.send({ type: 'host.startRound' })
  await waitFor(() => hostView(host)?.phase === 'playing', 'the boards')

  const roundId = hostView(host)?.round?.id ?? ''
  const seatAt = (index: number) => {
    const seat = seats[index]

    if (seat === undefined) {
      throw new Error(`No seat ${index} was opened`)
    }

    return seat
  }

  return { host, roundId, seatAt }
}

/** Sends every move of `way` on board `board`, in order, as a seat's screen would. */
const slideAll = ({
  board,
  roundId,
  seat,
  way
}: {
  board: number
  roundId: string
  seat: Peer<PlayerServerMessage>
  way: readonly SlidingMove[]
}) => {
  for (const move of way) {
    seat.send({ board, move, roundId, type: 'puzzles.slide' })
  }
}

const wayFrom = (board: SlidingBoard | null | undefined): SlidingMove[] => {
  const way = board == null ? null : shortestWay(board)

  if (way === null) {
    throw new Error('The board has no way to the door')
  }

  return way
}

describe('three boards every seat solves on its own screen', () => {
  it('[puzzles] sends each seat its own board and the console and the wall none', async () => {
    const { host, seatAt } = await openPuzzles(['Alice', 'Bob'])

    expect(puzzlesOf(playerView(seatAt(0)))?.you).toEqual({
      board: { blocks: PINNED.easy },
      cleared: 0
    })
    expect(puzzlesOf(playerView(seatAt(1)))?.you?.board).toEqual({
      blocks: PINNED.easy
    })

    const console = puzzlesOf(hostView(host))

    expect(console).toMatchObject({ duelBoards: null, replay: null, you: null })
    expect(console?.seats.map(({ cleared }) => cleared)).toEqual([0, 0])
    expect(puzzlesOf(playerView(seatAt(0)))?.replay).toBeNull()
  })

  it('[puzzles] moves a seat that clears a board to the next, which every screen counts', async () => {
    const { host, roundId, seatAt } = await openPuzzles(['Alice', 'Bob'])
    const alice = seatAt(0)

    slideAll({
      board: 0,
      roundId,
      seat: alice,
      way: wayFrom(puzzlesOf(playerView(alice))?.you?.board)
    })

    await waitFor(
      () => puzzlesOf(playerView(alice))?.you?.cleared === 1,
      'the next board'
    )

    expect(puzzlesOf(playerView(alice))?.you?.board).toEqual({
      blocks: PINNED.medium
    })
    expect(
      puzzlesOf(hostView(host))?.seats.find(
        ({ playerId }) => playerId === playerView(alice)?.youId
      )?.cleared
    ).toBe(1)
    expect(hostView(host)?.phase).toBe('playing')
  })

  it('[puzzles] refuses a slide the board does not allow and keeps the board', async () => {
    const { roundId, seatAt } = await openPuzzles(['Alice'])
    const alice = seatAt(0)

    // The marked block sits against the left edge: it cannot go further left.
    alice.send({
      board: 0,
      move: { block: 0, by: -1 },
      roundId,
      type: 'puzzles.slide'
    })
    // Nor can a seat slide a board it is not on.
    alice.send({
      board: 1,
      move: { block: 0, by: 4 },
      roundId,
      type: 'puzzles.slide'
    })

    await waitFor(() => errorsIn(alice).length >= 2, 'the refusals')

    expect(errorsIn(alice).map(({ code }) => code)).toEqual([
      'illegal_move',
      'illegal_move'
    ])
    expect(puzzlesOf(playerView(alice))?.you).toEqual({
      board: { blocks: PINNED.easy },
      cleared: 0
    })
  })

  it('[puzzles] ends the round once every seat clears all three, paid the round and the clock', async () => {
    const { host, roundId, seatAt } = await openPuzzles(['Alice'])
    const alice = seatAt(0)

    for (const [board, blocks] of [
      PINNED.easy,
      PINNED.medium,
      PINNED.hard
    ].entries()) {
      slideAll({
        board,
        roundId,
        seat: alice,
        way: wayFrom({ blocks })
      })
    }

    await waitFor(() => hostView(host)?.phase === 'revealed', 'the reveal')

    const award = hostView(host)?.round?.awards[0]

    expect(award).toMatchObject({
      isPerfect: true,
      verdict: { cleared: 3, covered: 0, kind: 'boards' }
    })
    expect(award?.speedBonus).toBeGreaterThan(9 * POINT)
    expect(award?.points).toBe(90 * POINT + (award?.speedBonus ?? 0))
    expect(puzzlesOf(hostView(host))?.replay).toEqual({
      board: { blocks: PINNED.hard },
      way: wayFrom({ blocks: PINNED.hard })
    })
  })

  it('[puzzles] pays the board in hand at the bell by the way covered, and no clock', async () => {
    const { host, roundId, seatAt } = await openPuzzles(['Alice', 'Bob'])
    const alice = seatAt(0)
    const mediumWay = wayFrom({ blocks: PINNED.medium })

    slideAll({
      board: 0,
      roundId,
      seat: alice,
      way: wayFrom({ blocks: PINNED.easy })
    })
    await waitFor(
      () => puzzlesOf(playerView(alice))?.you?.cleared === 1,
      'the medium board'
    )
    slideAll({ board: 1, roundId, seat: alice, way: mediumWay.slice(0, 1) })
    // A slide is stored and never broadcast, so nothing on a screen says it
    // landed: the reveal is sent once it has had the time to.
    await sleep(100)
    host.send({ roundId, type: 'host.reveal' })

    await waitFor(() => hostView(host)?.phase === 'revealed', 'the reveal')

    const awardOf = (index: number) =>
      hostView(host)?.round?.awards.find(
        ({ playerId }) => playerId === playerView(seatAt(index))?.youId
      )

    // A fifth for the easy board, and half the medium's three tenths, less
    // the clock's tenth an imperfect round never races for.
    expect(awardOf(0)).toMatchObject({
      isPerfect: false,
      points: 31.5 * POINT,
      speedBonus: 0,
      verdict: { cleared: 1, covered: 0.5, kind: 'boards' }
    })
    expect(awardOf(1)).toMatchObject({
      points: 0,
      verdict: { cleared: 0, covered: 0, kind: 'boards' }
    })
  })
})
