import { Result } from '@adrienlcp/result'

import type { PlayerId, RoundId } from '@melee/protocol/identifiers'

import {
  type BuzzRejection,
  findBuzzRejection
} from '@melee/core/round/buzz-eligibility'
import {
  hasJoinedAfterStart,
  isExpectedInRound
} from '@melee/core/round/round-roster'
import {
  burstsAfterMs,
  drawBurst,
  lastSeatIn,
  potAt,
  RUSH_CLIMB_MS
} from '@melee/core/rush/pot'
import { countedPoints } from '@melee/core/scoring/counted-points'
import { isPerfectPay } from '@melee/core/scoring/perfect-pay'

import type { Room, Round } from '@/domain/room/room'
import { touch } from '@/domain/room/room-service'

/** A pot at nothing and a burst drawn: the whole of opening a rush round. */
export const rushContent = (): Round['content'] => ({
  burst: drawBurst(),
  climbMs: RUSH_CLIMB_MS,
  kind: 'rush',
  lastInId: null,
  takes: []
})

type RushContent = Extract<Round['content'], { kind: 'rush' }>

const rushOf = (round: Round | null): RushContent | null =>
  round?.content.kind === 'rush' ? round.content : null

/**
 * How far into the round's own clock the pot bursts, which is where the
 * round ends when no take ends it first.
 */
export const rushOpenPhaseMs = (content: RushContent): number =>
  burstsAfterMs({ burst: content.burst, climbMs: content.climbMs })

/**
 * What a take did: `taken` paid it, `burst` landed on a pot the server
 * already holds as burst — the seat's screen was ahead of the server's, the
 * server owns time, and the seat is still in.
 */
export type RushTakeOutcome = 'burst' | 'taken'

export type RushTakeRejection = BuzzRejection | 'pot_not_climbing'

/** One press per seat, stamped on arrival and paid what the pot held there. */
export const registerRushTake = ({
  now,
  playerId,
  room,
  roundId
}: {
  now: number
  playerId: PlayerId
  room: Room
  roundId: RoundId
}): Result<RushTakeOutcome, RushTakeRejection> => {
  const round = room.round
  const content = rushOf(round)

  if (round === null || content === null) {
    return Result.failure('wrong_phase')
  }

  // Ahead of the phase check, which would say `wrong_phase`: a press during
  // the countdown is a seat that is right about the round and early for it.
  if (room.phase === 'countdown' && roundId === round.id) {
    return Result.failure('pot_not_climbing')
  }

  const rejection = findBuzzRejection({
    claimedRoundId: roundId,
    currentRoundId: round.id,
    hasActiveBuzz: content.takes.some((take) => take.playerId === playerId),
    isLockedOut: false,
    phase: room.phase
  })

  if (rejection !== null) {
    return Result.failure(rejection)
  }

  if (
    hasJoinedAfterStart({
      openedWithPlayerIds: round.openedWithPlayerIds,
      playerId
    })
  ) {
    return Result.failure('joined_mid_round')
  }

  if (round.startsAt === null || now < round.startsAt) {
    return Result.failure('pot_not_climbing')
  }

  const climbedMs = now - round.startsAt

  if (climbedMs >= rushOpenPhaseMs(content)) {
    return Result.success('burst')
  }

  content.takes.push({
    atServerTime: now,
    playerId,
    points: potAt({ climbedMs, climbMs: content.climbMs })
  })
  touch(room, now)

  return Result.success('taken')
}

/**
 * Whether the takes alone end the round: every seat it waits for has taken,
 * or one is left in once every other has. That seat is written down as the
 * last in, who gets nothing.
 */
export const endsOnTakes = (room: Room, now: number): boolean => {
  const round = room.round
  const content = rushOf(round)

  if (round === null || content === null) {
    return false
  }

  const expected = [...room.players.values()]
    .filter((participant) =>
      isExpectedInRound({
        now,
        openedWithPlayerIds: round.openedWithPlayerIds,
        participant
      })
    )
    .map((participant) => participant.id)
  const taken = new Set(content.takes.map((take) => take.playerId))
  const lastIn = lastSeatIn({ expected, taken })

  if (lastIn !== null) {
    content.lastInId = lastIn

    return true
  }

  return expected.length > 0 && expected.every((seat) => taken.has(seat))
}

/**
 * Pays every take what it was stamped at, before the round is revealed. A
 * seat still in when the pot burst, or the last one in, holds no award, the
 * way a seat that never answered holds none in any other game.
 */
export const payRushTakes = (room: Room): void => {
  const round = room.round
  const content = rushOf(round)

  if (round === null || content === null) {
    return
  }

  for (const take of content.takes) {
    const participant = room.players.get(take.playerId)

    if (participant !== undefined) {
      participant.score += countedPoints(take.points)
    }

    round.awards.push({
      isPerfect: isPerfectPay(take.points),
      isUnsent: false,
      playerId: take.playerId,
      points: take.points,
      scoredAfterMs: null,
      speedBonus: 0,
      verdict: { isCorrect: take.points > 0, kind: 'single' }
    })
  }
}
