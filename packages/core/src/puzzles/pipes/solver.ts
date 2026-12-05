import {
  PIPES_EAST,
  PIPES_NORTH,
  PIPES_SOUTH,
  PIPES_WEST,
  type PipesBoard,
  type PipesMove
} from '@melee/protocol/pipes'

import { isPipesSolved, pressesBetween, tileTurned } from './board'

/** Each tile's distinct turns: four for a corner, two for a straight, one for a cross. */
const turnsOf = (tile: number): number[] => [
  ...new Set([0, 1, 2, 3].map((turns) => tileTurned({ tile, turns })))
]

/**
 * The board's solutions, up to `most`: every way of turning its tiles that
 * solves it. Tiles are set row by row from the top-left, each held to the
 * tile above and the tile on its left and to the edges, so a dead branch is
 * cut at the first tile that cannot fit; joining every tile to the source is
 * checked once a whole board stands.
 */
export const pipesSolutionsOf = ({
  board,
  most
}: {
  board: PipesBoard
  most: number
}): number[][] => {
  const { size } = board
  const candidates = board.tiles.map(turnsOf)
  const placed: number[] = Array.from({ length: board.tiles.length }, () => 0)
  const found: number[][] = []

  const fits = (cell: number, tile: number): boolean => {
    const row = Math.floor(cell / size)
    const column = cell % size
    const above = row === 0 ? 0 : (placed[cell - size] ?? 0) & PIPES_SOUTH
    const left = column === 0 ? 0 : (placed[cell - 1] ?? 0) & PIPES_EAST

    return (
      ((tile & PIPES_NORTH) !== 0) === (above !== 0) &&
      ((tile & PIPES_WEST) !== 0) === (left !== 0) &&
      (column < size - 1 || (tile & PIPES_EAST) === 0) &&
      (row < size - 1 || (tile & PIPES_SOUTH) === 0)
    )
  }

  const walk = (cell: number): void => {
    if (found.length >= most) {
      return
    }

    if (cell === placed.length) {
      const solved = { ...board, tiles: [...placed] }

      if (isPipesSolved(solved)) {
        found.push(solved.tiles)
      }

      return
    }

    for (const tile of candidates[cell] ?? []) {
      if (fits(cell, tile)) {
        placed[cell] = tile
        walk(cell + 1)
      }
    }
  }

  walk(0)

  return found
}

/** How many presses take a board to a solution, tile by tile; `null` for a solution of other shapes. */
export const pressesTo = ({
  board,
  solution
}: {
  board: PipesBoard
  solution: readonly number[]
}): number | null => {
  let presses = 0

  for (const [cell, tile] of board.tiles.entries()) {
    const wanted = pressesBetween({ from: tile, to: solution[cell] ?? 0 })

    if (wanted === null) {
      return null
    }

    presses += wanted
  }

  return presses
}

/** The presses that solve a board, tile by tile from the top-left, or `null` when it has no solution. */
export const shortestPipesWay = (board: PipesBoard): PipesMove[] | null => {
  const [solution] = pipesSolutionsOf({ board, most: 1 })

  if (solution === undefined) {
    return null
  }

  return board.tiles.flatMap((tile, cell) =>
    Array.from(
      { length: pressesBetween({ from: tile, to: solution[cell] ?? 0 }) ?? 0 },
      () => ({ tile: cell })
    )
  )
}
