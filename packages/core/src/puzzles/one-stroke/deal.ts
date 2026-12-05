import type { OneStrokeBoard } from '@melee/protocol/one-stroke'

import { randomUnit } from '../../helpers/random'
import type { DealtPuzzleBoard, PuzzleDifficulty } from '../puzzle-rules'
import { lineBetween } from './board'

/**
 * Each difficulty's lattice, how many lines its figure draws and how many
 * crossroads it holds — dots on three lines or more, where a stroke may take
 * the wrong turn. Opening guesses, to be tuned on Adrien's evening.
 */
export const ONE_STROKE_LAYOUTS: Record<
  PuzzleDifficulty,
  { crossroads: number; lines: number; size: number }
> = {
  easy: { crossroads: 2, lines: 9, size: 3 },
  hard: { crossroads: 7, lines: 24, size: 5 },
  medium: { crossroads: 4, lines: 15, size: 4 }
}

/** How many walks a deal draws before giving up. */
export const ONE_STROKE_DEAL_ATTEMPTS = 400

/** The eight steps to a neighbouring dot, the diagonals among them. */
const STEPS = [
  [-1, -1],
  [-1, 0],
  [-1, 1],
  [0, -1],
  [0, 1],
  [1, -1],
  [1, 0],
  [1, 1]
] as const

const neighboursOf = ({ dot, size }: { dot: number; size: number }) => {
  const row = Math.floor(dot / size)
  const column = dot % size

  return STEPS.flatMap(([rowStep, columnStep]) => {
    const nextRow = row + rowStep
    const nextColumn = column + columnStep

    return nextRow < 0 ||
      nextRow >= size ||
      nextColumn < 0 ||
      nextColumn >= size
      ? []
      : [nextRow * size + nextColumn]
  })
}

/**
 * The other diagonal of the square a diagonal cuts across, or `null` for a
 * side: the two would cross halfway with no dot there, which reads as a
 * crossroads where the pen cannot turn.
 */
const crossingOf = ({
  from,
  size,
  to
}: {
  from: number
  size: number
  to: number
}): string | null => {
  const rows = [Math.floor(from / size), Math.floor(to / size)]
  const columns = [from % size, to % size]

  if (rows[0] === rows[1] || columns[0] === columns[1]) {
    return null
  }

  return lineBetween({
    from: (rows[0] ?? 0) * size + (columns[1] ?? 0),
    to: (rows[1] ?? 0) * size + (columns[0] ?? 0)
  }).join()
}

/**
 * A walk over the lattice that never goes over a line twice nor crosses one
 * between two dots, `length` lines long, or `null` when it runs out of lines
 * first. The lines it went over are a figure drawn in one stroke by
 * construction: the walk is its solution.
 */
const walkedLines = ({
  length,
  size,
  units
}: {
  length: number
  size: number
  units: () => number
}): (readonly [number, number])[] | null => {
  const taken = new Set<string>()
  const lines: (readonly [number, number])[] = []
  let at = Math.floor(units() * size * size)

  while (lines.length < length) {
    const open = neighboursOf({ dot: at, size }).filter((next) => {
      const crossing = crossingOf({ from: at, size, to: next })

      return (
        !taken.has(lineBetween({ from: at, to: next }).join()) &&
        (crossing === null || !taken.has(crossing))
      )
    })
    const next = open[Math.floor(units() * open.length)]

    if (next === undefined) {
      return null
    }

    const line = lineBetween({ from: at, to: next })

    taken.add(line.join())
    lines.push(line)
    at = next
  }

  return lines
}

/**
 * A figure at a difficulty, or `null` after `ONE_STROKE_DEAL_ATTEMPTS` walks.
 * A walk is kept when it finished away from where it began — two odd dots,
 * so setting the pen down is the first choice that matters — and its figure
 * holds the difficulty's crossroads. The lines are sorted: dealt in the
 * walk's order, they would be the solution.
 */
export const dealOneStrokeBoard = ({
  difficulty,
  units = randomUnit
}: {
  difficulty: PuzzleDifficulty
  units?: () => number
}): DealtPuzzleBoard<OneStrokeBoard> | null => {
  const { crossroads, lines: length, size } = ONE_STROKE_LAYOUTS[difficulty]

  for (let attempt = 0; attempt < ONE_STROKE_DEAL_ATTEMPTS; attempt++) {
    const lines = walkedLines({ length, size, units })

    if (lines === null) {
      continue
    }

    const degrees = new Map<number, number>()

    for (const dot of lines.flat()) {
      degrees.set(dot, (degrees.get(dot) ?? 0) + 1)
    }

    const odd = [...degrees.values()].filter((degree) => degree % 2 === 1)
    const busy = [...degrees.values()].filter((degree) => degree >= 3)

    if (odd.length === 2 && busy.length >= crossroads) {
      return {
        board: {
          lines: lines
            .map(([one, other]): [number, number] => [one, other])
            .toSorted((one, other) => one[0] - other[0] || one[1] - other[1]),
          size,
          stroke: []
        },
        shortest: length + 1
      }
    }
  }

  return null
}
