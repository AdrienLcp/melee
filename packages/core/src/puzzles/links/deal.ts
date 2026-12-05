import type { LinksBoard } from '@melee/protocol/links'

import { randomUnit } from '../../helpers/random'
import type { DealtPuzzleBoard, PuzzleDifficulty } from '../puzzle-rules'
import { neighboursOf } from './board'
import { linksSolutionsOf } from './solver'

/**
 * Each difficulty's square and how many pairs of dots it holds. Opening
 * guesses, to be tuned on Adrien's evening.
 */
export const LINKS_LAYOUTS: Record<
  PuzzleDifficulty,
  { pairs: number; size: number }
> = {
  easy: { pairs: 4, size: 5 },
  hard: { pairs: 8, size: 7 },
  medium: { pairs: 6, size: 6 }
}

/** The shortest path a deal draws, so no pair is two dots side by side. */
export const LINKS_LEAST_PATH = 3

/**
 * How many cuttings a deal tries before settling for one with several
 * solutions. Measured over 30 deals each: every one unique, the hard board
 * 37 ms at the median and 160 ms at worst.
 */
export const LINKS_DEAL_ATTEMPTS = 500

/**
 * A path through every cell of the square: rows walked back and forth, then
 * bent at random by backbites — an end joined to a neighbouring cell of the
 * path, the stretch between turned round — until nothing of the rows is left.
 */
const wanderingPath = ({
  size,
  units
}: {
  size: number
  units: () => number
}): number[] => {
  let path = Array.from({ length: size }, (_, row) =>
    Array.from({ length: size }, (_, column) =>
      row % 2 === 0 ? row * size + column : row * size + size - 1 - column
    )
  ).flat()

  for (let bite = 0; bite < size * size * 20; bite++) {
    if (units() < 0.5) {
      path = path.toReversed()
    }

    const [end, second] = path
    const options = neighboursOf({ cell: end ?? 0, size }).filter(
      (cell) => cell !== second
    )
    const joined = options[Math.floor(units() * options.length)]

    if (joined === undefined) {
      continue
    }

    const at = path.indexOf(joined)

    path = [...path.slice(0, at).toReversed(), ...path.slice(at)]
  }

  return path
}

/** A path cut into `pairs` stretches of at least `LINKS_LEAST_PATH` cells, the cuts at random. */
const cutPath = ({
  pairs,
  path,
  units
}: {
  pairs: number
  path: readonly number[]
  units: () => number
}): number[][] => {
  const lengths = Array.from({ length: pairs }, () => LINKS_LEAST_PATH)

  for (let spare = path.length - pairs * LINKS_LEAST_PATH; spare > 0; spare--) {
    const pair = Math.floor(units() * pairs)

    lengths[pair] = (lengths[pair] ?? 0) + 1
  }

  let from = 0

  return lengths.map((length) => {
    const stretch = path.slice(from, from + length)

    from += length

    return stretch
  })
}

/**
 * A board at a difficulty, or `null` when no cutting could be searched. A path
 * through every cell is cut into the pairs' paths and their ends dealt as the
 * dots; a cutting is kept at once when the solver finds it the one solution —
 * a board's way is measured to its solution, and a second lets a seat clear it
 * by another — and otherwise the first cutting found is kept after
 * `LINKS_DEAL_ATTEMPTS`, the seats then measured to the nearest solution. Pairs are numbered in reading order of their first
 * dot, so their order says nothing of the way.
 */
export const dealLinksBoard = ({
  difficulty,
  units = randomUnit
}: {
  difficulty: PuzzleDifficulty
  units?: () => number
}): DealtPuzzleBoard<LinksBoard> | null => {
  const { pairs, size } = LINKS_LAYOUTS[difficulty]
  let fallback: LinksBoard | null = null

  for (let attempt = 0; attempt < LINKS_DEAL_ATTEMPTS; attempt++) {
    const stretches = cutPath({
      pairs,
      path: wanderingPath({ size, units }),
      units
    })
    const ends = stretches
      .map((stretch): [number, number] => {
        const [one, other] = [stretch[0] ?? 0, stretch.at(-1) ?? 0]

        return one < other ? [one, other] : [other, one]
      })
      .toSorted((one, other) => one[0] - other[0])
    const board: LinksBoard = { ends, paths: ends.map(() => []), size }
    const solutions = linksSolutionsOf({ board, most: 2 })

    if (solutions === null || solutions.length === 0) {
      continue
    }

    if (solutions.length === 1) {
      return { board, shortest: pairs }
    }

    fallback ??= board
  }

  return fallback === null ? null : { board: fallback, shortest: pairs }
}
