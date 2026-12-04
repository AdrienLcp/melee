import { useEffect, useEffectEvent, useState } from 'react'

import type { TrailsRoundContent } from '@melee/protocol/trails'

import { type ClockEstimate, serverNow } from '@melee/core/time/clock-sync'
import type { TrailsPlay } from '@melee/core/trails/trails-play'

import { trailsStepAt } from '@/helpers/trails-frame'
import { nowMs } from '@/infrastructure/clock'

/**
 * Calls `onFrame` on every animation frame with how far into the board this
 * screen's estimate of the server clock stands, in moves, a fraction
 * included. Every screen moves its lines on its own clock from the same
 * `opensAt`, never on a frame landing, so the room's Wi-Fi never shows as a
 * stutter.
 */
export const useTrailsFrames = ({
  clock,
  content,
  onFrame,
  play
}: {
  clock: ClockEstimate | null
  content: TrailsRoundContent
  onFrame: (step: number) => void
  play: TrailsPlay
}): void => {
  const frameAt = useEffectEvent(() => {
    onFrame(
      trailsStepAt({ content, play, serverTime: serverNow(clock, nowMs()) })
    )
  })

  useEffect(() => {
    let frame = 0

    const tick = (): void => {
      frameAt()
      frame = requestAnimationFrame(tick)
    }

    tick()

    return () => {
      cancelAnimationFrame(frame)
    }
  }, [])
}

/**
 * The whole move the board stands on, held as state so a screen re-renders
 * once a move — five times a second — rather than on every frame: what a
 * roster, a count or a foot panel needs.
 */
export const useTrailsWholeStep = ({
  clock,
  content,
  play
}: {
  clock: ClockEstimate | null
  content: TrailsRoundContent
  play: TrailsPlay
}): number => {
  const [whole, setWhole] = useState(0)

  useTrailsFrames({
    clock,
    content,
    onFrame: (step) => {
      const next = Math.floor(step)

      setWhole((current) => (current === next ? current : next))
    },
    play
  })

  return whole
}
