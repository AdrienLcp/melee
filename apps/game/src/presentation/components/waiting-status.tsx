import type React from 'react'
import { useEffect, useState } from 'react'

import { VisuallyHidden } from './visually-hidden'

/**
 * A good connection settles most waits inside this, and a wait announced and
 * over within it is noise nobody needed to hear.
 */
const SAID_AFTER_MS = 250

type WaitingStatusProps = {
  /** What is being waited on, said to a screen reader once the wait outlasts a beat. */
  label: string
}

/**
 * What a skeleton says to somebody who cannot see it: the skeleton is the
 * wait's picture and stays out of the accessibility tree, so the words go
 * here. The live region is mounted empty and filled once the delay elapses —
 * a `role='status'` arriving already holding its text is a change no screen
 * reader watched happen, and the announcement is lost.
 */
export const WaitingStatus: React.FC<WaitingStatusProps> = ({ label }) => {
  const [hasWaited, setHasWaited] = useState(false)

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setHasWaited(true)
    }, SAID_AFTER_MS)

    return () => {
      window.clearTimeout(timer)
    }
  }, [])

  return (
    <VisuallyHidden>
      <p role='status'>{hasWaited ? label : ''}</p>
    </VisuallyHidden>
  )
}
