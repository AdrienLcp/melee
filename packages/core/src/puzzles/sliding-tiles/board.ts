import {
  SLIDING_TILES_HOLE,
  SLIDING_TILES_SIZE,
  type SlidingTilesBoard,
  type SlidingTilesMove
} from '@melee/protocol/sliding-tiles'

/** The cells sharing a side with a cell, in reading order. */
export const tileNeighboursOf = (cell: number): number[] => {
  const row = Math.floor(cell / SLIDING_TILES_SIZE)
  const column = cell % SLIDING_TILES_SIZE
  const next: number[] = []

  if (row > 0) {
    next.push(cell - SLIDING_TILES_SIZE)
  }

  if (column > 0) {
    next.push(cell - 1)
  }

  if (column < SLIDING_TILES_SIZE - 1) {
    next.push(cell + 1)
  }

  if (row < SLIDING_TILES_SIZE - 1) {
    next.push(cell + SLIDING_TILES_SIZE)
  }

  return next
}

export const holeOf = (tiles: readonly number[]): number =>
  tiles.indexOf(SLIDING_TILES_HOLE)

/** The cells whose piece may slide into the hole: the ones beside it. */
export const movableCellsOf = (tiles: readonly number[]): number[] =>
  tileNeighboursOf(holeOf(tiles))

/** The pieces after the one on `cell` slid into the hole, or `null` when it is not beside it. */
export const tilesShifted = ({
  cell,
  tiles
}: {
  cell: number
  tiles: readonly number[]
}): number[] | null => {
  const hole = holeOf(tiles)
  const piece = tiles[cell]

  if (piece === undefined || !tileNeighboursOf(hole).includes(cell)) {
    return null
  }

  const next = [...tiles]

  next[hole] = piece
  next[cell] = SLIDING_TILES_HOLE

  return next
}

export const tilesShiftedOn = ({
  board,
  move
}: {
  board: SlidingTilesBoard
  move: SlidingTilesMove
}): SlidingTilesBoard | null => {
  const tiles = tilesShifted({ cell: move.cell, tiles: board.tiles })

  return tiles === null ? null : { ...board, tiles }
}

export const areTilesSolved = (tiles: readonly number[]): boolean =>
  tiles.every((piece, cell) => piece === cell)

export const isSlidingTilesSolved = (board: SlidingTilesBoard): boolean =>
  areTilesSolved(board.tiles)
