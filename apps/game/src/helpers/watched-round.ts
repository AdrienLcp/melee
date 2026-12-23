import type { PlayerRoomView } from '@melee/protocol/room'

import { teamOfSeat } from '@melee/core/team/team-board'

/** What a player's view says about whether its seat plays the round or looks on. */
export type SeatInRound = Pick<
  PlayerRoomView,
  'isHostConnected' | 'phase' | 'teams' | 'youId'
> & {
  round: {
    /** `wave` is the pairs board's alone. */
    content: { kind: string; wave?: { count: number } }
    duel: unknown
    joinedAfterStart: boolean
  } | null
  settings: Pick<PlayerRoomView['settings'], 'teams'>
}

/** Whether the seat still owes the room a team it is left to choose. */
export const isPickingTeam = ({
  settings,
  teams,
  youId
}: Pick<SeatInRound, 'settings' | 'teams' | 'youId'>): boolean =>
  settings.teams.kind === 'chosen' &&
  teamOfSeat({ playerId: youId, teams }) === null

/**
 * Whether the seat arrived while the round was in play, and looks on as the
 * room's own screen does: the server refuses everything it could send. The
 * room around a duel, or waiting its wave at a pairs board, is out of the round
 * too, and those games have a screen of their own for it.
 */
export const watchesTheRound = (view: SeatInRound): boolean =>
  view.isHostConnected &&
  (view.phase === 'playing' || view.phase === 'buzzed') &&
  view.round?.joinedAfterStart === true &&
  view.round.duel === null &&
  (view.round.content.wave?.count ?? 1) === 1 &&
  !isPickingTeam(view)
