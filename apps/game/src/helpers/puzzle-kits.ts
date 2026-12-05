import type { PipesBoard, PipesMove } from '@melee/protocol/pipes'
import type { SlidingBoard, SlidingMove } from '@melee/protocol/sliding-blocks'

import {
  isPipesSolved,
  pressesBetween,
  turned
} from '@melee/core/puzzles/pipes/board'
import { isSolved, slid } from '@melee/core/puzzles/sliding-blocks/board'

import { isSameBoard, undoneMove } from './sliding-play'

/**
 * What a seat's screen and the reveal ask of a puzzle, whatever its board:
 * the move applied, the board solved, two boards told apart, and the moves
 * that take a board back to the deal.
 */
export type PuzzleKit<TBoard, TMove> = {
  isSame: (one: TBoard, other: TBoard) => boolean
  isSolved: (board: TBoard) => boolean
  moved: (play: { board: TBoard; move: TMove }) => TBoard | null
  /** The moves that undo `moves`, in the order they are sent. */
  undoing: (moves: readonly TMove[]) => TMove[]
}

export const SLIDING_KIT: PuzzleKit<SlidingBoard, SlidingMove> = {
  isSame: (one, other) => isSameBoard({ one, other }),
  isSolved,
  moved: slid,
  undoing: (moves) => moves.toReversed().map(undoneMove)
}

/**
 * A press only turns clockwise, so a tile pressed once goes back with three
 * more: each tile turned is sent round to where it was dealt.
 */
export const PIPES_KIT: PuzzleKit<PipesBoard, PipesMove> = {
  isSame: (one, other) => one.tiles.join() === other.tiles.join(),
  isSolved: isPipesSolved,
  moved: turned,
  undoing: (moves) => {
    const presses = new Map<number, number>()

    for (const { tile } of moves) {
      presses.set(tile, (presses.get(tile) ?? 0) + 1)
    }

    return [...presses].flatMap(([tile, count]) =>
      Array.from({ length: (4 - (count % 4)) % 4 }, () => ({ tile }))
    )
  }
}

/** The board after each move of a way, the dealt board first. */
export const boardsAlong = <TBoard, TMove>({
  board,
  kit,
  way
}: {
  board: TBoard
  kit: PuzzleKit<TBoard, TMove>
  way: readonly TMove[]
}): TBoard[] =>
  way.reduce<TBoard[]>(
    (boards, move) => {
      const last = boards.at(-1) ?? board

      boards.push(kit.moved({ board: last, move }) ?? last)

      return boards
    },
    [board]
  )

/** How many quarter turns of a tile lie between its dealt shape and the shape it shows now. */
export const quartersFrom = ({
  dealt,
  shown
}: {
  dealt: number
  shown: number
}): number => pressesBetween({ from: dealt, to: shown }) ?? 0
