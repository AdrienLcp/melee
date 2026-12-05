import {
  PUZZLE_BOARD_COUNT,
  PUZZLE_BOARD_SHARES
} from '@melee/protocol/puzzles'
import type { BoardsVerdict } from '@melee/protocol/scoring'

import { paidShare } from '../scoring/round-share'

type Boards = Pick<BoardsVerdict, 'cleared' | 'covered'>

/**
 * A seat's round on the board's scale: the share of every board it cleared,
 * and the board in hand's share by how much of its way the seat covered. All
 * three cleared is the whole round, which the clock then settles.
 */
export const pointsForBoards = ({ cleared, covered }: Boards): number => {
  const clearedShare = PUZZLE_BOARD_SHARES.slice(0, cleared).reduce(
    (sum, share) => sum + share,
    0
  )
  const inHandShare = PUZZLE_BOARD_SHARES[cleared] ?? 0

  return paidShare(clearedShare + inHandShare * covered)
}

/** Whether a seat cleared every board, the only round that banks the whole hundred. */
export const isEveryBoardCleared = ({ cleared }: Boards): boolean =>
  cleared >= PUZZLE_BOARD_COUNT

/**
 * The board the reveal replays for a seat: the one it was stuck on, or for a
 * screen with no board of its own — and a seat that cleared all three — the
 * board the table was stuck on, the earliest fewer than half the seats
 * cleared. The last board when everyone got past them all.
 */
export const replayedBoardOf = ({
  cleared,
  yours
}: {
  /** How many boards each seat the round opened on cleared. */
  cleared: readonly number[]
  /** The reader's own count, `null` without a seat in the round. */
  yours: number | null
}): number => {
  if (yours !== null && yours < PUZZLE_BOARD_COUNT) {
    return yours
  }

  const stuck = Array.from(
    { length: PUZZLE_BOARD_COUNT },
    (_, board) => board
  ).find(
    (board) =>
      cleared.filter((count) => count > board).length * 2 < cleared.length
  )

  return stuck ?? PUZZLE_BOARD_COUNT - 1
}
