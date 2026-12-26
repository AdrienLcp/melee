import type React from 'react'
import { Suspense, use, useState } from 'react'

import { lazyModule } from '@/infrastructure/lazy-module'
import { useIsScreenTooSmall } from '@/presentation/use-is-screen-too-small'

const tooSmallScreenModule = lazyModule(() => import('./too-small-screen'))

const LoadedTooSmallScreen: React.FC<{ isShown: boolean }> = ({ isShown }) => {
  const { TooSmallScreen } = use(tooSmallScreenModule.load())

  return <TooSmallScreen isShown={isShown} />
}

/**
 * The notice of a screen no game fits, behind its own chunk: every other
 * device never fetches react-aria's modal for it. Once shown it stays
 * mounted, so it fades out as the phone is unfolded.
 */
export const LazyTooSmallScreen: React.FC = () => {
  const isScreenTooSmall = useIsScreenTooSmall()
  const [hasBeenShown, setHasBeenShown] = useState(false)

  if (isScreenTooSmall && !hasBeenShown) {
    setHasBeenShown(true)
  }

  if (!hasBeenShown) {
    return null
  }

  return (
    <Suspense fallback={null}>
      <LoadedTooSmallScreen isShown={isScreenTooSmall} />
    </Suspense>
  )
}
