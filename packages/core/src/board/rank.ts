import { byBetterAnswer } from './answer-order'
import { answerPointsOf } from './answer-points'
import type { BoardStrategyRule } from './board-strategy'

const CASES_BY_PLACE = [3, 2, 1] as const

/** Past the podium, a right answer still walks: it was right, only later. */
const CASES_PAST_THE_PODIUM = 1

/**
 * The round's ranking walks the pawns 3, 2 and 1 cases, and every pawn
 * ranked after them 1. Ranked the way every
 * podium ranks a round — a perfect answer first, then the answer, the clock
 * only between two answers alike (`byBetterAnswer`) — so a tie is two pawns
 * equally right *and* equally quick; a tie shares the better place and the
 * place after it is skipped, as a podium counts.
 *
 * Only a pawn whose answer earned something stands on it: a pawn that
 * answered nothing walks nothing, however few others played. A round's best
 * answer always walks, even short of a case's worth — a black square of nine
 * answers pays three found seventeen points, and the seat that found them won
 * the round. That also leaves out the teams waiting for their turn in a set,
 * paid nothing, so a turn never ranks one team against teams that never
 * played it.
 */
export const rank: BoardStrategyRule = (results) => {
  const contenders = results.filter((result) => answerPointsOf(result) > 0)

  return results.map((result) => {
    const place = contenders.filter(
      (other) => byBetterAnswer(other, result) < 0
    ).length

    return {
      cases: contenders.includes(result)
        ? (CASES_BY_PLACE[place] ?? CASES_PAST_THE_PODIUM)
        : 0,
      pawnId: result.pawnId
    }
  })
}
