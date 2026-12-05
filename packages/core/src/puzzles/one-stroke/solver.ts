import type { OneStrokeBoard, OneStrokeMove } from '@melee/protocol/one-stroke'

import { drawnLines } from './board'

type Line = readonly [number, number]

/** The lines a pen still has to draw, with each dot's count of them. */
const remainingOf = ({
  drawn,
  lines
}: {
  drawn: ReadonlySet<number>
  lines: readonly Line[]
}): { degrees: Map<number, number>; left: Line[] } => {
  const left = lines.filter((_, index) => !drawn.has(index))
  const degrees = new Map<number, number>()

  for (const [one, other] of left) {
    degrees.set(one, (degrees.get(one) ?? 0) + 1)
    degrees.set(other, (degrees.get(other) ?? 0) + 1)
  }

  return { degrees, left }
}

/** Whether every line left hangs together with the dot the pen starts from. */
const isOnePiece = ({ at, left }: { at: number; left: readonly Line[] }) => {
  const reached = new Set([at])
  let isGrowing = true

  while (isGrowing) {
    isGrowing = false

    for (const [one, other] of left) {
      if (reached.has(one) !== reached.has(other)) {
        reached.add(one)
        reached.add(other)
        isGrowing = true
      }
    }
  }

  return left.every(([one]) => reached.has(one))
}

/**
 * Whether the lines left can all be drawn in one stroke from `at`: they hang
 * together with it, and no dot but the start and the finish sits on an odd
 * count of them — Euler's rule, which is the whole puzzle.
 */
const canFinishFrom = ({
  at,
  drawn,
  lines
}: {
  at: number
  drawn: ReadonlySet<number>
  lines: readonly Line[]
}): boolean => {
  const { degrees, left } = remainingOf({ drawn, lines })

  if (left.length === 0) {
    return true
  }

  const odd = [...degrees].filter(([, degree]) => degree % 2 === 1)

  if (odd.length > 2 || (degrees.get(at) ?? 0) === 0) {
    return false
  }

  if (odd.length === 2 && !odd.some(([dot]) => dot === at)) {
    return false
  }

  return isOnePiece({ at, left })
}

/** A dot a whole figure is drawn from in one stroke, or `null` when no dot is. */
const startOf = (lines: readonly Line[]): number | null => {
  const { degrees } = remainingOf({ drawn: new Set(), lines })
  const odd = [...degrees].find(([, degree]) => degree % 2 === 1)?.[0]
  const start = odd ?? lines[0]?.[0] ?? null

  return start !== null && canFinishFrom({ at: start, drawn: new Set(), lines })
    ? start
    : null
}

/**
 * How much of the stroke stands: the longest start of it, in dots, from
 * which the rest of the figure still draws in one go. Nought when even its
 * first dot leads nowhere — a figure of two odd dots set down elsewhere.
 */
const keptOf = (board: OneStrokeBoard): number => {
  for (let kept = board.stroke.length; kept > 0; kept--) {
    const stroke = board.stroke.slice(0, kept)

    if (
      canFinishFrom({
        at: stroke.at(-1) ?? -1,
        drawn: drawnLines({ lines: board.lines, stroke }),
        lines: board.lines
      })
    ) {
      return kept
    }
  }

  return 0
}

/**
 * The fewest moves from a board to solved: the lines rubbed out back to the
 * longest start of the stroke that still finishes, then every dot after it.
 * The pen set down counts as a move, so an empty board is one more than its
 * lines. `null` for a figure no stroke draws.
 */
export const strokeDistance = (board: OneStrokeBoard): number | null => {
  if (startOf(board.lines) === null) {
    return null
  }

  const kept = keptOf(board)

  return board.stroke.length - kept + (board.lines.length + 1 - kept)
}

/**
 * One stroke through every line left from `at`, as the dots it passes
 * (Hierholzer): walk until stuck, and splice in a loop from any dot on the
 * way that still has lines.
 */
const strokeFrom = ({
  at,
  drawn,
  lines
}: {
  at: number
  drawn: ReadonlySet<number>
  lines: readonly Line[]
}): number[] => {
  const used = new Set(drawn)
  const path: number[] = []
  const stack = [at]

  while (stack.length > 0) {
    const dot = stack.at(-1) ?? -1
    const next = lines.findIndex(
      ([one, other], index) =>
        !used.has(index) && (one === dot || other === dot)
    )

    if (next === -1) {
      path.push(dot)
      stack.pop()
    } else {
      const [one, other] = lines[next] ?? [dot, dot]

      used.add(next)
      stack.push(one === dot ? other : one)
    }
  }

  return path.toReversed()
}

/**
 * The fewest moves that solve a board: the lines that lead nowhere rubbed
 * out, then the rest of the figure drawn from where the stroke stands — from
 * an odd dot when the stroke is empty. `null` for a figure no stroke draws.
 */
export const shortestStrokeWay = (
  board: OneStrokeBoard
): OneStrokeMove[] | null => {
  const start = startOf(board.lines)

  if (start === null) {
    return null
  }

  const kept = keptOf(board)
  const stroke = board.stroke.slice(0, kept)
  const rubbed = Array.from({ length: board.stroke.length - kept }, () => ({
    to: null
  }))
  const rest = strokeFrom({
    at: stroke.at(-1) ?? start,
    drawn: drawnLines({ lines: board.lines, stroke }),
    lines: board.lines
  })

  return [
    ...rubbed,
    ...(kept === 0 ? rest : rest.slice(1)).map((to) => ({ to }))
  ]
}

// cspell:words Hierholzer
