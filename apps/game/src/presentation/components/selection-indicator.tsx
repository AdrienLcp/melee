import { m } from 'motion/react'
import type React from 'react'

import { springs } from '@/presentation/motion/springs'

type SelectionIndicatorProps = {
  /** One per strip (`useId`): the piece travels between that strip's stamps and no other's. */
  strip: string
}

/**
 * The chosen stamp of a strip holding one answer, drawn as one piece that
 * travels to the next choice instead of a colour leaving one stamp and landing
 * on another. Rendered inside the chosen stamp only; Motion's shared layout
 * (`layoutId`) carries it from the stamp it left, on a spring, so a second
 * press mid-travel bends the path rather than restarting it.
 *
 * Only a new choice travels. The first placement, a choice made where there
 * was none and a strip reshaped by its container query are set down in place:
 * Motion measures on a render, and a resize renders nothing.
 */
export const SelectionIndicator: React.FC<SelectionIndicatorProps> = ({
  strip
}) => (
  <m.span
    aria-hidden
    className='indicator'
    layoutId={`${strip}-indicator`}
    transition={springs.glide}
  />
)
