import type { RoomSettings } from '@melee/protocol/room'

import { readyMadeOfSettings } from '@melee/core/room/ready-made-line-ups'

import type { Translate } from '@/presentation/i18n/translation'

/**
 * What a line-up of several games is called: the name its host kept it under,
 * else the ready-made partie the room still plays, read off its settings,
 * else a plain custom one. `null` for a table of one game, which is called by
 * that game.
 */
export const partieNameOf = ({
  settings,
  translate
}: {
  settings: RoomSettings
  translate: Translate
}): string | null => {
  if (settings.lineUp.length < 2) {
    return null
  }

  if (settings.lineUpName !== null) {
    return settings.lineUpName
  }

  const readyMade = readyMadeOfSettings(settings)

  return readyMade === null
    ? translate('readyMade.custom')
    : translate(`readyMade.lineUps.${readyMade}.name`)
}
