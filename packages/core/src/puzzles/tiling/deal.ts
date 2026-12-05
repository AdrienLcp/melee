import type { TilingBoard, TilingCell } from '@melee/protocol/tiling'

import { randomUnit } from '../../helpers/random'
import type { DealtPuzzleBoard, PuzzleDifficulty } from '../puzzle-rules'
import { shapeKeyOf, turnedCells } from './board'
import { TILING_MOST_SOLUTIONS, tilingSolutionsOf } from './solver'

/**
 * Each difficulty's pieces, their sizes and the frame they are grown in: a
 * round's three boards, the first filled in a quarter of a minute and the
 * last within the minute: two pieces on the first, because a newcomer could not
 * finish three on the 05/12 trial, and struggling there was no fun.
 */
export const TILING_LAYOUTS: Record<
  PuzzleDifficulty,
  { least: number; most: number; pieces: number; side: number }
> = {
  easy: { least: 3, most: 4, pieces: 2, side: 4 },
  hard: { least: 4, most: 5, pieces: 4, side: 5 },
  medium: { least: 3, most: 4, pieces: 3, side: 4 }
}

/** How many cuttings a deal draws before keeping the one with the fewest solutions. */
export const TILING_DEAL_ATTEMPTS = 300

const SIDES = [
  [-1, 0],
  [0, 1],
  [1, 0],
  [0, -1]
] as const

const integerBelow = ({
  bound,
  units
}: {
  bound: number
  units: () => number
}): number => Math.floor(units() * bound)

const pickOf = <TItem>({
  items,
  units
}: {
  items: readonly TItem[]
  units: () => number
}): TItem | undefined => items[integerBelow({ bound: items.length, units })]

/**
 * The pieces grown one after another in a frame of `side` cells: each starts
 * on a free cell beside those already taken — the most hemmed in, so the
 * shape stays a block rather than a vine — and grows a cell at a time to a
 * free cell beside it. `null` when a piece runs out of room.
 */
const grownPieces = ({
  least,
  most,
  pieces,
  side,
  units
}: (typeof TILING_LAYOUTS)[PuzzleDifficulty] & {
  units: () => number
}): number[][] | null => {
  const taken = new Set<number>()
  const freeBeside = (cells: Iterable<number>): number[] => {
    const beside = new Set<number>()

    for (const cell of cells) {
      const row = Math.floor(cell / side)
      const column = cell % side

      for (const [down, across] of SIDES) {
        const next = (row + down) * side + column + across

        if (
          row + down >= 0 &&
          row + down < side &&
          column + across >= 0 &&
          column + across < side &&
          !taken.has(next)
        ) {
          beside.add(next)
        }
      }
    }

    return [...beside].toSorted((one, other) => one - other)
  }
  const takenAround = (cell: number): number =>
    SIDES.filter(([down, across]) => {
      const column = (cell % side) + across

      return (
        column >= 0 && column < side && taken.has(cell + down * side + across)
      )
    }).length
  const grown: number[][] = []

  for (let piece = 0; piece < pieces; piece++) {
    const frontier = freeBeside(taken)
    const hemmed = Math.max(0, ...frontier.map(takenAround))
    const seed =
      taken.size === 0
        ? Math.floor(side / 2) * side + Math.floor(side / 2)
        : pickOf({
            items: frontier.filter((cell) => takenAround(cell) === hemmed),
            units
          })

    if (seed === undefined) {
      return null
    }

    const cells = [seed]
    const size = least + integerBelow({ bound: most - least + 1, units })

    taken.add(seed)

    while (cells.length < size) {
      const next = pickOf({ items: freeBeside(cells), units })

      if (next === undefined) {
        return null
      }

      cells.push(next)
      taken.add(next)
    }

    grown.push(cells)
  }

  return grown
}

/** The pieces cut down to the frame their cells span, each a turn of its own as dealt, in a shuffled tray. */
const boardOf = ({
  grown,
  side,
  units
}: {
  grown: readonly number[][]
  side: number
  units: () => number
}): TilingBoard => {
  const all = grown.flat()
  const top = Math.min(...all.map((cell) => Math.floor(cell / side)))
  const left = Math.min(...all.map((cell) => cell % side))
  const rows = Math.max(...all.map((cell) => Math.floor(cell / side))) - top + 1
  const columns = Math.max(...all.map((cell) => cell % side)) - left + 1
  const cellOf = (cell: number): TilingCell => ({
    column: (cell % side) - left,
    row: Math.floor(cell / side) - top
  })
  const pieces = grown.map((cells) => ({
    at: null,
    cells: turnedCells({
      cells: cells.map(cellOf),
      turns: integerBelow({ bound: 4, units })
    })
  }))

  for (let index = pieces.length - 1; index > 0; index--) {
    const swap = integerBelow({ bound: index + 1, units })
    const held = pieces[index]
    const other = pieces[swap]

    if (held !== undefined && other !== undefined) {
      pieces[index] = other
      pieces[swap] = held
    }
  }

  return {
    columns,
    pieces,
    rows,
    shape: all
      .map((cell) => {
        const { column, row } = cellOf(cell)

        return row * columns + column
      })
      .toSorted((one, other) => one - other)
  }
}

/**
 * A board every piece in the tray, with one solution where a cutting has one
 * within `TILING_DEAL_ATTEMPTS`, otherwise the fewest found. Two pieces of one
 * shape are never dealt: swapped, they would solve it twice over. Its way is
 * every piece laid once.
 */
export const dealTilingBoard = ({
  difficulty,
  units = randomUnit
}: {
  difficulty: PuzzleDifficulty
  units?: () => number
}): DealtPuzzleBoard<TilingBoard> | null => {
  const layout = TILING_LAYOUTS[difficulty]
  let best: { board: TilingBoard; solutions: number } | null = null

  for (let attempt = 0; attempt < TILING_DEAL_ATTEMPTS; attempt++) {
    const grown = grownPieces({ ...layout, units })

    if (grown === null) {
      continue
    }

    const board = boardOf({ grown, side: layout.side, units })
    const shapes = new Set(board.pieces.map((piece) => shapeKeyOf(piece.cells)))

    if (shapes.size !== board.pieces.length) {
      continue
    }

    const solutions = tilingSolutionsOf({
      board,
      most: TILING_MOST_SOLUTIONS
    }).length

    if (solutions === 1) {
      return { board, shortest: board.pieces.length }
    }

    if (solutions > 0 && (best === null || solutions < best.solutions)) {
      best = { board, solutions }
    }
  }

  return best === null
    ? null
    : { board: best.board, shortest: best.board.pieces.length }
}
