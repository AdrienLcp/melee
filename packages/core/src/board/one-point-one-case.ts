import { POINTS_PER_CASE, TRACK_TIE_WINDOW_MS } from '@melee/protocol/board'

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
 * nobody came near the whole of it. A right answer that bought help is not
 * near-missed but cheaper by choice, and lifted it would walk a duo as far as
 * a square.
 */
const loneBestImperfect = (
  results: readonly PawnRoundResult[]
): PawnRoundResult | null => {
  const imperfect = results.filter(
    (result) =>
      !result.isPerfect &&
      result.tookHelp !== true &&
      answerPointsOf(result) > 0
  )
  const best = Math.max(...imperfect.map(answerPointsOf))
  const atTheTop = imperfect.filter((result) => answerPointsOf(result) === best)

  return atTheTop.length === 1 ? (atTheTop[0] ?? null) : null
}

/**
 * The first perfect answer, when it reached the server more than
 * `TRACK_TIE_WINDOW_MS` before the next perfect one, or `null`: a lone perfect
 * answer has nobody to be quicker than, and two inside the window are level.
 */
const clearlyFirstPerfect = (
  results: readonly PawnRoundResult[]
): PawnRoundResult | null => {
  const [first, second] = results
    .filter((result) => result.isPerfect && result.scoredAfterMs !== null)
    .toSorted(
      (left, right) => (left.scoredAfterMs ?? 0) - (right.scoredAfterMs ?? 0)
    )

  return first !== undefined &&
    second !== undefined &&
    (second.scoredAfterMs ?? 0) - (first.scoredAfterMs ?? 0) >
      TRACK_TIE_WINDOW_MS
    ? first
    : null
}

/**
 * A perfect answer walks three cases, and the clearly quickest of two or more
 * a case further — the only case the clock ever walks, a third of what being
 * right is worth, and none in a room that does not pay for speed. Any other
 * answer walks a case for every whole `POINTS_PER_CASE` it earned, floored,
 * and two at most — so a colour
 * a shade off, a pin just short or an order with one pair swapped never lands
 * level with the answer that was right.
 *
 * An answer that earned anything walks at least one, and the lone best of the
 * imperfect ones a case more: a black square of nine answers pays three found
 * seventeen points, and a round won must never walk nobody.
 *
 * The clock's share is otherwise left out: an imperfect answer never races,
 * and two perfect ones a breath apart walk alike.
 */
export const onePointOneCase: BoardStrategyRule = (results) => {
  const best = loneBestImperfect(results)
  const quickest = clearlyFirstPerfect(results)

  return results.map((result) => ({
    cases: result.isPerfect
      ? PERFECT_ANSWER_CASES + (result === quickest ? 1 : 0)
      : Math.min(
          IMPERFECT_ANSWER_CASES,
          casesEarned(result) + (result === best ? 1 : 0)
        ),
    pawnId: result.pawnId
  }))
}
