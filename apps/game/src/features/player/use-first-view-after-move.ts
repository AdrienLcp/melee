import { useEffect, useState } from 'react'

import {
  afterViewTransitions,
  isViewTransitionPlaying
} from '@/infrastructure/browser'

/**
 * The room's first view, held back while the screen that asked for the seat
 * is still moving: the name typed flies into the skeleton's chrome, and the
 * lobby replacing that skeleton mid-flight made the browser drop the flight.
 * Every view after the first passes straight through.
 */
export const useFirstViewAfterMove = <TView>(
  view: TView | null
): TView | null => {
  const [isHeld, setIsHeld] = useState(isViewTransitionPlaying)

  useEffect(
    () =>
      afterViewTransitions(() => {
        setIsHeld(false)
      }),
    []
  )

  return isHeld ? null : view
}
