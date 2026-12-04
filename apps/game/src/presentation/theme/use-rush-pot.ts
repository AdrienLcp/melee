import { useEffect, useState } from 'react'

import { potAt } from '@melee/core/rush/pot'
import { type ClockEstimate, serverNow } from '@melee/core/time/clock-sync'

import { shownPoints } from '@/helpers/shown-points'
import { nowMs } from '@/infrastructure/clock'

/**
 * What the rush's pot holds on this screen, in printed points, and `null`
 * before it starts climbing.
 *
 * Drawn on this device's estimate of the server clock, never on a frame
 * landing, as the reflex race's flip is: every screen climbs the same curve
 * from the same instant, so the room's Wi-Fi never shows as a stutter. Read on
 * animation frames and held as the printed figure, so the screen redraws once
 * a point rather than sixty times a second, and stops once the pot is full.
 */
export const useRushPot = ({
  climbMs,
  climbsFrom,
  clock
}: {
  climbMs: number
  climbsFrom: number | null
  clock: ClockEstimate | null
}): number | null => {
  const [shown, setShown] = useState<{
    climbsFrom: number
    points: number
  } | null>(null)

  useEffect(() => {
    if (climbsFrom === null) {
      return
    }

    let frame = 0

    const tick = (): void => {
      const climbedMs = serverNow(clock, nowMs()) - climbsFrom

      if (climbedMs >= 0) {
        const points = shownPoints(potAt({ climbedMs, climbMs }))

        setShown((current) =>
          current?.climbsFrom === climbsFrom && current.points === points
            ? current
            : { climbsFrom, points }
        )
      }

      if (climbedMs < climbMs) {
        frame = requestAnimationFrame(tick)
      }
    }

    tick()

    return () => {
      cancelAnimationFrame(frame)
    }
  }, [climbMs, climbsFrom, clock])

  // Held against `climbsFrom`, so a new round, or a pause that moved the
  // start, never shows the last round's figure for a frame.
  return shown !== null && shown.climbsFrom === climbsFrom ? shown.points : null
}
