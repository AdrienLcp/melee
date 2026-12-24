import { LazyMotion, MotionConfig } from 'motion/react'
import type React from 'react'

import { holdWhileReloading } from '@/infrastructure/stale-build'

const loadFeatures = holdWhileReloading(() =>
  import('./motion-features').then((features) => features.default)
)

type MotionProviderProps = {
  children: React.ReactNode
}

/**
 * `strict` makes a full `motion.*` element throw, so nobody pulls the whole
 * engine into a chunk by mistake: every animated element is an `m.*`.
 * `reducedMotion="user"` is `reduced-motion.css`'s counterpart for Motion —
 * travel and layout animations jump to their end when the reader asks for it.
 */
export const MotionProvider: React.FC<MotionProviderProps> = ({ children }) => (
  <LazyMotion features={loadFeatures} strict>
    <MotionConfig reducedMotion='user'>{children}</MotionConfig>
  </LazyMotion>
)
