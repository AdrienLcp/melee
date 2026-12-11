import { useEffect, useEffectEvent, useRef, useState } from 'react'

import { createVolumeSender, type VolumeSender } from './volume-sender'

/**
 * The room volume as the console's slider holds it: the notch under the
 * finger at once, the room told through `createVolumeSender`, and this
 * machine remembering what was sent for the next room it opens.
 */
export const useRoomVolume = ({
  keep,
  roomVolume,
  send
}: {
  /** Remembers the level on this machine. */
  keep: (volume: number) => void
  /** The room's volume as the last snapshot holds it. */
  roomVolume: number
  send: (volume: number) => void
}): { setVolume: (volume: number) => void; volume: number } => {
  const [dragged, setDragged] = useState<number | null>(null)
  const sender = useRef<VolumeSender | null>(null)
  const write = useEffectEvent((volume: number) => {
    send(volume)
    keep(volume)
  })

  // The room caught up with the slider: its snapshot is the truth again.
  if (dragged !== null && dragged === roomVolume) {
    setDragged(null)
  }

  useEffect(() => {
    const created = createVolumeSender((volume) => write(volume))

    sender.current = created

    return () => {
      created.dispose()
      sender.current = null
    }
  }, [])

  const setVolume = (volume: number) => {
    setDragged(volume)
    sender.current?.change(volume)
  }

  return { setVolume, volume: dragged ?? roomVolume }
}
