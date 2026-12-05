import type { LinksBoard, LinksMove } from '@melee/protocol/links'

/** Whether two cells of a board share a side. */
export const areNeighbours = ({
  one,
  other,
  size
}: {
  one: number
  other: number
  size: number
}): boolean => {
  const rows = Math.abs(Math.floor(one / size) - Math.floor(other / size))
  const columns = Math.abs((one % size) - (other % size))

  return rows + columns === 1
}

/** The cells sharing a side with a cell, in reading order. */
export const neighboursOf = ({
  cell,
  size
}: {
  cell: number
  size: number
}): number[] => {
  const row = Math.floor(cell / size)
  const column = cell % size
  const next: number[] = []

  if (row > 0) {
    next.push(cell - size)
  }

  if (column > 0) {
    next.push(cell - 1)
  }

  if (column < size - 1) {
    next.push(cell + 1)
  }

  if (row < size - 1) {
    next.push(cell + size)
  }

  return next
}

/** A pair's path read from its first dot, whichever dot it was drawn from. */
export const pathFromFirstDot = ({
  ends,
  path
}: {
  ends: readonly [number, number]
  path: readonly number[]
}): number[] => (path[0] === ends[0] ? [...path] : path.toReversed())

/** Whether a path joins both dots of its pair. */
export const isPathJoined = ({
  ends,
  path
}: {
  ends: readonly [number, number]
  path: readonly number[]
}): boolean =>
  path.length >= 2 &&
  ends.includes(path[0] ?? -1) &&
  ends.includes(path.at(-1) ?? -1) &&
  path[0] !== path.at(-1)

/**
 * The board after a move, or `null` when it does not allow it. The path
 * starts on one of the pair's dots, steps from cell to neighbouring cell,
 * never comes back on itself, never crosses another pair's dot, and stops on
 * its own other dot if it reaches it. Every other path it crosses is cut
 * short of the first cell they share. A path of one cell or none rubs the
 * pair's out.
 */
export const linksMoved = ({
  board,
  move
}: {
  board: LinksBoard
  move: LinksMove
}): LinksBoard | null => {
  const ends = board.ends[move.pair]

  if (ends === undefined) {
    return null
  }

  if (move.path.length <= 1) {
    if (move.path.length === 1 && !ends.includes(move.path[0] ?? -1)) {
      return null
    }

    return {
      ...board,
      paths: board.paths.map((path, pair) => (pair === move.pair ? [] : path))
    }
  }

  const [first] = move.path
  const other = first === ends[0] ? ends[1] : ends[0]
  const dots = new Set(board.ends.flat())
  const crossed = new Set(move.path)

  if (first === undefined || !ends.includes(first)) {
    return null
  }

  const isLegal =
    crossed.size === move.path.length &&
    move.path.every((cell, step) => {
      const before = move.path[step - 1]

      if (
        before !== undefined &&
        !areNeighbours({ one: before, other: cell, size: board.size })
      ) {
        return false
      }

      if (step === 0) {
        return true
      }

      return cell === other
        ? step === move.path.length - 1
        : !dots.has(cell) && cell < board.size * board.size
    })

  if (!isLegal) {
    return null
  }

  return {
    ...board,
    paths: board.paths.map((path, pair) => {
      if (pair === move.pair) {
        return [...move.path]
      }

      const cut = path.findIndex((cell) => crossed.has(cell))
      const kept = cut === -1 ? path : path.slice(0, cut)

      return kept.length < 2 ? [] : kept
    })
  }
}

/** Solved once every path joins its two dots and the paths cover every cell. */
export const isLinksSolved = (board: LinksBoard): boolean => {
  const covered = new Set(board.paths.flat())

  return (
    board.paths.every((path, pair) =>
      isPathJoined({ ends: board.ends[pair] ?? [-1, -1], path })
    ) &&
    covered.size === board.size * board.size &&
    board.paths.flat().length === covered.size
  )
}
