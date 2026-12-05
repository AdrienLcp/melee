import type {
  TilingBoard,
  TilingCell,
  TilingMove,
  TilingPlacement
} from '@melee/protocol/tiling'

const inReadingOrder = (one: TilingCell, other: TilingCell): number =>
  one.row - other.row || one.column - other.column

/** The cells moved so the top-left of their box is the frame's, in reading order. */
const normalised = (cells: readonly TilingCell[]): TilingCell[] => {
  const top = Math.min(...cells.map((cell) => cell.row))
  const left = Math.min(...cells.map((cell) => cell.column))

  return cells
    .map((cell) => ({ column: cell.column - left, row: cell.row - top }))
    .toSorted(inReadingOrder)
}

/** A piece's cells turned a quarter clockwise `turns` times, its box's top-left at nought. */
export const turnedCells = ({
  cells,
  turns
}: {
  cells: readonly TilingCell[]
  turns: number
}): TilingCell[] => {
  let turned = normalised(cells)

  for (let quarter = 0; quarter < ((turns % 4) + 4) % 4; quarter++) {
    const height = Math.max(...turned.map((cell) => cell.row)) + 1

    turned = normalised(
      turned.map((cell) => ({
        column: height - 1 - cell.row,
        row: cell.column
      }))
    )
  }

  return turned
}

const keyOf = (cells: readonly TilingCell[]): string =>
  cells.map((cell) => `${cell.row}.${cell.column}`).join(' ')

/**
 * One key for a shape however it is turned, so two pieces that are one shape
 * turned are told the same: a deal holding both would have two solutions.
 */
export const shapeKeyOf = (cells: readonly TilingCell[]): string =>
  [0, 1, 2, 3]
    .map((turns) => keyOf(turnedCells({ cells, turns })))
    .toSorted()[0] ?? ''

/** A piece's turns that draw it differently: one for a square, two for a bar, four for most. */
export const distinctTurnsOf = (cells: readonly TilingCell[]): number[] => {
  const seen = new Set<string>()

  return [0, 1, 2, 3].filter((turns) => {
    const key = keyOf(turnedCells({ cells, turns }))
    const isNew = !seen.has(key)

    seen.add(key)

    return isNew
  })
}

/** The frame's cells a piece covers at a placement, sorted, or `null` where it leaves the frame. */
export const coveredCells = ({
  at,
  board,
  cells
}: {
  at: TilingPlacement
  board: Pick<TilingBoard, 'columns' | 'rows'>
  cells: readonly TilingCell[]
}): number[] | null => {
  const covered: number[] = []

  for (const cell of turnedCells({ cells, turns: at.turns })) {
    const row = at.row + cell.row
    const column = at.column + cell.column

    if (row >= board.rows || column >= board.columns) {
      return null
    }

    covered.push(row * board.columns + column)
  }

  return covered.toSorted((one, other) => one - other)
}

/** The cells each piece covers now, `null` for a piece in the tray. */
export const coveredByPiece = (board: TilingBoard): (number[] | null)[] =>
  board.pieces.map((piece) =>
    piece.at === null
      ? null
      : coveredCells({ at: piece.at, board, cells: piece.cells })
  )

const isSameCells = (
  one: readonly number[] | null,
  other: readonly number[] | null
): boolean => one !== null && other !== null && one.join() === other.join()

/**
 * The board after a move, or `null` when the board does not allow it: a piece
 * it does not hold, a placement leaving the shape, a piece laid where it
 * already lies, or one sent to the tray it is in. A piece laid over others
 * sends them back to the tray, so a move never fails for want of room.
 */
export const tilingMoved = ({
  board,
  move
}: {
  board: TilingBoard
  move: TilingMove
}): TilingBoard | null => {
  const piece = board.pieces[move.piece]

  if (piece === undefined) {
    return null
  }

  const covers = coveredByPiece(board)

  if (move.at === null) {
    return piece.at === null
      ? null
      : {
          ...board,
          pieces: board.pieces.map((each, index) =>
            index === move.piece ? { ...each, at: null } : each
          )
        }
  }

  const covered = coveredCells({ at: move.at, board, cells: piece.cells })
  const shape = new Set(board.shape)

  if (
    covered === null ||
    !covered.every((cell) => shape.has(cell)) ||
    isSameCells(covered, covers[move.piece] ?? null)
  ) {
    return null
  }

  const taken = new Set(covered)
  const at = move.at

  return {
    ...board,
    pieces: board.pieces.map((each, index) => {
      if (index === move.piece) {
        return { ...each, at }
      }

      const under = covers[index]

      return under?.some((cell) => taken.has(cell)) === true
        ? { ...each, at: null }
        : each
    })
  }
}

/** Every piece in the shape, none over another, and every cell of the shape filled. */
export const isTilingSolved = (board: TilingBoard): boolean => {
  const filled = new Set<number>()
  const shape = new Set(board.shape)

  for (const cells of coveredByPiece(board)) {
    if (cells === null) {
      return false
    }

    for (const cell of cells) {
      if (!shape.has(cell) || filled.has(cell)) {
        return false
      }

      filled.add(cell)
    }
  }

  return filled.size === shape.size
}
