import type { ProtocolErrorCode } from '@melee/protocol/error-code'

import type { Room, Round, SeatRefusal } from '@/domain/room/room'

/** What a round that has refused nothing holds. */
export const noRefusals = (): Round['refusals'] => ({
  host_away: 0,
  joined_mid_round: 0,
  room_paused: 0
})

const isSeatRefusal = (code: ProtocolErrorCode): code is SeatRefusal =>
  code === 'host_away' || code === 'joined_mid_round' || code === 'room_paused'

/**
 * Counts a refusal on the round in play. `false` when nothing was counted: a
 * code of another kind, no round, or a round whose reveal has already written
 * its line.
 */
export const countRefusal = (room: Room, code: ProtocolErrorCode): boolean => {
  const round = room.round

  if (round === null || round.revealed || !isSeatRefusal(code)) {
    return false
  }

  round.refusals[code] += 1

  return true
}
