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

import { LINKS_LAYOUTS } from '@melee/core/puzzles/links/deal'
import { shortestLinksWay } from '@melee/core/puzzles/links/solver'
import { ONE_STROKE_LAYOUTS } from '@melee/core/puzzles/one-stroke/deal'
import { shortestStrokeWay } from '@melee/core/puzzles/one-stroke/solver'
import { PIPES_SIZES } from '@melee/core/puzzles/pipes/deal'
import { shortestPipesWay } from '@melee/core/puzzles/pipes/solver'
import { shortestWay } from '@melee/core/puzzles/sliding-blocks/solver'
import { SLIDING_TILES_RANGES } from '@melee/core/puzzles/sliding-tiles/deal'
import { shortestSlidingTilesWay } from '@melee/core/puzzles/sliding-tiles/solver'
import { TILING_LAYOUTS } from '@melee/core/puzzles/tiling/deal'
import { shortestTilingWay } from '@melee/core/puzzles/tiling/solver'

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

const slidingOf = (
  view: { round: { content: RoundContent } | null } | null
): Extract<PuzzlesContent, { puzzle: 'slidingBlocks' }> | null => {
  const content = puzzlesOf(view)

  return content?.puzzle === 'slidingBlocks' ? content : null
}

const pipesOf = (
  view: { round: { content: RoundContent } | null } | null
): Extract<PuzzlesContent, { puzzle: 'pipes' }> | null => {
  const content = puzzlesOf(view)

  return content?.puzzle === 'pipes' ? content : null
}

let room: RoomHarness

beforeEach(async () => {
  room = await startRoomHarness()
})

afterEach(async () => {
  await room.stop()
})

