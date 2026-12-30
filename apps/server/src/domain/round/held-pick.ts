import { pickedChoiceIndexOf } from '@melee/protocol/picked-choice'

import { whatTheRoomNames } from '@melee/core/blindtest/typed-answer'

import type { PlayerAttempts, Round } from '@/domain/room/room'

/**
 * Whether a seat's answer this round is a pick among candidates, which it may
 * change until the round closes. A cash line of a `staked` round is typed, and
 * a five-clues pick is held on its content until its clue closes, so neither is
 * one.
 */
export const isHeldPick = ({
  attempts,
  round
}: {
  attempts: PlayerAttempts
  round: Round
}): boolean => {
  if (round.content.kind === 'fiveclues') {
    return false
  }

  const stake = round.stakes.get(attempts.playerId)

  return (
    round.mode.kind === 'choice' ||
    (round.mode.kind === 'staked' && stake !== undefined && stake !== 'cash')
  )
}

/** The place among the round's four of the candidate an attempt recorded, or `null` when it names none. */
export const pickedIndexIn = ({
  attempts,
  content
}: {
  attempts: PlayerAttempts
  content: Round['content']
}): number | null => {
  const said = attempts.landed.at(-1) ?? attempts.lastMiss

  if (said === null) {
    return null
  }

  if (content.kind !== 'blindtest') {
    return pickedChoiceIndexOf(said)
  }

  const index = content.choices.findIndex(
    (choice) => said === `${whatTheRoomNames(choice)} — ${choice.artist}`
  )

  return index === -1 ? null : index
}
