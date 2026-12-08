import { describe, expect, it } from 'vite-plus/test'

import {
  type TilingBoard,
  type TilingMove,
  tilingBoardSchema
} from '@melee/protocol/tiling'

import { seededUnits } from '../../helpers/random'
import { TILING_RULES } from '../rules'
import {
  distinctTurnsOf,
  isTilingSolved,
  shapeKeyOf,
  tilingMoved,
  turnedCells
} from './board'
import { dealTilingBoard, TILING_LAYOUTS } from './deal'
import { shortestTilingWay, tilingMovesTo, tilingSolutionsOf } from './solver'

const BAR = [
  { column: 0, row: 0 },
  { column: 1, row: 0 },
  { column: 2, row: 0 }
]
const ELL = [
  { column: 0, row: 0 },
  { column: 0, row: 1 },
  { column: 1, row: 1 }
]

/**
 * Three by three, the top row and the bottom-left corner filled: the bar lies
 * along the top and the ell in the corner, and nothing else fits — the bar
 * standing in the first column leaves the top row's last two cells to an ell
 * that cannot reach them.
 */
const DEALT: TilingBoard = {
  columns: 3,
  pieces: [
    { at: null, cells: BAR },
    { at: null, cells: ELL }
  ],
  rows: 3,
  shape: [0, 1, 2, 3, 6, 7]
}

const play = (board: TilingBoard, moves: readonly TilingMove[]) =>
  moves.reduce<TilingBoard | null>(
    (each, move) => (each === null ? null : tilingMoved({ board: each, move })),
    board
  )

const SOLVED = play(DEALT, [
  { at: { column: 0, row: 0, turns: 0 }, piece: 0 },
  { at: { column: 0, row: 1, turns: 0 }, piece: 1 }
])

describe('a tiling board', () => {
  it('[tiling] turns a piece a quarter clockwise inside its own box', () => {
    expect(turnedCells({ cells: ELL, turns: 1 })).toEqual([
      { column: 0, row: 0 },
      { column: 1, row: 0 },
      { column: 0, row: 1 }
    ])
    expect(turnedCells({ cells: BAR, turns: 1 })).toEqual([
      { column: 0, row: 0 },
      { column: 0, row: 1 },
      { column: 0, row: 2 }
    ])
    expect(turnedCells({ cells: ELL, turns: 4 })).toEqual(ELL)
  })

  it('[tiling] tells one shape however it is turned, and counts its distinct turns', () => {
    expect(shapeKeyOf(turnedCells({ cells: ELL, turns: 3 }))).toBe(
      shapeKeyOf(ELL)
    )
    expect(shapeKeyOf(BAR)).not.toBe(shapeKeyOf(ELL))
    expect(distinctTurnsOf(BAR)).toEqual([0, 1])
    expect(distinctTurnsOf(ELL)).toEqual([0, 1, 2, 3])
  })

  it('[tiling] lays a piece inside the shape, and refuses one leaving it or the frame', () => {
    expect(
      tilingMoved({
        board: DEALT,
        move: { at: { column: 0, row: 0, turns: 0 }, piece: 0 }
      })?.pieces[0]?.at
    ).toEqual({ column: 0, row: 0, turns: 0 })
    expect(
      tilingMoved({
        board: DEALT,
        move: { at: { column: 0, row: 1, turns: 0 }, piece: 0 }
      })
    ).toBeNull()
    expect(
      tilingMoved({
        board: DEALT,
        move: { at: { column: 1, row: 0, turns: 0 }, piece: 0 }
      })
    ).toBeNull()
    expect(
      tilingMoved({
        board: DEALT,
        move: { at: { column: 0, row: 0, turns: 0 }, piece: 2 }
      })
    ).toBeNull()
  })

  it('[tiling] sends back to the tray a piece another is laid over', () => {
    const laid = play(DEALT, [
      { at: { column: 0, row: 0, turns: 0 }, piece: 0 },
      { at: { column: 0, row: 0, turns: 1 }, piece: 1 }
    ])

    expect(laid?.pieces.map((piece) => piece.at)).toEqual([
      null,
      { column: 0, row: 0, turns: 1 }
    ])
  })

  it('[tiling] refuses a piece laid where it lies, and one sent to the tray it is in', () => {
    const laid = play(DEALT, [
      { at: { column: 0, row: 0, turns: 0 }, piece: 0 }
    ])

    expect(
      laid &&
        tilingMoved({
          board: laid,
          move: { at: { column: 0, row: 0, turns: 2 }, piece: 0 }
        })
    ).toBeNull()
    expect(
      tilingMoved({ board: DEALT, move: { at: null, piece: 1 } })
    ).toBeNull()
    expect(
      laid && tilingMoved({ board: laid, move: { at: null, piece: 0 } })
    ).toEqual(DEALT)
  })

  it('[tiling] is solved with every piece in the shape and every cell filled', () => {
    expect(SOLVED !== null && isTilingSolved(SOLVED)).toBe(true)
    expect(isTilingSolved(DEALT)).toBe(false)
  })
})

