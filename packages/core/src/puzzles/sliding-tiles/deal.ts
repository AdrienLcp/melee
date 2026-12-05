import type { FlagFile } from '@melee/protocol/question'
import {
  SLIDING_TILES_CELLS,
  SLIDING_TILES_HOLE,
  type SlidingTilesBoard
} from '@melee/protocol/sliding-tiles'

import { randomUnit } from '../../helpers/random'
import {
  type DealtPuzzleBoard,
  PUZZLE_DIFFICULTIES,
  type PuzzleDifficulty
} from '../puzzle-rules'
import { holeOf, tileNeighboursOf } from './board'
import { tilesDistance } from './solver'
import { TILE_FLAGS } from './tile-flags'

/**
 * The fewest and the most slides a board takes at each difficulty: the first
 * cleared in a quarter of a minute, the last a couple of minutes in, since a
 * hand takes two or three times the shortest way. Opening guesses, to be
 * tuned on Adrien's evening.
 */
export const SLIDING_TILES_RANGES: Record<
  PuzzleDifficulty,
  { least: number; most: number }
> = {
  easy: { least: 6, most: 8 },
  hard: { least: 17, most: 20 },
  medium: { least: 11, most: 14 }
}

/** How many walks a deal tries before giving up on one in its range. */
export const SLIDING_TILES_DEAL_ATTEMPTS = 200

/** A walk runs this many slides past the range's top, so a hard board is not always a walk undone. */
const WALK_OVERSHOOT = 8

const integerBelow = ({
  bound,
  units
}: {
  bound: number
  units: () => number
}): number => Math.floor(units() * bound)

/**
 * The flags a difficulty deals from: the measured flags dealt in turn, a
 * third each, so a round's three boards never cut the same flag.
 */
export const tileFlagsOf = (difficulty: PuzzleDifficulty): FlagFile[] => {
  const place = PUZZLE_DIFFICULTIES.indexOf(difficulty)

  return TILE_FLAGS.filter(
    (_, index) => index % PUZZLE_DIFFICULTIES.length === place
  )
}

/**
 * A board in its difficulty's range: the solved flag shuffled by a random
 * walk of slides — every board it reaches can be slid home — that never
 * undoes the slide before it, kept once the solver measures it in range.
 */
export const dealSlidingTilesBoard = ({
  difficulty,
  units = randomUnit
}: {
  difficulty: PuzzleDifficulty
  units?: () => number
}): DealtPuzzleBoard<SlidingTilesBoard> | null => {
  const { least, most } = SLIDING_TILES_RANGES[difficulty]
  const flags = tileFlagsOf(difficulty)
  const flag = flags[integerBelow({ bound: flags.length, units })]

  if (flag === undefined) {
    return null
  }

  for (let attempt = 0; attempt < SLIDING_TILES_DEAL_ATTEMPTS; attempt++) {
    const tiles = Array.from({ length: SLIDING_TILES_CELLS }, (_, cell) => cell)
    const steps =
      least + integerBelow({ bound: most - least + WALK_OVERSHOOT, units })
    let from = -1

    for (let step = 0; step < steps; step++) {
      const hole = holeOf(tiles)
      const options = tileNeighboursOf(hole).filter((cell) => cell !== from)
      const cell = options[integerBelow({ bound: options.length, units })]

      if (cell === undefined) {
        break
      }

      tiles[hole] = tiles[cell] ?? hole
      tiles[cell] = SLIDING_TILES_HOLE
      from = hole
    }

    const shortest = tilesDistance(tiles)

    if (shortest !== null && shortest >= least && shortest <= most) {
      return { board: { flag, tiles }, shortest }
    }
  }

  return null
}
