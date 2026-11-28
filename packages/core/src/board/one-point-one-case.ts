import { POINTS_PER_CASE } from '@melee/protocol/board'

import { answerPointsOf } from './answer-points'
import type { BoardStrategyRule, PawnRoundResult } from './board-strategy'

/** The top step, which only a perfect answer walks. */
export const PERFECT_ANSWER_CASES = 3

/** As far as an answer short of perfect walks, however near it came. */
export const IMPERFECT_ANSWER_CASES = 2

const casesEarned = (result: PawnRoundResult): number => {
  const answer = answerPointsOf(result)

  return answer > 0
    ? Math.min(
        IMPERFECT_ANSWER_CASES,
        Math.max(1, Math.floor(answer / POINTS_PER_CASE))
      )
    : 0
}

/**
 * The one imperfect answer that beat every other imperfect one, or `null` when
 * two share the best — a round's best answer is a round won, even where
 * nobody came near the whole of it.
 */
const loneBestImperfect = (
  results: readonly PawnRoundResult[]
): PawnRoundResult | null => {
  const imperfect = results.filter(
    (result) => !result.isPerfect && answerPointsOf(result) > 0
  )
  const best = Math.max(...imperfect.map(answerPointsOf))
  const atTheTop = imperfect.filter((result) => answerPointsOf(result) === best)

  return atTheTop.length === 1 ? (atTheTop[0] ?? null) : null
}

/**
 * A perfect answer walks three cases; any other one a case for every whole
 * `POINTS_PER_CASE` its answer earned, floored, and two at most — so a colour
 * a shade off, a pin just short or an order with one pair swapped never lands
 * level with the answer that was right.
 *
 * An answer that earned anything walks at least one, and the lone best of the
 * imperfect ones a case more: a black square of nine answers pays three found
 * seventeen points, and a round won must never walk nobody.
 *
 * The clock's share is left out, because it would walk one of two pawns that
 * answered alike a case further for being quicker.
 */
export const onePointOneCase: BoardStrategyRule = (results) => {
  const best = loneBestImperfect(results)

  return results.map((result) => ({
    cases: result.isPerfect
      ? PERFECT_ANSWER_CASES
      : Math.min(
          IMPERFECT_ANSWER_CASES,
          casesEarned(result) + (result === best ? 1 : 0)
        ),
    pawnId: result.pawnId
  }))
}
