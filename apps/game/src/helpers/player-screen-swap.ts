import type { PlayerRoomView } from '@melee/protocol/room'

import {
  closesTheSheets,
  replacesTheStage,
  type SheetsOnScreen,
  type ViewLanding
} from '@/helpers/stage-replacement'
import { type SeatInRound, watchesTheRound } from '@/helpers/watched-round'

type PlayerScreen = Pick<PlayerRoomView, 'isPaused'> &
  SeatInRound &
  SheetsOnScreen

const LEFT_AS_A_WHOLE: ReadonlySet<PlayerRoomView['phase']> = new Set([
  'finished',
  'lobby',
  'revealed'
])

const ARRIVED_AT_AS_A_WHOLE: ReadonlySet<PlayerRoomView['phase']> = new Set([
  'finished',
  'revealed'
])

/**
 * What swaps a player's screen as one screen replacing another: the lobby,
 * the reveal and the final board leaving, the reveal and the final board
 * arriving, and the round
 * frozen — paused, or its host gone — and Petit Bac's sheet giving way to its
 * vote, since nothing is pressed on what any of them gives way to. Never the floor changing hands, nor a freeze lifted:
 * the transition holds every press for its length, and the race reopens the
 * moment either happens. The reveal and the final board say the host left on
 * their own, with a card opening at their top over what stays readable.
 */
export const swapsThePlayerScreen = ({
  from,
  to
}: {
  from: PlayerScreen | null
  to: PlayerScreen
}): boolean => {
  if (from === null) {
    return false
  }

  if (from.phase !== to.phase) {
    return (
      LEFT_AS_A_WHOLE.has(from.phase) || ARRIVED_AT_AS_A_WHOLE.has(to.phase)
    )
  }

  return (
    closesTheSheets({ from, to }) ||
    (!from.isPaused && to.isPaused) ||
    (from.isHostConnected &&
      !to.isHostConnected &&
      !ARRIVED_AT_AS_A_WHOLE.has(to.phase))
  )
}

const countsTheRoundIn = ({
  from,
  to
}: {
  from: PlayerScreen | null
  to: PlayerScreen
}): boolean => from?.phase === 'countdown' && to.phase === 'playing'

/**
 * A round looked on at swaps wherever the wall's stage does, and as it takes
 * the place of a card — the host come back, a team picked: nothing on it is
 * pressed, so there is no press to hold.
 */
const swapsTheWatchedRound = ({
  from,
  to
}: {
  from: PlayerScreen | null
  to: PlayerScreen
}): boolean =>
  from !== null &&
  watchesTheRound(to) &&
  (!watchesTheRound(from) || replacesTheStage({ from, to }))

/**
 * How a snapshot lands on a player's screen: swapped where
 * `swapsThePlayerScreen` says, faded over where the countdown gives way to the
 * round it counted in — whose first press a swap would hold — and drawn as it
 * comes everywhere else.
 */
export const playerScreenLanding = (change: {
  from: PlayerScreen | null
  to: PlayerScreen
}): ViewLanding => {
  if (swapsThePlayerScreen(change) || swapsTheWatchedRound(change)) {
    return 'swapped'
  }

  return countsTheRoundIn(change) ? 'faded-over' : 'drawn'
}
