import type {
  TilingBoard,
  TilingMove,
  TilingPlacement
} from '@melee/protocol/tiling'

import {
  coveredByPiece,
  coveredCells,
  distinctTurnsOf,
  turnedCells
} from './board'

/**
 * How many solutions a board's measure is taken against. A deal looks for a
 * board with one, and keeps the board with the fewest when it finds none: a
 * seat is measured to the solution nearest its board, whichever it was making
 * for.
 */
export const TILING_MOST_SOLUTIONS = 24

/** A solution: where each piece lies, by its index, and the cells it covers there. */
export type TilingSolution = { at: TilingPlacement; cells: number[] }[]

/**
 * The board's solutions, up to `most`, wherever its pieces lie now. The shape
 * is filled from its first empty cell in reading order: whichever piece covers
 * that cell has it as its own first cell, so each turn of each piece left is
 * tried at one place only, and a dead end is cut at the first cell no piece
 * fits.
 */
export const tilingSolutionsOf = ({
  board,
  most
}: {
  board: TilingBoard
  most: number
}): TilingSolution[] => {
  const shape = new Set(board.shape)
  const order = board.shape.toSorted((one, other) => one - other)
  const filled = new Set<number>()
  const turns = board.pieces.map((piece) =>
    distinctTurnsOf(piece.cells).map((turn) => ({
      cells: turnedCells({ cells: piece.cells, turns: turn }),
      turns: turn
    }))
  )
  const laid: (TilingSolution[number] | null)[] = board.pieces.map(() => null)
  const found: TilingSolution[] = []

  const walk = (): void => {
    if (found.length >= most) {
      return
    }

    const next = order.find((cell) => !filled.has(cell))

    if (next === undefined) {
      if (laid.every((each) => each !== null)) {
        found.push(laid.filter((each) => each !== null))
      }

      return
    }

    const row = Math.floor(next / board.columns)
    const column = next % board.columns

    for (const [piece, options] of turns.entries()) {
      if (laid[piece] !== null) {
        continue
      }

      for (const option of options) {
        const [first] = option.cells

        if (first === undefined || column < first.column) {
          continue
        }

        const at = {
          column: column - first.column,
          row: row - first.row,
          turns: option.turns
        }
        const cells = coveredCells({
          at,
          board,
          cells: board.pieces[piece]?.cells ?? []
        })

        if (
          cells === null ||
          !cells.every((cell) => shape.has(cell) && !filled.has(cell))
        ) {
          continue
        }

        for (const cell of cells) {
          filled.add(cell)
        }

        laid[piece] = { at, cells }
        walk()
        laid[piece] = null

        for (const cell of cells) {
          filled.delete(cell)
        }
      }
    }
  }

  walk()

  return found
}

/** How many pieces do not lie where a solution has them: the moves to it, each laying one. */
const movesTo = ({
  board,
  solution
}: {
  board: TilingBoard
  solution: TilingSolution
}): number =>
  coveredByPiece(board).filter(
    (cells, piece) => cells?.join() !== solution[piece]?.cells.join()
  ).length

/**
 * The fewest moves from a board to any of the solutions given. A move lays one
 * piece, and laying a piece where a solution has it only ever sends back
 * pieces that solution has elsewhere: the count of pieces out of place is the
 * way, never a bound on it.
 */
export const tilingMovesTo = ({
  board,
  solutions
}: {
  board: TilingBoard
  solutions: readonly TilingSolution[]
}): number | null =>
  solutions.length === 0
    ? null
    : Math.min(...solutions.map((solution) => movesTo({ board, solution })))

/** The moves that solve a board, each piece out of place laid where the nearest solution has it; `null` when it has none. */
export const shortestTilingWay = (board: TilingBoard): TilingMove[] | null => {
  const solutions = tilingSolutionsOf({ board, most: TILING_MOST_SOLUTIONS })
  const nearest = solutions
    .map((solution) => ({ moves: movesTo({ board, solution }), solution }))
    .toSorted((one, other) => one.moves - other.moves)[0]

  if (nearest === undefined) {
    return null
  }

  const covers = coveredByPiece(board)

  return nearest.solution.flatMap(({ at, cells }, piece) =>
    covers[piece]?.join() === cells.join() ? [] : [{ at, piece }]
  )
}
