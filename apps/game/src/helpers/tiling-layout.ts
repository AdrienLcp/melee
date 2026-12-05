import type {
  TilingBoard,
  TilingCell,
  TilingPlacement
} from '@melee/protocol/tiling'

import { coveredCells, turnedCells } from '@melee/core/puzzles/tiling/board'

/** The narrowest a tiling board is drawn, in cells: three tray slots side by side. */
const LEAST_WIDTH = 6

/** A tray slot's side, in cells of the frame. */
export const TILING_SLOT = 2

/** The gap between the frame and the tray, in cells. */
export const TILING_TRAY_GAP = 0.5

/** The most a piece is drawn at in the tray, against its size in the frame. */
const MOST_TRAY_SCALE = 0.6

/**
 * Where everything of a tiling board is drawn, in cells of the frame from the
 * top-left of the field: the frame centred on top, and below it the tray, a
 * slot a piece in rows of three, each piece drawn small enough that the
 * longest of the board fits its slot.
 */
export type TilingLayout = {
  frameColumn: number
  height: number
  slots: { column: number; row: number }[]
  trayRow: number
  trayRows: number
  trayScale: number
  width: number
}

export const tilingLayoutOf = (board: TilingBoard): TilingLayout => {
  const width = Math.max(board.columns, LEAST_WIDTH)
  const perRow = Math.floor(width / TILING_SLOT)
  const trayRows = Math.ceil(board.pieces.length / perRow)
  const trayRow = board.rows + TILING_TRAY_GAP
  const longest = Math.max(
    ...board.pieces.flatMap((piece) =>
      piece.cells.flatMap((cell) => [cell.row + 1, cell.column + 1])
    )
  )

  return {
    frameColumn: (width - board.columns) / 2,
    height: trayRow + trayRows * TILING_SLOT,
    slots: board.pieces.map((_, piece) => {
      const row = Math.floor(piece / perRow)
      const inRow = Math.min(perRow, board.pieces.length - row * perRow)

      return {
        column:
          (width - inRow * TILING_SLOT) / 2 + (piece % perRow) * TILING_SLOT,
        row: trayRow + row * TILING_SLOT
      }
    }),
    trayRow,
    trayRows,
    trayScale: Math.min(MOST_TRAY_SCALE, TILING_SLOT / longest),
    width
  }
}

/** A piece's cells as drawn at a turn, and the box they span. */
export const drawnPiece = ({
  cells,
  turns
}: {
  cells: readonly TilingCell[]
  turns: number
}): { cells: TilingCell[]; columns: number; rows: number } => {
  const turned = turnedCells({ cells, turns })

  return {
    cells: turned,
    columns: Math.max(...turned.map((cell) => cell.column)) + 1,
    rows: Math.max(...turned.map((cell) => cell.row)) + 1
  }
}

/** Whether a piece laid at a placement stays inside the shape: what a drop or an arrow may do. */
export const isInsideShape = ({
  at,
  board,
  cells
}: {
  at: TilingPlacement
  board: TilingBoard
  cells: readonly TilingCell[]
}): boolean => {
  const covered = coveredCells({ at, board, cells })
  const shape = new Set(board.shape)

  return covered?.every((cell) => shape.has(cell)) === true
}

/**
 * The first placement in reading order where a piece at a turn fits the
 * shape, an empty one first: where a key lays a piece from the tray.
 */
export const firstPlacementOf = ({
  board,
  piece,
  turns
}: {
  board: TilingBoard
  piece: number
  turns: number
}): TilingPlacement | null => {
  const cells = board.pieces[piece]?.cells ?? []
  const taken = new Set(
    board.pieces.flatMap((each, index) =>
      index === piece || each.at === null
        ? []
        : (coveredCells({ at: each.at, board, cells: each.cells }) ?? [])
    )
  )
  const fitting: { at: TilingPlacement; isFree: boolean }[] = []

  for (let row = 0; row < board.rows; row++) {
    for (let column = 0; column < board.columns; column++) {
      const at = { column, row, turns }

      if (isInsideShape({ at, board, cells })) {
        fitting.push({
          at,
          isFree: (coveredCells({ at, board, cells }) ?? []).every(
            (cell) => !taken.has(cell)
          )
        })
      }
    }
  }

  return (fitting.find((each) => each.isFree) ?? fitting[0])?.at ?? null
}
