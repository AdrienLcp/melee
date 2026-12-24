import {
  readStoredText,
  removeStored,
  writeStoredText
} from '@adrienlcp/safe-storage'

import type { ConnectionRole } from '@melee/protocol/client-message'
import type { RoomCode } from '@melee/protocol/identifiers'

export const OWN_SOUND_KEY = 'melee:own-sound'

type Table = { role: ConnectionRole; roomCode: RoomCode }

const nameOf = ({ role, roomCode }: Table): string => `${role}:${roomCode}`

const mutedNameOf = (table: Table): string => `${nameOf(table)}:off`

/**
 * What this screen's owner chose at this table, `null` while it follows the
 * room. One table alone is remembered: a device is at one at a time.
 */
export const readOwnSound = (table: Table): boolean | null => {
  const stored = readStoredText(OWN_SOUND_KEY)

  if (stored.status !== 'success') {
    return null
  }

  if (stored.data === nameOf(table)) {
    return true
  }

  return stored.data === mutedNameOf(table) ? false : null
}

export const writeOwnSound = ({
  isOn,
  ...table
}: Table & { isOn: boolean | null }): void => {
  if (isOn === null) {
    removeStored(OWN_SOUND_KEY)
  } else {
    writeStoredText({
      key: OWN_SOUND_KEY,
      text: isOn ? nameOf(table) : mutedNameOf(table)
    })
  }
}
