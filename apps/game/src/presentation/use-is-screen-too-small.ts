import { useSyncExternalStore } from 'react'

import { isTooSmallToPlay } from '@/helpers/too-small-to-play'
import {
  deviceScreen,
  isTouchScreen,
  onDeviceScreenChange
} from '@/infrastructure/browser'

// Firefox divides the screen's size by the page's zoom: a laptop read at 400%
// must keep its page.
const inTheBrowser = (): boolean =>
  isTouchScreen() && isTooSmallToPlay(deviceScreen())
const atBuildTime = (): boolean => false

/** True on a closed Flip's cover screen, and false again once it is unfolded. */
export const useIsScreenTooSmall = (): boolean =>
  useSyncExternalStore(onDeviceScreenChange, inTheBrowser, atBuildTime)
