import { useEffect } from 'react'

import type { ClientMessage } from '@melee/protocol/client-message'
import { WALL_ASPECT_RANGE } from '@melee/protocol/sound'

/** A window being dragged reports once it has stopped, not at every pixel. */
const SETTLE_MS = 300

/**
 * Tells the console what shape this screen is — its viewport's width over its
 * height — each time the socket opens and each time the screen turns or is
 * resized, so the console can draw it as the rectangle it is.
 */
export const useWallShape = ({
  openings,
  send
}: {
  /** How many times the socket has opened: a report sent into a closed one is lost. */
  openings: number
  send: (message: ClientMessage) => void
}): void => {
  useEffect(() => {
    if (openings === 0) {
      return
    }

    let timer: number | undefined

    const report = (): void => {
      if (window.innerHeight === 0) {
        return
      }

      const aspect = window.innerWidth / window.innerHeight

      send({
        aspect: Math.min(
          WALL_ASPECT_RANGE.max,
          Math.max(WALL_ASPECT_RANGE.min, aspect)
        ),
        type: 'wall.reportShape'
      })
    }

    const reportSoon = (): void => {
      window.clearTimeout(timer)
      timer = window.setTimeout(report, SETTLE_MS)
    }

    report()
    window.addEventListener('resize', reportSoon)

    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('resize', reportSoon)
    }
  }, [openings, send])
}
