import type React from 'react'
import { useEffect, useState } from 'react'

import './wall-identify.sass'

/** Long enough to be found across a room, short enough to be over before it is a screen to wait out. */
const IDENTIFY_HOLD_MS = 2_000

/**
 * What a wall does when the console asks which screen is which: its own number,
 * across the whole screen, for a moment. Kept mounted so that its state is an
 * attribute and it leaves the way it came — a press while it is up holds it
 * a moment longer.
 *
 * `asks` counts the console's asks, which is all a frame can say: an event, so
 * a wall reloading an hour later never flashes.
 */
export const WallIdentify: React.FC<{
  asks: number
  number: number | null
}> = ({ asks, number }) => {
  const [isShown, setIsShown] = useState(false)

  useEffect(() => {
    if (asks === 0) {
      return
    }

    setIsShown(true)

    const timer = window.setTimeout(() => {
      setIsShown(false)
    }, IDENTIFY_HOLD_MS)

    return () => {
      window.clearTimeout(timer)
    }
  }, [asks])

  return (
    <div
      aria-hidden='true'
      className='wall-identify'
      data-shown={isShown || undefined}
      inert
    >
      <span className='number'>{number}</span>
    </div>
  )
}
