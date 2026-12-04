import { describe, expect, it } from 'vitest'

import {
  SLIDING_BLOCKS_SIZE,
  type SlidingBoard,
  slidingBoardSchema
} from '@melee/protocol/sliding-blocks'

import { seededUnits } from '../../helpers/random'
import { frameOf, isSolved, movesOf, positionsOf, slid } from './board'
import {
  dealSlidingBoard,
  SLIDING_BLOCKS_MOVES,
  type SlidingDifficulty,
  wayCovered
} from './deal'
import { reachOf, shortestWay } from './solver'

/**
 * The marked block at the left of the door's row, a column standing across
 * that row at the fourth column, and a bar lying under it that keeps the
 * column from going down far enough. Two moves: the column up, the marked
 * block to the door.
 */
const TWO_MOVES: SlidingBoard = {
  blocks: [
    { axis: 'row', column: 0, length: 2, row: 2 },
    { axis: 'column', column: 3, length: 2, row: 1 },
    { axis: 'row', column: 2, length: 3, row: 4 }
  ]
}

const cellsOf = (board: SlidingBoard): number[] =>
  board.blocks.flatMap((block) =>
    Array.from({ length: block.length }, (_, step) =>
      block.axis === 'row'
        ? block.row * SLIDING_BLOCKS_SIZE + block.column + step
        : (block.row + step) * SLIDING_BLOCKS_SIZE + block.column
    )
  )

describe('a sliding board', () => {
  it('[sliding-blocks] slides a block along its length only, any distance being one move', () => {
    const moves = movesOf({
      frame: frameOf(TWO_MOVES),
      positions: positionsOf(TWO_MOVES)
    })

    expect(moves).toEqual(
      expect.arrayContaining([
        { block: 0, by: 1 },
        { block: 1, by: -1 },
        { block: 1, by: 1 },
        { block: 2, by: -2 },
        { block: 2, by: 1 }
      ])
    )
    expect(moves).toHaveLength(6)
  })

  it('[sliding-blocks] refuses a slide through another block or past the edge', () => {
    expect(slid({ board: TWO_MOVES, move: { block: 0, by: 2 } })).toBeNull()
    expect(slid({ board: TWO_MOVES, move: { block: 1, by: 2 } })).toBeNull()
    expect(slid({ board: TWO_MOVES, move: { block: 2, by: 2 } })).toBeNull()
    expect(slid({ board: TWO_MOVES, move: { block: 9, by: 1 } })).toBeNull()
  })

  it('[sliding-blocks] is solved once the marked block touches the door', () => {
    const opened = slid({ board: TWO_MOVES, move: { block: 1, by: -1 } })
    const solved = opened && slid({ board: opened, move: { block: 0, by: 4 } })

    expect(isSolved(TWO_MOVES)).toBe(false)
    expect(solved && isSolved(solved)).toBe(true)
  })
})

describe('the solver', () => {
  it('[sliding-blocks] measures every board of the reach by its fewest moves to the door', () => {
    const reach = reachOf(TWO_MOVES)
    const opened = slid({ board: TWO_MOVES, move: { block: 1, by: -1 } })
    const astray = slid({ board: TWO_MOVES, move: { block: 2, by: -2 } })

    expect(reach?.distanceOf(TWO_MOVES)).toBe(2)
    expect(opened && reach?.distanceOf(opened)).toBe(1)
    expect(astray && reach?.distanceOf(astray)).toBe(2)
  })

  it('[sliding-blocks] finds a shortest way that reaches the door when replayed', () => {
    const way = shortestWay(TWO_MOVES) ?? []
    const end = way.reduce<SlidingBoard | null>(
      (board, move) => board && slid({ board, move }),
      TWO_MOVES
    )

    expect(way).toHaveLength(2)
    expect(end && isSolved(end)).toBe(true)
  })

  it('[sliding-blocks] says when the door cannot be reached', () => {
    const walledIn: SlidingBoard = {
      blocks: [
        { axis: 'row', column: 0, length: 2, row: 2 },
        { axis: 'column', column: 3, length: 3, row: 0 },
        { axis: 'column', column: 3, length: 3, row: 3 }
      ]
    }

    expect(shortestWay(walledIn)).toBeNull()
    expect(reachOf(walledIn)?.farthest).toBeNull()
  })
})

describe('a dealt board', () => {
  const difficulties: SlidingDifficulty[] = ['easy', 'medium', 'hard']

  it.each(difficulties)(
    '[sliding-blocks] is %s: its shortest way within the range, from a board that holds together',
    (difficulty) => {
      const { least, most } = SLIDING_BLOCKS_MOVES[difficulty]

      for (const seed of [1, 2, 3]) {
        const dealt = dealSlidingBoard({
          difficulty,
          units: seededUnits(seed)
        })
        const board = dealt?.board ?? { blocks: [] }
        const cells = cellsOf(board)

        expect(dealt?.shortest).toBeGreaterThanOrEqual(least)
        expect(dealt?.shortest).toBeLessThanOrEqual(most)
        expect(slidingBoardSchema.safeParse(board).success).toBe(true)
        expect(new Set(cells).size).toBe(cells.length)
        expect(isSolved(board)).toBe(false)
        expect(reachOf(board)?.distanceOf(board)).toBe(dealt?.shortest)
        expect(shortestWay(board)).toHaveLength(dealt?.shortest ?? -1)
      }
    }
  )

  it('[sliding-blocks] is the same board for the same seed', () => {
    const first = dealSlidingBoard({
      difficulty: 'medium',
      units: seededUnits(7)
    })
    const second = dealSlidingBoard({
      difficulty: 'medium',
      units: seededUnits(7)
    })

    expect(second).toEqual(first)
  })
})

describe('the way covered', () => {
  it('[sliding-blocks] is the share of the deal’s distance played off', () => {
    expect(wayCovered({ atBell: 4, atDeal: 10 })).toBeCloseTo(0.6)
    expect(wayCovered({ atBell: 0, atDeal: 10 })).toBe(1)
    expect(wayCovered({ atBell: 10, atDeal: 10 })).toBe(0)
  })

  it('[sliding-blocks] is nothing, never less, for a seat that played itself further away', () => {
    expect(wayCovered({ atBell: 13, atDeal: 10 })).toBe(0)
  })
})
