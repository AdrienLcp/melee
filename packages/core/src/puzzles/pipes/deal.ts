import {
  PIPES_EAST,
  PIPES_NORTH,
  PIPES_SOUTH,
  PIPES_WEST,
  type PipesBoard
} from '@melee/protocol/pipes'

import { randomUnit } from '../../helpers/random'
import type { DealtPuzzleBoard, PuzzleDifficulty } from '../puzzle-rules'
import { isPipesSolved, neighbourOf, tileTurned } from './board'
import { pipesSolutionsOf, pressesTo } from './solver'

/**
 * How many tiles a side holds at each difficulty: a round's three boards, the
 * first cleared in a quarter of a minute and the last a few minutes in.
 * Opening guesses, to be tuned on Adrien's evening.
 */
export const PIPES_SIZES: Record<PuzzleDifficulty, number> = {
  easy: 4,
  hard: 6,
  medium: 5
}

/** How many networks a deal draws before giving up on one with a single solution. */
export const PIPES_DEAL_ATTEMPTS = 400

/** The fewest presses a dealt board takes, as a share of its tiles: fewer and it is half solved as dealt. */
const LEAST_PRESSES_PER_TILE = 0.9

/** How many times a deal turns a network's tiles at random before drawing a new one. */
const SCRAMBLE_TRIES = 20

const SIDE_BITS = [PIPES_NORTH, PIPES_EAST, PIPES_SOUTH, PIPES_WEST] as const

/** A tile may join three neighbours at most: a cross turns to nothing, so it says nothing either. */
const MOST_JOINS = 3

const integerBelow = ({
  bound,
  units
}: {
  bound: number
  units: () => number
}): number => Math.floor(units() * bound)

/**
 * A network joining every tile, grown from the source one pipe at a time to
 * a random tile beside it, never past three pipes a tile while another way
 * is left. A tree, so the water reaches everything and nothing loops.
 */
const grownNetwork = ({
  size,
  source,
  units
}: {
  size: number
  source: number
  units: () => number
}): number[] => {
  const tiles: number[] = Array.from({ length: size * size }, () => 0)
  const joined = new Set([source])
  const joinsOf = (cell: number): number =>
    SIDE_BITS.filter((bit) => ((tiles[cell] ?? 0) & bit) !== 0).length

  while (joined.size < tiles.length) {
    const edges = [...joined].flatMap((cell) =>
      SIDE_BITS.map((bit, side) => ({
        bit,
        cell,
        next: neighbourOf({ cell, side, size }),
        side
      })).filter(
        (edge): edge is typeof edge & { next: number } =>
          edge.next !== null && !joined.has(edge.next)
      )
    )
    const open = edges.filter((edge) => joinsOf(edge.cell) < MOST_JOINS)
    const pool = open.length > 0 ? open : edges
    const edge = pool[integerBelow({ bound: pool.length, units })]

    if (edge === undefined) {
      break
    }

    tiles[edge.cell] = (tiles[edge.cell] ?? 0) | edge.bit
    tiles[edge.next] =
      (tiles[edge.next] ?? 0) | (SIDE_BITS[(edge.side + 2) % 4] ?? 0)
    joined.add(edge.next)
  }

  return tiles
}

/**
 * A board with one solution and no fewer presses than its size asks, or
 * `null` after `PIPES_DEAL_ATTEMPTS` networks. A network some other turning
 * also solves is drawn again: a board's way is measured to its solution, and
 * a second one would pay a seat for a way it never took.
 */
export const dealPipesBoard = ({
  difficulty,
  units = randomUnit
}: {
  difficulty: PuzzleDifficulty
  units?: () => number
}): DealtPuzzleBoard<PipesBoard> | null => {
  const size = PIPES_SIZES[difficulty]
  const middle = Math.floor(size / 2)
  const source = middle * size + middle
  const least = Math.ceil(size * size * LEAST_PRESSES_PER_TILE)

  for (let attempt = 0; attempt < PIPES_DEAL_ATTEMPTS; attempt++) {
    const solution = grownNetwork({ size, source, units })
    const solved: PipesBoard = { size, source, tiles: solution }

    if (pipesSolutionsOf({ board: solved, most: 2 }).length !== 1) {
      continue
    }

    for (let scramble = 0; scramble < SCRAMBLE_TRIES; scramble++) {
      const board: PipesBoard = {
        ...solved,
        tiles: solution.map((tile) =>
          tileTurned({ tile, turns: integerBelow({ bound: 4, units }) })
        )
      }
      const shortest = pressesTo({ board, solution })

      if (shortest !== null && shortest >= least && !isPipesSolved(board)) {
        return { board, shortest }
      }
    }
  }

  return null
}
