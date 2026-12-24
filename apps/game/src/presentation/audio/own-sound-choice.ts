import { useState } from 'react'

import type { ConnectionRole } from '@melee/protocol/client-message'
import type { RoomCode } from '@melee/protocol/identifiers'

import {
  readOwnSound,
  writeOwnSound
} from '@/infrastructure/storage/own-sound-storage'

/**
 * Whether the person at this screen asked it for the sound, off until they do
 * and kept for this table: the next one is likely played around a speaker.
 */
export const useOwnSoundChoice = (table: {
  role: ConnectionRole
  roomCode: RoomCode
}): { choose: (isOn: boolean) => void; isOn: boolean } => {
  const [isOn, setIsOn] = useState(() => readOwnSound(table))

  return {
    choose: (next) => {
      setIsOn(next)
      writeOwnSound({ ...table, isOn: next })
    },
    isOn
  }
}
