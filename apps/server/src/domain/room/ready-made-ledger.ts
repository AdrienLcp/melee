import type { ModeSettings, RoomSettings } from '@melee/protocol/room'

import {
  type ReadyMadeLineUpId,
  readyMadeOfSettings
} from '@melee/core/room/ready-made-line-ups'

/**
 * The ready-made line-up a table loaded, for its row in `tables`, and whether
 * the host changed anything of it since. `loaded` is the settings as the
 * frame that put the room on it left them, and `chosen` what of them the
 * line-up answers, written to compare; `modes` is each entry's
 * mode as it was first set, since an entry nobody set takes one as it is first
 * drawn, which is no change of the host's.
 */
export type LedgerReadyMade = {
  chosen: string
  id: ReadyMadeLineUpId
  isChanged: boolean
  loaded: RoomSettings
  modes: (ModeSettings | null)[]
}

/** The settings a ready-made line-up answers, written so two compare as text. */
const chosenOf = (settings: RoomSettings): string =>
  JSON.stringify([
    settings.lineUp,
    settings.lineUpDeals,
    settings.lineUpTours,
    settings.roundCount,
    settings.board,
    settings.isFamilyFriendly,
    settings.paysForSpeed,
    settings.drawsEveryRound,
    settings.repeatsRunningOrder
  ])

const modesChange = ({
  held,
  sent
}: {
  held: (ModeSettings | null)[]
  sent: (ModeSettings | null)[]
}): boolean =>
  sent.some((mode, at) => {
    const first = held[at] ?? null

    return (
      first !== null &&
      mode !== null &&
      JSON.stringify(first) !== JSON.stringify(mode)
    )
  })

/**
 * The ledger's ready-made once the host's settings are written. Another
 * ready-made line-up loaded starts over; any setting moved after one, games
 * added or taken out included, marks it changed for the rest of the table.
 */
export const readyMadeFollowed = ({
  held,
  settings
}: {
  held: LedgerReadyMade | null
  settings: RoomSettings
}): LedgerReadyMade | null => {
  const id = readyMadeOfSettings(settings)
  const chosen = chosenOf(settings)

  if (id !== null && (held === null || held.id !== id)) {
    return {
      chosen,
      id,
      isChanged: false,
      loaded: settings,
      modes: settings.lineUpModes
    }
  }

  if (held === null) {
    return null
  }

  return {
    ...held,
    isChanged:
      held.isChanged ||
      id === null ||
      chosen !== held.chosen ||
      modesChange({ held: held.modes, sent: settings.lineUpModes }),
    modes: settings.lineUpModes.map((mode, at) => held.modes[at] ?? mode)
  }
}
