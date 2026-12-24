import { useState } from 'react'

import type { ConnectionRole } from '@melee/protocol/client-message'
import type { RoomCode } from '@melee/protocol/identifiers'

import {
  readOwnSound,
  writeOwnSound
} from '@/infrastructure/storage/own-sound-storage'

/**
 * Whether this screen sounds beside the room's speaker: what the host set for
 * every screen, until the person here says otherwise. Kept for this table
 * alone, and choosing what the room already does goes back to following it.
 */
export const useOwnSoundChoice = ({
  soundsEverywhere,
  ...table
}: {
  role: ConnectionRole
  roomCode: RoomCode
  /** The room's own setting, `false` until its first view lands. */
  soundsEverywhere: boolean
}): { choose: (isOn: boolean) => void; isOn: boolean } => {
  const [chosen, setChosen] = useState(() => readOwnSound(table))

  return {
    choose: (next) => {
      const isOn = next === soundsEverywhere ? null : next

      setChosen(isOn)
      writeOwnSound({ ...table, isOn })
    },
    isOn: chosen ?? soundsEverywhere
  }
}
