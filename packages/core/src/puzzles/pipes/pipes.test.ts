import { describe, expect, it } from 'vite-plus/test'

import {
  PIPES_EAST,
  PIPES_NORTH,
  PIPES_SOUTH,
  PIPES_WEST,
  type PipesBoard,
  pipesBoardSchema
} from '@melee/protocol/pipes'

import { seededUnits } from '../../helpers/random'
import { PIPES_RULES } from '../rules'
import {
  isPipesSolved,
  joinedTiles,
  pressesBetween,
  turned,
  turnedTile
} from './board'
import { dealPipesBoard, PIPES_SIZES } from './deal'
import { pipesSolutionsOf, pressesTo, shortestPipesWay } from './solver'

const N = PIPES_NORTH
const E = PIPES_EAST
const S = PIPES_SOUTH
const W = PIPES_WEST

/**
 * Three by three, the source a cross in the middle: a tee above it feeding
 * the two top corners, a corner on each side of the left and the bottom
 * feeding the two others, an end on the right. Solved as written, and only
 * so.
 */
const SOLVED: PipesBoard = {
  size: 3,
  source: 4,
  tiles: [E, W | S | E, W, E | S, N | E | S | W, W, N, N | E, W]
}

/** The same with its top-left end turned to face up, and the right end turned away: four presses. */
const TWO_PRESSES_AWAY: PipesBoard = {
  ...SOLVED,
  tiles: SOLVED.tiles.map((tile, cell) =>
    cell === 0 ? N : cell === 5 ? N : tile
  )
}

describe('a pipes board', () => {
  it('[pipes] turns a tile a quarter clockwise, top to right and left to top', () => {
    expect(turnedTile(N)).toBe(E)
    expect(turnedTile(W)).toBe(N)
    expect(turnedTile(N | E)).toBe(E | S)
    expect(turnedTile(N | S)).toBe(E | W)
    expect(turnedTile(N | E | S | W)).toBe(N | E | S | W)
  })

  it('[pipes] counts the fewest presses between two turns of one shape, and none between two shapes', () => {
    expect(pressesBetween({ from: N, to: W })).toBe(3)
    expect(pressesBetween({ from: N | S, to: E | W })).toBe(1)
    expect(pressesBetween({ from: N | S, to: N | S })).toBe(0)
    expect(pressesBetween({ from: N, to: N | S })).toBeNull()
  })

  it('[pipes] is solved with every opening met and every tile joined to the source', () => {
    expect(isPipesSolved(SOLVED)).toBe(true)
    expect(isPipesSolved(TWO_PRESSES_AWAY)).toBe(false)
  })

  it('[pipes] lights the tiles the water reaches from the source, and no other', () => {
    expect(joinedTiles(SOLVED).size).toBe(9)
    expect([...joinedTiles(TWO_PRESSES_AWAY)].toSorted()).toEqual([
      1, 2, 3, 4, 6, 7, 8
    ])
  })

  it('[pipes] allows a press on every tile, and none past the board', () => {
    expect(turned({ board: SOLVED, move: { tile: 8 } })?.tiles[8]).toBe(N)
    expect(turned({ board: SOLVED, move: { tile: 9 } })).toBeNull()
  })
})

describe('the pipes solver', () => {
  it('[pipes] finds the one solution and the presses to it', () => {
    expect(pipesSolutionsOf({ board: TWO_PRESSES_AWAY, most: 2 })).toEqual([
      SOLVED.tiles
    ])
    expect(pressesTo({ board: TWO_PRESSES_AWAY, solution: SOLVED.tiles })).toBe(
      4
    )
  })

  it('[pipes] replays a way that solves the board, as short as the presses counted', () => {
    const way = shortestPipesWay(TWO_PRESSES_AWAY) ?? []
    const end = way.reduce<PipesBoard | null>(
      (board, move) => (board === null ? null : turned({ board, move })),
      TWO_PRESSES_AWAY
    )

    expect(way).toHaveLength(4)
    expect(end !== null && isPipesSolved(end)).toBe(true)
  })

  it('[pipes] measures a board against the one dealt, by presses', () => {
    const distanceOf = PIPES_RULES.distanceFrom(TWO_PRESSES_AWAY)

    expect(distanceOf(TWO_PRESSES_AWAY)).toBe(4)
    expect(distanceOf(SOLVED)).toBe(0)
  })
})

describe('a pipes deal', () => {
  it.each(['easy', 'medium', 'hard'] as const)(
    '[pipes] deals a %s board of its size, unsolved, with one solution',
    (difficulty) => {
      const units = seededUnits(difficulty.length * 7919)

      for (let deal = 0; deal < 20; deal++) {
        const dealt = dealPipesBoard({ difficulty, units })

        expect(dealt).not.toBeNull()

        if (dealt === null) {
          return
        }

        const size = PIPES_SIZES[difficulty]
        const solutions = pipesSolutionsOf({ board: dealt.board, most: 2 })

        expect(pipesBoardSchema.safeParse(dealt.board).success).toBe(true)
        expect(dealt.board.size).toBe(size)
        expect(isPipesSolved(dealt.board)).toBe(false)
        expect(solutions).toHaveLength(1)
        expect(dealt.shortest).toBeGreaterThanOrEqual(
          Math.ceil(size * size * 0.9)
        )
        expect(
          pressesTo({ board: dealt.board, solution: solutions[0] ?? [] })
        ).toBe(dealt.shortest)
      }
    }
  )
})
