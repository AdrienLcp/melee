import type { PlayerId } from '@melee/protocol/identifiers'

import { isStillExpected } from '../room/seat-presence'

type RoundParticipant = {
  disconnectedAt: number | null
  id: PlayerId
  isConnected: boolean
}

/**
 * Who a round opened on, stamped when its clip starts rather than when it is
 * created: the countdown is three seconds of a screen saying "get ready", and a
 * player who lands inside it is in the round. `null` until then, which is what
 * makes nobody a latecomer before there is anything to be late for.
 */
export type RoundRoster = ReadonlySet<PlayerId> | null

/**
 * Whether this client arrived after the round was under way. It keeps its seat
 * and is never waited for by this round; whether it may still answer it is the
 * game's to say (`takesLateAnswers`).
 */
export const hasJoinedAfterStart = ({
  openedWithPlayerIds,
  playerId
}: {
  openedWithPlayerIds: RoundRoster
  playerId: PlayerId
}): boolean =>
  openedWithPlayerIds !== null && !openedWithPlayerIds.has(playerId)

/**
 * The players a round owes an answer to, in seat order: everyone while the
 * countdown runs, and only the seats it opened on once its clip has started.
 */
export const playersOfRound = <Player extends { id: PlayerId }>({
  openedWithPlayerIds,
  players
}: {
  openedWithPlayerIds: readonly PlayerId[] | null
  players: readonly Player[]
}): Player[] =>
  openedWithPlayerIds === null
    ? [...players]
    : players.filter((player) => openedWithPlayerIds.includes(player.id))

/**
 * Whether the round should still wait for this player before closing a phase
 * everybody else has finished: the conjunction of having been in it when it
 * opened and of the seat still being held.
 */
export const isExpectedInRound = ({
  now,
  openedWithPlayerIds,
  participant
}: {
  now: number
  openedWithPlayerIds: RoundRoster
  participant: RoundParticipant
}): boolean =>
  !hasJoinedAfterStart({ openedWithPlayerIds, playerId: participant.id }) &&
  isStillExpected(participant, now)