describe('the tiling solver', () => {
  it('[tiling] finds the one solution', () => {
    const solutions = tilingSolutionsOf({ board: DEALT, most: 2 })

    expect(
      solutions.map((solution) => solution.map((each) => each.cells))
    ).toEqual([
      [
        [0, 1, 2],
        [3, 6, 7]
      ]
    ])
  })

  it('[tiling] counts the pieces out of place as the way, a piece laid elsewhere included', () => {
    const solutions = tilingSolutionsOf({ board: DEALT, most: 2 })
    const astray = play(DEALT, [
      { at: { column: 0, row: 0, turns: 1 }, piece: 1 }
    ])

    expect(tilingMovesTo({ board: DEALT, solutions })).toBe(2)
    expect(astray && tilingMovesTo({ board: astray, solutions })).toBe(2)
    expect(SOLVED && tilingMovesTo({ board: SOLVED, solutions })).toBe(0)
    expect(tilingMovesTo({ board: DEALT, solutions: [] })).toBeNull()
  })

  it('[tiling] replays a way that solves the board, a move a piece out of place', () => {
    const astray = play(DEALT, [
      { at: { column: 0, row: 0, turns: 1 }, piece: 1 }
    ])
    const way = (astray && shortestTilingWay(astray)) ?? []
    const end = astray && play(astray, way)

    expect(way).toHaveLength(2)
    expect(end !== null && isTilingSolved(end)).toBe(true)
  })

  it('[tiling] measures a board against the one dealt, by pieces to lay', () => {
    const distanceOf = TILING_RULES.distanceFrom(DEALT)

    expect(distanceOf(DEALT)).toBe(2)
    expect(SOLVED && distanceOf(SOLVED)).toBe(0)
  })
})

describe('a tiling deal', () => {
  it.each(['easy', 'medium', 'hard'] as const)(
    '[tiling] deals a %s board of its pieces, all in the tray, with one solution',
    (difficulty) => {
      const units = seededUnits(difficulty.length * 7919)
      const layout = TILING_LAYOUTS[difficulty]

      for (let deal = 0; deal < 20; deal++) {
        const dealt = dealTilingBoard({ difficulty, units })

        expect(dealt).not.toBeNull()

        if (dealt === null) {
          return
        }

        const { board } = dealt
        const sizes = board.pieces.map((piece) => piece.cells.length)

        expect(tilingBoardSchema.safeParse(board).success).toBe(true)
        expect(board.pieces).toHaveLength(layout.pieces)
        expect(board.pieces.every((piece) => piece.at === null)).toBe(true)
        expect(Math.min(...sizes)).toBeGreaterThanOrEqual(layout.least)
        expect(Math.max(...sizes)).toBeLessThanOrEqual(layout.most)
        expect(sizes.reduce((sum, size) => sum + size, 0)).toBe(
          board.shape.length
        )
        expect(
          new Set(board.pieces.map((piece) => shapeKeyOf(piece.cells))).size
        ).toBe(layout.pieces)
        expect(tilingSolutionsOf({ board, most: 2 })).toHaveLength(1)
        expect(dealt.shortest).toBe(layout.pieces)
      }
    }
  )
})
