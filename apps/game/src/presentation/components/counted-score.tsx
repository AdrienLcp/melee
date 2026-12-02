import { animate, useReducedMotion } from 'motion/react'
import type React from 'react'
import { useLayoutEffect, useRef } from 'react'

import { shownPoints } from '@/helpers/shown-points'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

/**
 * Long enough to read the figure climbing, and over — delay included — before
 * the standings start travelling on `slow` × 3.
 */
const COUNT = { delay: 0.3, duration: 0.9 } as const

type CountedScoreProps = {
  className?: string
  /**
   * The board figure the seat stood on before the reveal paid it; the count
   * starts there. Omitted, the first figure is drawn as is: a screen arriving
   * on a reveal, or reloaded on one, has nothing to count from.
   */
  from?: number
  /** The board figure, in thousandths of a point (`shownPoints`). */
  score: number
}

/**
 * A seat's total that counts up to a new score instead of swapping to it, so
 * the table sees what the round paid before the rows change places.
 *
 * The figure is written straight into the text node on every frame rather than
 * through state, so a board of twelve counting seats renders nothing. Where it
 * stood when a count is cut short is where the next one starts.
 */
export const CountedScore: React.FC<CountedScoreProps> = ({
  className,
  from,
  score
}) => {
  const translate = useTranslate()
  const figure = useRef<HTMLSpanElement>(null)
  const shown = useRef(shownPoints(from ?? score))
  const isReduced = useReducedMotion() === true
  const target = shownPoints(score)

  useLayoutEffect(() => {
    const print = (points: number): string =>
      translate('player.score', { points })
    const node = figure.current

    if (node === null || shown.current === target || isReduced) {
      shown.current = target

      return
    }

    node.textContent = print(shown.current)

    const count = animate(shown.current, target, {
      ...COUNT,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (latest) => {
        shown.current = Math.round(latest)
        node.textContent = print(shown.current)
      }
    })

    return () => count.stop()
  }, [isReduced, target, translate])

  return (
    <span className={className} ref={figure}>
      {translate('player.score', { points: target })}
    </span>
  )
}
