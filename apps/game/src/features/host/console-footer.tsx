import type React from 'react'
import { useEffect } from 'react'

import { onLayoutMoved } from '@/infrastructure/browser'

type ConsoleFooterProps = {
  /** The refusal, and the presses the phase asks for. */
  children: React.ReactNode
  /** The footer itself, which the page fades across as its presses reshape. */
  ref: React.RefObject<HTMLElement | null>
}

/**
 * The console's footer, which says how tall it stands: on a desk the host's
 * panel is fixed over the stage and stops above the presses the room is
 * waiting on, and a stylesheet cannot know how many rows they wrapped to.
 * Written on the root element, as the menu's width is.
 *
 * A component of its own so the measure lives and ends with the footer: the
 * page outlives it, through every round a seated host plays on four tiles.
 */
export const ConsoleFooter: React.FC<ConsoleFooterProps> = ({
  children,
  ref
}) => {
  useEffect(() => {
    const element = ref.current

    if (element === null) {
      return
    }

    // Its laid-out height: a bounding box would follow a transform too.
    const publish = () => {
      document.documentElement.style.setProperty(
        '--presses-height',
        `${element.offsetHeight}px`
      )
    }

    const observer = new ResizeObserver(publish)

    observer.observe(element, { box: 'border-box' })

    // The browser holds every observer back until a layout move has captured
    // the new screen, which would carry the panel at the height it had.
    const stopFollowingMoves = onLayoutMoved(publish)

    return () => {
      observer.disconnect()
      stopFollowingMoves()
      document.documentElement.style.removeProperty('--presses-height')
    }
  }, [ref])

  return <footer ref={ref}>{children}</footer>
}
