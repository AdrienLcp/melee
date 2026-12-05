import type { LinksBoard, LinksMove } from '@melee/protocol/links'

import { neighboursOf, pathFromFirstDot } from './board'

/** A solution: each pair's path, read from its first dot. */
export type LinksSolution = number[][]

/**
 * How many solutions a board's measure is taken against. A deal looks for a
 * board with one, and keeps the board with the fewest when it finds none: a
 * seat is measured to the solution nearest its board.
 */
export const LINKS_MOST_SOLUTIONS = 12

/**
 * How many steps the solver takes before giving up on a board: a deal is
 * refused rather than let a search run past a Worker's budget.
 */
export const LINKS_MOST_STEPS = 200_000

const FREE = -1

/**
 * The board's solutions, up to `most`, its paths left out; `null` when the
 * search ran past `LINKS_MOST_STEPS`. Each pair's path grows from its first
 * dot, and the head with the fewest ways on goes first, so a forced step is
 * taken before any choice. A branch is cut once a pair's head can no longer
 * reach its other dot, a free cell has fewer than two ways in and out, or a
 * free region borders no pair that could run through it.
 */
export const linksSolutionsOf = ({
  board,
  most
}: {
  board: Pick<LinksBoard, 'ends' | 'size'>
  most: number
}): LinksSolution[] | null => {
  const { ends, size } = board
  const cells = size * size
  const owner = new Int8Array(cells).fill(FREE)
  const neighbours = Array.from({ length: cells }, (_, cell) =>
    neighboursOf({ cell, size })
  )
  const paths = ends.map(([first]) => [first])
  const isDone = ends.map(() => false)
  const targetOf = new Int8Array(cells).fill(FREE)
  const found: LinksSolution[] = []
  let steps = 0

  ends.forEach(([first, last], pair) => {
    owner[first] = pair
    owner[last] = pair
    targetOf[last] = pair
  })

  const headOf = (pair: number): number => paths[pair]?.at(-1) ?? -1

  const optionsOf = (pair: number): number[] => {
    const target = ends[pair]?.[1] ?? -1

    return (neighbours[headOf(pair)] ?? []).filter(
      (next) => owner[next] === FREE || next === target
    )
  }

  /** Whether a cell is one a pair still growing may pass into or end on. */
  const isOpenEnd = (cell: number): boolean => {
    const pair = owner[cell] ?? FREE

    if (pair === FREE || isDone[pair]) {
      return false
    }

    return cell === headOf(pair) || targetOf[cell] === pair
  }

  const isAlive = (): boolean => {
    const region = new Int16Array(cells).fill(-1)
    let regions = 0

    for (let cell = 0; cell < cells; cell++) {
      if (owner[cell] !== FREE) {
        continue
      }

      let ways = 0

      for (const next of neighbours[cell] ?? []) {
        if (owner[next] === FREE || isOpenEnd(next)) {
          ways++
        }
      }

      if (ways < 2) {
        return false
      }

      if (region[cell] !== -1) {
        continue
      }

      const stack = [cell]
      region[cell] = regions

      while (stack.length > 0) {
        const at = stack.pop() ?? 0

        for (const next of neighbours[at] ?? []) {
          if (owner[next] === FREE && region[next] === -1) {
            region[next] = regions
            stack.push(next)
          }
        }
      }

      regions++
    }

    const isServed = new Uint8Array(regions)

    for (let pair = 0; pair < ends.length; pair++) {
      if (isDone[pair]) {
        continue
      }

      const head = headOf(pair)
      const target = ends[pair]?.[1] ?? -1

      const touched = new Set<number>()

      for (const next of neighbours[head] ?? []) {
        if (owner[next] === FREE) {
          touched.add(region[next] ?? -1)
        }
      }

      let isReached = (neighbours[head] ?? []).includes(target)

      for (const next of neighbours[target] ?? []) {
        const each = region[next] ?? -1

        if (owner[next] === FREE && touched.has(each)) {
          isServed[each] = 1
          isReached = true
        }
      }

      if (!isReached) {
        return false
      }
    }

    return isServed.every((served) => served === 1)
  }

  const walk = (): boolean => {
    steps++

    if (steps > LINKS_MOST_STEPS) {
      return false
    }

    let chosen = -1
    let options: number[] = []

    for (let pair = 0; pair < ends.length; pair++) {
      if (isDone[pair]) {
        continue
      }

      const each = optionsOf(pair)

      if (chosen === -1 || each.length < options.length) {
        chosen = pair
        options = each
      }
    }

    if (chosen === -1) {
      if (owner.every((cell) => cell !== FREE)) {
        found.push(paths.map((path) => [...path]))
      }

      return true
    }

    const path = paths[chosen] ?? []
    const target = ends[chosen]?.[1] ?? -1

    for (const next of options) {
      path.push(next)

      if (next === target) {
        isDone[chosen] = true
      } else {
        owner[next] = chosen
      }

      const isFine = isAlive() ? walk() : true

      path.pop()

      if (next === target) {
        isDone[chosen] = false
      } else {
        owner[next] = FREE
      }

      if (!isFine) {
        return false
      }

      if (found.length >= most) {
        return true
      }
    }

    return true
  }

  return walk() ? found : null
}

const isSamePath = ({
  one,
  other
}: {
  one: readonly number[]
  other: readonly number[]
}): boolean =>
  one.length === other.length && one.every((cell, step) => cell === other[step])

/** The pairs whose path is not the solution's, by their index. */
const pairsOutOfPlace = ({
  board,
  solution
}: {
  board: LinksBoard
  solution: LinksSolution
}): number[] =>
  board.ends.flatMap((ends, pair) =>
    isSamePath({
      one: pathFromFirstDot({ ends, path: board.paths[pair] ?? [] }),
      other: solution[pair] ?? []
    })
      ? []
      : [pair]
  )

/**
 * The fewest moves from a board to the nearest of the solutions: one a pair
 * whose path is not that solution's — each drawn in a move, and a pair's
 * solution path never crosses another's. `null` without a solution.
 */
export const linksMovesTo = ({
  board,
  solutions
}: {
  board: LinksBoard
  solutions: readonly LinksSolution[]
}): number | null => {
  const counts = solutions.map(
    (solution) => pairsOutOfPlace({ board, solution }).length
  )

  return counts.length === 0 ? null : Math.min(...counts)
}

/** The fewest moves from a board to solved, each a pair drawn as the nearest solution has it; `null` without one. */
export const shortestLinksWay = (board: LinksBoard): LinksMove[] | null => {
  const solutions = linksSolutionsOf({ board, most: LINKS_MOST_SOLUTIONS })
  const nearest = (solutions ?? [])
    .map((solution) => ({
      pairs: pairsOutOfPlace({ board, solution }),
      solution
    }))
    .toSorted((one, other) => one.pairs.length - other.pairs.length)[0]

  if (nearest === undefined) {
    return null
  }

  return nearest.pairs.map((pair) => ({
    pair,
    path: nearest.solution[pair] ?? []
  }))
}
