import { PUZZLE_BOARD_SHARES } from '@melee/protocol/puzzles'
import type { BoardsVerdict, Verdict } from '@melee/protocol/scoring'
import type { SlidingBoard, SlidingMove } from '@melee/protocol/sliding-blocks'

import { pointsForBoards } from '@melee/core/puzzles/boards-pay'
import { slid } from '@melee/core/puzzles/sliding-blocks/board'
import { paidShare } from '@melee/core/scoring/round-share'

import { shownPoints } from './shown-points'

/** One board of a seat's round as the reveal prints it. */
export type BoardPay = {
  /** The board's place in the round, from the easy one at nought. */
  board: number
  /** How much of the board is filled in, from nought to one. */
  fill: number
  /** What it paid, in printed points, the clock's share left out. */
  points: number
  state: 'cleared' | 'covered' | 'unopened'
}

export const boardsVerdictOf = (verdict: Verdict): BoardsVerdict | null =>
  verdict.kind === 'boards' ? verdict : null

/**
 * A seat's three boards, each with what it paid: a cleared board its share,
 * the board in hand at the bell its share by the way covered — nought when
 * nothing of it was — and the boards never reached nothing. Each share is
 * scaled to what the round actually paid before the clock, so the three add
 * up to the figure printed beside them, the clock's tenth kept apart.
 */
export const boardPaysOf = ({
  answerPaid,
  verdict
}: {
  /** What the award paid, its speed bonus taken out, in `POINT`s. */
  answerPaid: number
  verdict: BoardsVerdict
}): BoardPay[] => {
  const earned = pointsForBoards(verdict)
  const scale = earned > 0 ? answerPaid / earned : 0
  const paidOf = (share: number): number =>
    shownPoints(paidShare(share) * scale)

  return PUZZLE_BOARD_SHARES.map((share, board) => {
    if (board < verdict.cleared) {
      return { board, fill: 1, points: paidOf(share), state: 'cleared' }
    }

    if (board === verdict.cleared) {
      return {
        board,
        fill: verdict.covered,
        points: paidOf(share * verdict.covered),
        state: 'covered'
      }
    }

    return { board, fill: 0, points: 0, state: 'unopened' }
  })
}

/** The board after each move of a way, the dealt board first. */
export const boardsAlong = ({
  board,
  way
}: {
  board: SlidingBoard
  way: readonly SlidingMove[]
}): SlidingBoard[] =>
  way.reduce<SlidingBoard[]>(
    (boards, move) => {
      const last = boards.at(-1) ?? board

      boards.push(slid({ board: last, move }) ?? last)

      return boards
    },
    [board]
  )
