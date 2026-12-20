import type { PipesBoard, PipesMove } from '@melee/protocol/pipes'
import type { SlidingBoard, SlidingMove } from '@melee/protocol/sliding-blocks'
import type {
  SlidingTilesBoard,
  SlidingTilesMove
} from '@melee/protocol/sliding-tiles'
import type { TilingBoard, TilingMove } from '@melee/protocol/tiling'

import {
  isPipesSolved,
  pressesBetween,
  turned
} from '@melee/core/puzzles/pipes/board'
import { isSolved, slid } from '@melee/core/puzzles/sliding-blocks/board'
import {
  holeOf,
  isSlidingTilesSolved,
  tilesShiftedOn
} from '@melee/core/puzzles/sliding-tiles/board'
import {
  coveredByPiece,
  isTilingSolved,
  tilingMoved
} from '@melee/core/puzzles/tiling/board'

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
  /** The moves that take the board back to `start` after `moves` were made on it, in the order they are sent. */
  undoing: (play: { moves: readonly TMove[]; start: TBoard }) => TMove[]
}

/**
 * Whether a seat drops the board in hand for the server's. The server sends a
 * seat's board only when it clears one or refuses a move, so the board in hand
 * is ahead of it most of the time, and that alone says nothing. It is taken
 * back when the server refused a move of this seat since it was taken — every
 * move behind a lost one is refused too, as it names the wrong step — when it
 * is none this screen stood on, and when the board in hand is solved once its
 * card is down: a solve the server never counted, which no move leaves.
 */
export const takesServedBack = <TBoard, TMove>({
  boards,
  kit,
  refused,
  served
}: {
  /** Every board this screen stood on since it took this one. */
  boards: readonly TBoard[]
  kit: PuzzleKit<TBoard, TMove>
  /** The server's count of this seat's refused moves when the board was taken, and now. */
  refused: { seen: number; served: number }
  served: TBoard
}): boolean => {
  const inHand = boards.at(-1)

  return (
    refused.served !== refused.seen ||
    inHand === undefined ||
    kit.isSolved(inHand) ||
    !boards.some((board) => kit.isSame(board, served))
  )
}

export const SLIDING_KIT: PuzzleKit<SlidingBoard, SlidingMove> = {
  isSame: (one, other) => isSameBoard({ one, other }),
  isSolved,
  moved: slid,
  undoing: ({ moves }) => moves.toReversed().map(undoneMove)
}

/**
 * A press only turns clockwise, so a tile pressed once goes back with three
 * more: each tile turned is sent round to where it was dealt.
 */
export const PIPES_KIT: PuzzleKit<PipesBoard, PipesMove> = {
  isSame: (one, other) => one.tiles.join() === other.tiles.join(),
  isSolved: isPipesSolved,
  moved: turned,
  undoing: ({ moves }) => {
    const presses = new Map<number, number>()

    for (const { tile } of moves) {
      presses.set(tile, (presses.get(tile) ?? 0) + 1)
    }

    return [...presses].flatMap(([tile, count]) =>
      Array.from({ length: (4 - (count % 4)) % 4 }, () => ({ tile }))
    )
  }
}

/**
 * A piece laid where the start had it goes back there; first every piece the
 * start does not have where it lies now is sent to the tray, so laying the
 * others sends nothing back.
 */
export const TILING_KIT: PuzzleKit<TilingBoard, TilingMove> = {
  isSame: (one, other) =>
    JSON.stringify(one.pieces.map((piece) => piece.at)) ===
    JSON.stringify(other.pieces.map((piece) => piece.at)),
  isSolved: isTilingSolved,
  moved: tilingMoved,
  undoing: ({ moves, start }) => {
    const end = boardsAlong({ board: start, kit: TILING_KIT, way: moves }).at(
      -1
    )

    if (end === undefined) {
      return []
    }

    const wanted = coveredByPiece(start)
    const now = coveredByPiece(end)
    const astray = now.flatMap((cells, piece) =>
      cells !== null && cells.join() !== wanted[piece]?.join()
        ? [{ at: null, piece }]
        : []
    )
    const back = start.pieces.flatMap((piece, index) =>
      piece.at !== null && wanted[index]?.join() !== now[index]?.join()
        ? [{ at: piece.at, piece: index }]
        : []
    )

    return [...astray, ...back]
  }
}

/**
 * A slide is undone by sliding the piece back from where the hole was before
 * it: the moves taken back last first, each pressing the cell the hole left.
 */
export const SLIDING_TILES_KIT: PuzzleKit<SlidingTilesBoard, SlidingTilesMove> =
  {
    isSame: (one, other) => one.tiles.join() === other.tiles.join(),
    isSolved: isSlidingTilesSolved,
    moved: tilesShiftedOn,
    undoing: ({ moves, start }) =>
      boardsAlong({ board: start, kit: SLIDING_TILES_KIT, way: moves })
        .slice(0, moves.length)
        .map((board) => ({ cell: holeOf(board.tiles) }))
        .toReversed()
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
