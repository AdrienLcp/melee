import type { OneStrokeBoard, OneStrokeMove } from '@melee/protocol/one-stroke'

/** The line between two dots as the board lists it, the lower dot first. */
export const lineBetween = ({
  from,
  to
}: {
  from: number
  to: number
}): readonly [number, number] => (from < to ? [from, to] : [to, from])

/** The index of the figure's line between two dots, or `-1` when the figure has none. */
export const lineIndexOf = ({
  board,
  from,
  to
}: {
  board: Pick<OneStrokeBoard, 'lines'>
  from: number
  to: number
}): number => {
  const [low, high] = lineBetween({ from, to })

  return board.lines.findIndex(([one, other]) => one === low && other === high)
}

/** The lines a stroke went over, by their index in the figure. */
export const drawnLines = ({
  lines,
  stroke
}: {
  lines: OneStrokeBoard['lines']
  stroke: readonly number[]
}): Set<number> => {
  const drawn = new Set<number>()

  for (let step = 1; step < stroke.length; step++) {
    drawn.add(
      lineIndexOf({
        board: { lines },
        from: stroke[step - 1] ?? -1,
        to: stroke[step] ?? -1
      })
    )
  }

  return drawn
}

/** Every dot some line of the figure ends on: the dots drawn, the rest of the lattice left out. */
export const dotsOf = (board: Pick<OneStrokeBoard, 'lines'>): number[] =>
  [...new Set(board.lines.flat())].toSorted((one, other) => one - other)

/**
 * The board after a move, or `null` when it does not allow it: the pen set
 * down on a dot of the figure when the stroke is empty, drawn along a line of
 * the figure from the stroke's end that the stroke has not gone over yet, or
 * the last line rubbed out.
 */
export const strokeMoved = ({
  board,
  move
}: {
  board: OneStrokeBoard
  move: OneStrokeMove
}): OneStrokeBoard | null => {
  const { stroke } = board

  if (move.to === null) {
    return stroke.length === 0
      ? null
      : { ...board, stroke: stroke.slice(0, -1) }
  }

  const end = stroke.at(-1)

  if (end === undefined) {
    return board.lines.some((line) => line.includes(move.to ?? -1))
      ? { ...board, stroke: [move.to] }
      : null
  }

  const line = lineIndexOf({ board, from: end, to: move.to })

  if (line === -1 || drawnLines(board).has(line)) {
    return null
  }

  return { ...board, stroke: [...stroke, move.to] }
}

/** Solved once the stroke has gone over every line, each once. */
export const isOneStrokeSolved = (board: OneStrokeBoard): boolean =>
  board.stroke.length === board.lines.length + 1 &&
  drawnLines(board).size === board.lines.length
