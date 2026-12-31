import type { EstimateQuestion } from '@melee/protocol/estimate'

import {
  estimateVerdictsOf,
  pointsForEstimate
} from '@melee/core/estimate/estimate-pay'
import { countedPoints } from '@melee/core/scoring/counted-points'
import { isPerfectPay } from '@melee/core/scoring/perfect-pay'

import type { Room, Round } from '@/domain/room/room'

type EstimateContent = Extract<Round['content'], { kind: 'estimate' }>

export const estimateContent = ({
  question,
  value
}: {
  question: EstimateQuestion
  value: number
}): EstimateContent => ({ guesses: [], kind: 'estimate', question, value })

/**
 * Pays every guess by how far it fell from the truth, before the round is
 * revealed, and rewrites each seat's verdict to match — the number left in a
 * seat's field among them, flagged unsent. A seat that never sent nor typed
 * holds no award, as in any other game, and no speed bonus is paid — rushing
 * an estimate is guessing.
 */
export const payEstimates = (room: Room): void => {
  const round = room.round

  if (round?.content.kind !== 'estimate') {
    return
  }

  const verdicts = estimateVerdictsOf({
    guesses: round.content.guesses,
    truth: round.content.value
  })

  for (const [playerId, verdict] of verdicts) {
    const points = pointsForEstimate(verdict)
    const participant = room.players.get(playerId)
    const attempts = round.attempts.find((entry) => entry.playerId === playerId)

    if (participant !== undefined) {
      participant.score += countedPoints(points)
    }

    if (attempts !== undefined) {
      attempts.verdict = verdict
    }

    round.awards.push({
      isPerfect: isPerfectPay(points),
      isUnsent: attempts?.isUnsent ?? false,
      playerId,
      points,
      scoredAfterMs: null,
      speedBonus: 0,
      verdict
    })
  }
}
