import type { SlidingBoard, SlidingMove } from '@melee/protocol/sliding-blocks'

import {
  frameOf,
  movesOf,
  positionsOf
} from '@melee/core/puzzles/sliding-blocks/board'

/** Whether two boards hold every block on the same cell. */
export const isSameBoard = ({
  one,
  other
}: {
  one: SlidingBoard
  other: SlidingBoard
}): boolean => positionsOf(one).join() === positionsOf(other).join()

/**
 * How far a block may slide each way, in cells: `least` is nought or below,
 * towards the top or the left, `most` nought or above. What a finger dragging
 * it is held inside.
 */
export const slideRangeOf = ({
  block,
  board
}: {
  block: number
  board: SlidingBoard
}): { least: number; most: number } => {
  const bys = movesOf({
    frame: frameOf(board),
    positions: positionsOf(board)
  })
    .filter((move) => move.block === block)
    .map((move) => move.by)

  return { least: Math.min(0, ...bys), most: Math.max(0, ...bys) }
}

/** The move that puts a block back where a move took it from. */
export const undoneMove = (move: SlidingMove): SlidingMove => ({
  block: move.block,
  by: -move.by
})

/** The furthest the marked brick is drawn into the door past the last cell, in cells. */
const DOOR_PULL = 0.6

/**
 * How far a brick dragged `past` pixels beyond the last cell is drawn into the
 * door: as far as the finger at first, giving less the further it goes, never
 * more than `DOOR_PULL` of a cell.
 */
export const pulledIntoDoor = ({
  cell,
  past
}: {
  cell: number
  past: number
}): number => cell * DOOR_PULL * (1 - Math.exp(-past / (cell * DOOR_PULL)))
