import {
  SLIDING_BLOCKS_DOOR_ROW,
  SLIDING_BLOCKS_SIZE,
  type SlidingBlock,
  type SlidingBoard,
  type SlidingMove
} from '@melee/protocol/sliding-blocks'

/**
 * A board split into what never moves — each block's axis, length and the
 * line it lies on — and what does, one number a block: the cell its top or
 * left end stands on along its axis. The solver walks thousands of boards
 * that share the first half, so it only ever copies the second.
 */
export type Frame = {
  axes: readonly SlidingBlock['axis'][]
  lengths: readonly number[]
  /** The row of a block lying on a row, the column of one standing in a column. */
  lines: readonly number[]
}

/** Every block's cell along its axis, in the frame's order. */
export type Positions = readonly number[]

const SIZE = SLIDING_BLOCKS_SIZE

export const frameOf = (board: SlidingBoard): Frame => ({
  axes: board.blocks.map((block) => block.axis),
  lengths: board.blocks.map((block) => block.length),
  lines: board.blocks.map((block) =>
    block.axis === 'row' ? block.row : block.column
  )
})

export const positionsOf = (board: SlidingBoard): number[] =>
  board.blocks.map((block) => (block.axis === 'row' ? block.column : block.row))

export const boardOf = ({
  frame,
  positions
}: {
  frame: Frame
  positions: Positions
}): SlidingBoard => ({
  blocks: frame.axes.map((axis, index) => {
    const line = frame.lines[index] ?? 0
    const position = positions[index] ?? 0
    const length = frame.lengths[index] === 3 ? 3 : 2

    return axis === 'row'
      ? { axis, column: position, length, row: line }
      : { axis, column: line, length, row: position }
  })
})

const cellOf = ({ column, row }: { column: number; row: number }): number =>
  row * SIZE + column

const occupancyOf = ({
  frame,
  positions
}: {
  frame: Frame
  positions: Positions
}): boolean[] => {
  const taken = Array.from({ length: SIZE * SIZE }, () => false)

  frame.axes.forEach((axis, index) => {
    const line = frame.lines[index] ?? 0
    const position = positions[index] ?? 0

    for (let step = 0; step < (frame.lengths[index] ?? 0); step++) {
      taken[
        axis === 'row'
          ? cellOf({ column: position + step, row: line })
          : cellOf({ column: line, row: position + step })
      ] = true
    }
  })

  return taken
}

/**
 * Every move the board allows: each block slid along its axis to every cell
 * it reaches before a block or the edge, either way. Sliding two cells is one
 * move, not two.
 */
export const movesOf = ({
  frame,
  positions
}: {
  frame: Frame
  positions: Positions
}): SlidingMove[] => {
  const taken = occupancyOf({ frame, positions })
  const moves: SlidingMove[] = []

  frame.axes.forEach((axis, block) => {
    const line = frame.lines[block] ?? 0
    const position = positions[block] ?? 0
    const length = frame.lengths[block] ?? 0
    const isFree = (along: number): boolean =>
      !taken[
        axis === 'row'
          ? cellOf({ column: along, row: line })
          : cellOf({ column: line, row: along })
      ]

    for (let along = position - 1; along >= 0 && isFree(along); along--) {
      moves.push({ block, by: along - position })
    }

    for (
      let along = position + length;
      along < SIZE && isFree(along);
      along++
    ) {
      moves.push({ block, by: along - position - length + 1 })
    }
  })

  return moves
}

/** The positions after a move `movesOf` returned: no check, the solver's hot path. */
export const movedPositions = ({
  move,
  positions
}: {
  move: SlidingMove
  positions: Positions
}): number[] =>
  positions.map((position, index) =>
    index === move.block ? position + move.by : position
  )

/** The marked block touches the door: it lies on the door's row and reaches the right edge. */
export const isSolvedAt = ({
  frame,
  positions
}: {
  frame: Frame
  positions: Positions
}): boolean =>
  (positions[0] ?? 0) + (frame.lengths[0] ?? 0) === SIZE &&
  frame.axes[0] === 'row' &&
  frame.lines[0] === SLIDING_BLOCKS_DOOR_ROW

export const isSolved = (board: SlidingBoard): boolean =>
  isSolvedAt({ frame: frameOf(board), positions: positionsOf(board) })

/**
 * The board after a seat's move, or `null` when the board does not allow it:
 * a block that does not exist, or a slide through another block or past the
 * edge. What the server asks of every move a seat sends.
 */
export const slid = ({
  board,
  move
}: {
  board: SlidingBoard
  move: SlidingMove
}): SlidingBoard | null => {
  const frame = frameOf(board)
  const positions = positionsOf(board)
  const isAllowed = movesOf({ frame, positions }).some(
    (allowed) => allowed.block === move.block && allowed.by === move.by
  )

  return isAllowed
    ? boardOf({ frame, positions: movedPositions({ move, positions }) })
    : null
}
