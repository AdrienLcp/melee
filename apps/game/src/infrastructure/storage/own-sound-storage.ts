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

/** One table alone is remembered: a device is at one at a time. */
export const readOwnSound = (table: Table): boolean => {
  const stored = readStoredText(OWN_SOUND_KEY)

  return stored.status === 'success' && stored.data === nameOf(table)
}

export const writeOwnSound = ({
  isOn,
  ...table
}: Table & { isOn: boolean }): void => {
  if (isOn) {
    writeStoredText({ key: OWN_SOUND_KEY, text: nameOf(table) })
  } else {
    removeStored(OWN_SOUND_KEY)
  }
}
