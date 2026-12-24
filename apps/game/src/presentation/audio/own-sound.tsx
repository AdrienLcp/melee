import { createSafeContext } from '@adrienlcp/react'
import type React from 'react'
import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * The sound a screen may play for whoever holds it, beside the room's
 * speaker: what the menu in the shell draws its icon and its row from.
 */
export type OwnSound = {
  /** Whether the row carries this device's own volume, where no room sets it. */
  hasVolume: boolean
  /** Whether the round on screen has a sound this screen is not playing. */
  isMissed: boolean
  /** Whether it plays here now, which a stored choice waits a press for. */
  isPlaying: boolean
  /** MUST be called inside the press: a browser grants sound from nowhere else. */
  play: (isPlaying: boolean) => void
}

type OwnSoundChannel = {
  offer: (sound: OwnSound | null) => void
  sound: OwnSound | null
}

const [OwnSoundContext, useChannel] =
  createSafeContext<OwnSoundChannel>('OwnSoundProvider')

export const OwnSoundProvider: React.FC<{ children: React.ReactNode }> = ({
  children
}) => {
  const [sound, setSound] = useState<OwnSound | null>(null)
  // Stable, as a dependency of the effects that offer through it.
  const offer = useCallback((next: OwnSound | null) => {
    setSound(next)
  }, [])

  return <OwnSoundContext value={{ offer, sound }}>{children}</OwnSoundContext>
}

/** `null` on the room's speaker, which plays for everyone, and off any room. */
export const useOwnSound = (): OwnSound | null => useChannel().sound

export const useOfferOwnSound = (sound: OwnSound | null): void => {
  const { offer } = useChannel()
  const playRef = useRef(sound?.play)
  const isOffered = sound !== null
  const hasVolume = sound?.hasVolume ?? false
  const isMissed = sound?.isMissed ?? false
  const isPlaying = sound?.isPlaying ?? false

  // A latest-ref, not an Effect Event: it leaves this hook for the menu.
  useEffect(() => {
    playRef.current = sound?.play
  })

  useEffect(() => {
    offer(
      isOffered
        ? {
            hasVolume,
            isMissed,
            isPlaying,
            play: (next) => playRef.current?.(next)
          }
        : null
    )
  }, [hasVolume, isMissed, isOffered, isPlaying, offer])

  useEffect(
    () => () => {
      offer(null)
    },
    [offer]
  )
}