const openPuzzles = async (
  nicknames: readonly string[],
  settings: RoomSettings = PUZZLES_GAME
) => {
  const { code, host } = await room.openRoom(settings)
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
      way: wayFrom(slidingOf(playerView(alice))?.you?.board)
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

const PIPES_GAME: RoomSettings = {
  ...PUZZLES_GAME,
  game: { ...DEFAULT_PUZZLES_SETTINGS, puzzles: ['pipes', 'slidingBlocks'] }
}

describe('pipes, the second puzzle', () => {
  it('[puzzles] deals pipes boards and clears one by its presses', async () => {
    const { host, roundId, seatAt } = await openPuzzles(['Alice'], PIPES_GAME)
    const alice = seatAt(0)
    const board = pipesOf(playerView(alice))?.you?.board ?? null
    const way = board === null ? null : shortestPipesWay(board)

    expect(board?.size).toBe(PIPES_SIZES.easy)
    expect(pipesOf(hostView(host))?.you).toBeNull()

    for (const move of way ?? []) {
      alice.send({ board: 0, move, roundId, type: 'puzzles.turn' })
    }

    await waitFor(
      () => pipesOf(playerView(alice))?.you?.cleared === 1,
      'the medium board'
    )

    expect(pipesOf(playerView(alice))?.you?.board?.size).toBe(
      PIPES_SIZES.medium
    )
  })

  it('[puzzles] refuses a slide on a pipes board, and a press past it', async () => {
    const { roundId, seatAt } = await openPuzzles(['Alice'], PIPES_GAME)
    const alice = seatAt(0)
    const dealt = pipesOf(playerView(alice))?.you?.board

    alice.send({
      board: 0,
      move: { block: 0, by: 1 },
      roundId,
      type: 'puzzles.slide'
    })
    alice.send({
      board: 0,
      move: { tile: PIPES_SIZES.easy * PIPES_SIZES.easy },
      roundId,
      type: 'puzzles.turn'
    })

    await waitFor(() => errorsIn(alice).length >= 2, 'the refusals')

    expect(errorsIn(alice).map(({ code }) => code)).toEqual([
      'illegal_move',
      'illegal_move'
    ])
    expect(pipesOf(playerView(alice))?.you?.board).toEqual(dealt)
  })

  it('[puzzles] takes the ticked puzzles in turn, round after round', async () => {
    const { host, roundId } = await openPuzzles(['Alice'], PIPES_GAME)

    expect(puzzlesOf(hostView(host))?.puzzle).toBe('pipes')

    host.send({ roundId, type: 'host.reveal' })
    await waitFor(() => hostView(host)?.phase === 'revealed', 'the reveal')
    expect(pipesOf(hostView(host))?.replay?.way.length).toBeGreaterThan(0)

    host.send({ type: 'host.nextRound' })
    await waitFor(
      () =>
        hostView(host)?.phase === 'playing' &&
        hostView(host)?.round?.id !== roundId,
      'the second round'
    )

    expect(puzzlesOf(hostView(host))?.puzzle).toBe('slidingBlocks')
  })
})

const tilingOf = (
  view: { round: { content: RoundContent } | null } | null
): Extract<PuzzlesContent, { puzzle: 'tiling' }> | null => {
  const content = puzzlesOf(view)

  return content?.puzzle === 'tiling' ? content : null
}

const TILING_GAME: RoomSettings = {
  ...PUZZLES_GAME,
  game: { ...DEFAULT_PUZZLES_SETTINGS, puzzles: ['tiling'] }
}

describe('tiling, the third puzzle', () => {
  it('[puzzles] deals tiling boards and clears one by laying its pieces', async () => {
    const { host, roundId, seatAt } = await openPuzzles(['Alice'], TILING_GAME)
    const alice = seatAt(0)
    const board = tilingOf(playerView(alice))?.you?.board ?? null
    const way = board === null ? null : shortestTilingWay(board)

    expect(board?.pieces).toHaveLength(TILING_LAYOUTS.easy.pieces)
    expect(tilingOf(hostView(host))?.you).toBeNull()

    for (const move of way ?? []) {
      alice.send({ board: 0, move, roundId, type: 'puzzles.place' })
    }

    await waitFor(
      () => tilingOf(playerView(alice))?.you?.cleared === 1,
      'the medium board'
    )

    expect(tilingOf(playerView(alice))?.you?.board?.pieces).toHaveLength(
      TILING_LAYOUTS.medium.pieces
    )
  })

  it('[puzzles] refuses a press on a tiling board, and a piece laid off the shape', async () => {
    const { roundId, seatAt } = await openPuzzles(['Alice'], TILING_GAME)
    const alice = seatAt(0)
    const dealt = tilingOf(playerView(alice))?.you?.board

    alice.send({ board: 0, move: { tile: 0 }, roundId, type: 'puzzles.turn' })
    alice.send({
      board: 0,
      move: { at: { column: 6, row: 6, turns: 0 }, piece: 0 },
      roundId,
      type: 'puzzles.place'
    })

    await waitFor(() => errorsIn(alice).length >= 2, 'the refusals')

    expect(errorsIn(alice).map(({ code }) => code)).toEqual([
      'illegal_move',
      'illegal_move'
    ])
    expect(tilingOf(playerView(alice))?.you?.board).toEqual(dealt)
  })

  it('[puzzles] pays a tiling board in hand by the pieces laid where they go', async () => {
    const { host, roundId, seatAt } = await openPuzzles(['Alice'], TILING_GAME)
    const alice = seatAt(0)
    const board = tilingOf(playerView(alice))?.you?.board ?? null
    const [first] = (board === null ? null : shortestTilingWay(board)) ?? []

    if (first !== undefined) {
      alice.send({ board: 0, move: first, roundId, type: 'puzzles.place' })
    }

    await sleep(50)
    host.send({ roundId, type: 'host.reveal' })
    await waitFor(() => hostView(host)?.phase === 'revealed', 'the reveal')

    const verdict = hostView(host)?.round?.awards[0]?.verdict

    expect(verdict).toEqual({
      cleared: 0,
      covered: 1 / TILING_LAYOUTS.easy.pieces,
      kind: 'boards'
    })
    expect(tilingOf(hostView(host))?.replay?.way.length).toBe(
      TILING_LAYOUTS.hard.pieces
    )
  })
})

const oneStrokeOf = (
  view: { round: { content: RoundContent } | null } | null
): Extract<PuzzlesContent, { puzzle: 'oneStroke' }> | null => {
  const content = puzzlesOf(view)

  return content?.puzzle === 'oneStroke' ? content : null
}

const ONE_STROKE_GAME: RoomSettings = {
  ...PUZZLES_GAME,
  game: { ...DEFAULT_PUZZLES_SETTINGS, puzzles: ['oneStroke'] }
}

describe('one stroke, the fourth puzzle', () => {
  it('[puzzles] deals one-stroke figures and clears one by drawing every line', async () => {
    const { host, roundId, seatAt } = await openPuzzles(
      ['Alice'],
      ONE_STROKE_GAME
    )
    const alice = seatAt(0)
    const board = oneStrokeOf(playerView(alice))?.you?.board ?? null
    const way = board === null ? null : shortestStrokeWay(board)

    expect(board?.lines).toHaveLength(ONE_STROKE_LAYOUTS.easy.lines)
    expect(board?.stroke).toEqual([])
    expect(oneStrokeOf(hostView(host))?.you).toBeNull()

    for (const move of way ?? []) {
      alice.send({ board: 0, move, roundId, type: 'puzzles.draw' })
    }

    await waitFor(
      () => oneStrokeOf(playerView(alice))?.you?.cleared === 1,
      'the medium board'
    )

    expect(oneStrokeOf(playerView(alice))?.you?.board?.lines).toHaveLength(
      ONE_STROKE_LAYOUTS.medium.lines
    )
  })

  it('[puzzles] refuses a slide on a one-stroke board, and a line the figure does not have', async () => {
    const { roundId, seatAt } = await openPuzzles(['Alice'], ONE_STROKE_GAME)
    const alice = seatAt(0)
    const dealt = oneStrokeOf(playerView(alice))?.you?.board

    alice.send({ board: 0, move: { tile: 0 }, roundId, type: 'puzzles.turn' })
    alice.send({ board: 0, move: { to: null }, roundId, type: 'puzzles.draw' })

    await waitFor(() => errorsIn(alice).length >= 2, 'the refusals')

    expect(errorsIn(alice).map(({ code }) => code)).toEqual([
      'illegal_move',
      'illegal_move'
    ])
    expect(oneStrokeOf(playerView(alice))?.you?.board).toEqual(dealt)
  })

  it('[puzzles] pays a one-stroke board in hand by the lines drawn on the way', async () => {
    const { host, roundId, seatAt } = await openPuzzles(
      ['Alice'],
      ONE_STROKE_GAME
    )
    const alice = seatAt(0)
    const board = oneStrokeOf(playerView(alice))?.you?.board ?? null
    const [pen, line] = (board === null ? null : shortestStrokeWay(board)) ?? []

    for (const move of [pen, line]) {
      if (move !== undefined) {
        alice.send({ board: 0, move, roundId, type: 'puzzles.draw' })
      }
    }

    await sleep(50)
    host.send({ roundId, type: 'host.reveal' })
    await waitFor(() => hostView(host)?.phase === 'revealed', 'the reveal')

    expect(hostView(host)?.round?.awards[0]?.verdict).toEqual({
      cleared: 0,
      covered: 2 / (ONE_STROKE_LAYOUTS.easy.lines + 1),
      kind: 'boards'
    })
    expect(oneStrokeOf(hostView(host))?.replay?.way.length).toBe(
      ONE_STROKE_LAYOUTS.hard.lines + 1
    )
  })
})

const linksOf = (
  view: { round: { content: RoundContent } | null } | null
): Extract<PuzzlesContent, { puzzle: 'links' }> | null => {
  const content = puzzlesOf(view)

  return content?.puzzle === 'links' ? content : null
}

const LINKS_GAME: RoomSettings = {
  ...PUZZLES_GAME,
  game: { ...DEFAULT_PUZZLES_SETTINGS, puzzles: ['links'] }
}

describe('links, the fifth puzzle', () => {
  it('[puzzles] deals links boards and clears one by joining every pair', async () => {
    const { host, roundId, seatAt } = await openPuzzles(['Alice'], LINKS_GAME)
    const alice = seatAt(0)
    const board = linksOf(playerView(alice))?.you?.board ?? null
    const way = board === null ? null : shortestLinksWay(board)

    expect(board?.ends).toHaveLength(LINKS_LAYOUTS.easy.pairs)
    expect(board?.paths.flat()).toEqual([])
    expect(linksOf(hostView(host))?.you).toBeNull()

    for (const move of way ?? []) {
      alice.send({ board: 0, move, roundId, type: 'puzzles.link' })
    }

    await waitFor(
      () => linksOf(playerView(alice))?.you?.cleared === 1,
      'the medium board'
    )

    expect(linksOf(playerView(alice))?.you?.board?.ends).toHaveLength(
      LINKS_LAYOUTS.medium.pairs
    )
  })

  it('[puzzles] refuses a line drawn on a links board, and a path from no dot', async () => {
    const { roundId, seatAt } = await openPuzzles(['Alice'], LINKS_GAME)
    const alice = seatAt(0)
    const dealt = linksOf(playerView(alice))?.you?.board
    const [first] = dealt?.ends[0] ?? [0]
    const stray = first === 12 ? 13 : 12

    alice.send({ board: 0, move: { to: null }, roundId, type: 'puzzles.draw' })
    alice.send({
      board: 0,
      move: { pair: 0, path: [stray, stray + 1] },
      roundId,
      type: 'puzzles.link'
    })

    await waitFor(() => errorsIn(alice).length >= 2, 'the refusals')

    expect(errorsIn(alice).map(({ code }) => code)).toEqual([
      'illegal_move',
      'illegal_move'
    ])
    expect(linksOf(playerView(alice))?.you?.board).toEqual(dealt)
  })

  it('[puzzles] pays a links board in hand by the pairs joined on the way', async () => {
    const { host, roundId, seatAt } = await openPuzzles(['Alice'], LINKS_GAME)
    const alice = seatAt(0)
    const board = linksOf(playerView(alice))?.you?.board ?? null
    const [move] = (board === null ? null : shortestLinksWay(board)) ?? []

    if (move !== undefined) {
      alice.send({ board: 0, move, roundId, type: 'puzzles.link' })
    }

    await sleep(50)
    host.send({ roundId, type: 'host.reveal' })
    await waitFor(() => hostView(host)?.phase === 'revealed', 'the reveal')

    expect(hostView(host)?.round?.awards[0]?.verdict).toEqual({
      cleared: 0,
      covered: 1 / LINKS_LAYOUTS.easy.pairs,
      kind: 'boards'
    })
    expect(linksOf(hostView(host))?.replay?.way.length).toBe(
      LINKS_LAYOUTS.hard.pairs
    )
  })
})

const tilesOf = (
  view: { round: { content: RoundContent } | null } | null
): Extract<PuzzlesContent, { puzzle: 'slidingTiles' }> | null => {
  const content = puzzlesOf(view)

  return content?.puzzle === 'slidingTiles' ? content : null
}

const TILES_GAME: RoomSettings = {
  ...PUZZLES_GAME,
  game: { ...DEFAULT_PUZZLES_SETTINGS, puzzles: ['slidingTiles'] }
}

describe('sliding tiles, the sixth puzzle', () => {
  it('[puzzles] deals a flag cut in nine and clears it by sliding every piece home', async () => {
    const { host, roundId, seatAt } = await openPuzzles(['Alice'], TILES_GAME)
    const alice = seatAt(0)
    const board = tilesOf(playerView(alice))?.you?.board ?? null
    const way = board === null ? null : shortestSlidingTilesWay(board)

    expect(way?.length).toBeGreaterThanOrEqual(SLIDING_TILES_RANGES.easy.least)
    expect(tilesOf(hostView(host))?.you).toBeNull()

    for (const move of way ?? []) {
      alice.send({ board: 0, move, roundId, type: 'puzzles.shift' })
    }

    await waitFor(
      () => tilesOf(playerView(alice))?.you?.cleared === 1,
      'the medium board'
    )

    expect(tilesOf(playerView(alice))?.you?.board?.flag).not.toBe(board?.flag)
  })

  it('[puzzles] refuses a piece away from the hole, and a slide sent as a press', async () => {
    const { roundId, seatAt } = await openPuzzles(['Alice'], TILES_GAME)
    const alice = seatAt(0)
    const dealt = tilesOf(playerView(alice))?.you?.board
    const hole = dealt?.tiles.indexOf(8) ?? 0
    const far = [0, 1, 2, 3, 4, 5, 6, 7, 8].find(
      (cell) =>
        cell !== hole &&
        Math.abs(Math.floor(cell / 3) - Math.floor(hole / 3)) +
          Math.abs((cell % 3) - (hole % 3)) >
          1
    )

    alice.send({ board: 0, move: { tile: 0 }, roundId, type: 'puzzles.turn' })
    alice.send({
      board: 0,
      move: { cell: far ?? 0 },
      roundId,
      type: 'puzzles.shift'
    })

    await waitFor(() => errorsIn(alice).length >= 2, 'the refusals')

    expect(errorsIn(alice).map(({ code }) => code)).toEqual([
      'illegal_move',
      'illegal_move'
    ])
    expect(tilesOf(playerView(alice))?.you?.board).toEqual(dealt)
  })

  it('[puzzles] pays a taquin in hand by the slides covered, and replays the last board', async () => {
    const { host, roundId, seatAt } = await openPuzzles(['Alice'], TILES_GAME)
    const alice = seatAt(0)
    const board = tilesOf(playerView(alice))?.you?.board ?? null
    const way = (board === null ? null : shortestSlidingTilesWay(board)) ?? []
    const [first, second] = way

    for (const move of [first, second]) {
      if (move !== undefined) {
        alice.send({ board: 0, move, roundId, type: 'puzzles.shift' })
      }
    }

    await sleep(50)
    host.send({ roundId, type: 'host.reveal' })
    await waitFor(() => hostView(host)?.phase === 'revealed', 'the reveal')

    expect(hostView(host)?.round?.awards[0]?.verdict).toEqual({
      cleared: 0,
      covered: 2 / way.length,
      kind: 'boards'
    })
    expect(tilesOf(hostView(host))?.replay?.way.length).toBeGreaterThanOrEqual(
      SLIDING_TILES_RANGES.hard.least
    )
  })
})
