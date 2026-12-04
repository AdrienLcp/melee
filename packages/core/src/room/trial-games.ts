import {
  type GameKind,
  type OpenableGame,
  openableGames,
  trialGames
} from '@melee/protocol/game'
import type { RoomSettings } from '@melee/protocol/room'

const trialGameList: readonly GameKind[] = trialGames

/**
 * Whether any game is on trial. Read off the widened list, so the test still
 * stands between two trial games, when the list is empty.
 */
export const hasGamesOnTrial = trialGameList.length > 0

/** Whether `game` is on trial: served only where the `TRIAL_GAMES` switch is on. */
export const isTrialGame = (game: GameKind): boolean =>
  trialGameList.includes(game)

/** Whether a room may be opened on this game: one on the shelf, or one on trial. */
export const isOpenableGame = (value: string): value is OpenableGame =>
  openableGames.some((game) => game === value)

/** Every game a settings frame names: the one it plays, and each entry of its line-up. */
export const gamesOfSettings = (
  settings: Pick<RoomSettings, 'game' | 'lineUp'>
): readonly GameKind[] => [
  ...(settings.game === null ? [] : [settings.game.kind]),
  ...settings.lineUp.map((entry) => entry.kind)
]

/**
 * Whether a deployment refuses `games`: one of them on trial while its switch
 * is off. The server asks it wherever a game can arrive — the create-room
 * request and every settings frame — so production never deals one.
 */
export const refusesTrialGames = ({
  games,
  offersTrialGames
}: {
  games: readonly GameKind[]
  offersTrialGames: boolean
}): boolean => !offersTrialGames && games.some(isTrialGame)
