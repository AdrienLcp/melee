import type { PlayerId } from '@melee/protocol/identifiers'
import type { Award } from '@melee/protocol/scoring'

import { byBetterAnswer } from '@melee/core/board/answer-order'
import { answerPointsOf } from '@melee/core/board/answer-points'
import { roundPlacingOf } from '@melee/core/scoring/scoreboard'

/**
 * How many of a round's scorers its podium shows before the answer chips get
 * any room: a seat whose answer is there needs no line in the tally.
 */
export const PODIUM_PLACES = 3

/**
 * The most rows a podium draws in a panel that grows with them, where no
 * height says when to stop.
 */
export const PODIUM_MOST_ROWS = 5

/**
 * The seats a round paid, best first. On a track the round ranks on the
 * answer, never on the squares walked: the finish stops a perfect answer one
 * square from home at +1, beside a near one that walked +1 honestly, and the
 * clock only parts two answers alike. On points, on what the round paid.
 */
export const roundScorers = ({
  awards,
  isOnTrack
}: {
  awards: readonly Award[]
  isOnTrack: boolean
}): Award[] =>
  awards
    .filter((award) =>
      isOnTrack ? answerPointsOf(award) > 0 : award.points > 0
    )
    .toSorted((left, right) =>
      isOnTrack ? byBetterAnswer(left, right) : right.points - left.points
    )

/**
 * Where the round alone placed a seat among those it paid, ranked the way
 * `roundScorers` orders them; `null` for a seat it paid nothing.
 */
export const roundPlaceOf = ({
  awards,
  isOnTrack,
  playerId
}: {
  awards: readonly Award[]
  isOnTrack: boolean
  playerId: PlayerId
}): number | null => {
  if (!isOnTrack) {
    return roundPlacingOf({ awards, playerId })
  }

  const scorers = roundScorers({ awards, isOnTrack })
  const yours = scorers.find((award) => award.playerId === playerId)

  return yours === undefined
    ? null
    : 1 + scorers.filter((other) => byBetterAnswer(other, yours) < 0).length
}
