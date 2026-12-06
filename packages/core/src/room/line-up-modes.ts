import type { GameSettings } from '@melee/protocol/game'
import type { ModeSettings, RoomSettings } from '@melee/protocol/room'

import { isPlayableWithTeams } from './game-capabilities'
import { offersAnswerMode } from './game-modes'

/** How each entry of `lineUp` is answered, `null` where nobody set it or `modes` is short. */
export const modesOf = ({
  lineUp,
  modes
}: {
  lineUp: readonly GameSettings[]
  modes: readonly (ModeSettings | null)[]
}): (ModeSettings | null)[] => lineUp.map((_entry, at) => modes[at] ?? null)

/**
 * The mode the host set the entry `at` to, or `null` when nobody did — or
 * when its game no longer offers it, or the teams can no longer play it: a
 * spoken black square set ahead, then the teams turned off.
 */
export const setModeOf = ({
  at,
  settings
}: {
  at: number
  settings: RoomSettings
}): ModeSettings | null => {
  const entry = settings.lineUp[at]
  const mode = settings.lineUpModes[at] ?? null

  return entry !== undefined &&
    mode !== null &&
    offersAnswerMode({ game: entry, mode: mode.kind }) &&
    isPlayableWithTeams({ mode: mode.kind, teams: settings.teams })
    ? mode
    : null
}

/** Whether there are no more modes than entries. */
export const modesHold = ({
  lineUp,
  modes
}: {
  lineUp: readonly GameSettings[]
  modes: readonly (ModeSettings | null)[]
}): boolean => modes.length <= lineUp.length

/**
 * The settings with the entry `at` answered on `mode`, or as they were when
 * there is no such entry. The entry the next round is on is set through
 * `mode`, which the server writes back over it on every frame.
 */
export const withEntryMode = ({
  at,
  mode,
  settings
}: {
  at: number
  mode: ModeSettings
  settings: RoomSettings
}): RoomSettings => {
  if (at >= settings.lineUp.length) {
    return settings
  }

  const lineUpModes = modesOf({
    lineUp: settings.lineUp,
    modes: settings.lineUpModes
  }).with(at, mode)

  return at === settings.lineUpAt
    ? { ...settings, lineUpModes, mode }
    : { ...settings, lineUpModes }
}
