import {
  SLIDING_TILES_HOLE,
  SLIDING_TILES_SIZE,
  type SlidingTilesBoard,
  type SlidingTilesMove
} from '@melee/protocol/sliding-tiles'

import { areTilesSolved, holeOf, tileNeighboursOf } from './board'

/**
 * The farthest any board of three by three lies from solved: 31 moves. A
 * search that finds nothing within it has met a board no slide reaches — the
 * pieces swapped by hand.
 */
export const SLIDING_TILES_FARTHEST = 31

/** How far each piece stands from its own cell, rows and columns added: never more than the moves it takes. */
const manhattanOf = (tiles: readonly number[]): number =>
  tiles.reduce((sum, piece, cell) => {
    if (piece === SLIDING_TILES_HOLE) {
      return sum
    }

    const rows = Math.abs(
      Math.floor(piece / SLIDING_TILES_SIZE) -
        Math.floor(cell / SLIDING_TILES_SIZE)
    )
    const columns = Math.abs(
      (piece % SLIDING_TILES_SIZE) - (cell % SLIDING_TILES_SIZE)
    )

    return sum + rows + columns
  }, 0)

/**
 * Whether a slide can bring the pieces home at all: half the orders of nine
 * never come back, which every board dealt by sliding avoids. On an odd
 * side, the pieces out of order must be even in number.
 */
export const areTilesSolvable = (tiles: readonly number[]): boolean => {
  const pieces = tiles.filter((piece) => piece !== SLIDING_TILES_HOLE)
  let inversions = 0

  for (let index = 0; index < pieces.length; index++) {
    for (let after = index + 1; after < pieces.length; after++) {
      if ((pieces[index] ?? 0) > (pieces[after] ?? 0)) {
        inversions++
      }
    }
  }

  return inversions % 2 === 0
}

/**
 * The fewest slides from the pieces to solved, each the cell pressed, found
 * by deepening a search bounded by the pieces' distance from home (IDA*).
 * `null` for pieces no slide brings home.
 */
export const shortestTilesWay = (tiles: readonly number[]): number[] | null => {
  if (!areTilesSolvable(tiles)) {
    return null
  }

  const state = [...tiles]
  const way: number[] = []

  const search = ({
    bound,
    from,
    walked
  }: {
    bound: number
    /** The cell the hole just left, which the next slide must not undo. */
    from: number
    walked: number
  }): number => {
    const estimate = walked + manhattanOf(state)

    if (estimate > bound) {
      return estimate
    }

    if (areTilesSolved(state)) {
      return -1
    }

    const hole = holeOf(state)
    let nearest = Number.POSITIVE_INFINITY

    for (const cell of tileNeighboursOf(hole)) {
      if (cell === from) {
        continue
      }

      state[hole] = state[cell] ?? SLIDING_TILES_HOLE
      state[cell] = SLIDING_TILES_HOLE
      way.push(cell)

      const found = search({ bound, from: hole, walked: walked + 1 })

      if (found === -1) {
        return -1
      }

      way.pop()
      state[cell] = state[hole] ?? SLIDING_TILES_HOLE
      state[hole] = SLIDING_TILES_HOLE
      nearest = Math.min(nearest, found)
    }

    return nearest
  }

  let bound = manhattanOf(state)

  while (bound <= SLIDING_TILES_FARTHEST) {
    const found = search({ bound, from: -1, walked: 0 })

    if (found === -1) {
      return way
    }

    bound = found
  }

  return null
}

export const shortestSlidingTilesWay = (
  board: SlidingTilesBoard
): SlidingTilesMove[] | null =>
  shortestTilesWay(board.tiles)?.map((cell) => ({ cell })) ?? null

/** The fewest slides from the pieces to solved, or `null` when none brings them home. */
export const tilesDistance = (tiles: readonly number[]): number | null =>
  shortestTilesWay(tiles)?.length ?? null
