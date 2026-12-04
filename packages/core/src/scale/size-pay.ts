import type { SizeVerdict } from '@melee/protocol/scoring'

import { paidShare } from '../scoring/round-share'

/**
 * From this ratio either way a size pays nothing: a giraffe drawn twice its
 * height beside a person is no longer an answer, it is a different animal.
 * Tighter than the estimate's three, because a size is read off the drawing
 * itself rather than recalled.
 */
export const ZERO_PAY_SIZE_RATIO = 2

/**
 * Within this ratio either way a size is perfect: three per cent of a phone's
 * stage is a few pixels, the width of a thumb on the handle.
 */
export const SPOT_ON_SIZE_RATIO = 1.03

/** How far a size fell, as the logarithm of its ratio to the truth, so twice too big and half too small are the same miss. */
export const sizeGapOf = (ratio: number): number => Math.abs(Math.log(ratio))

export const isSpotOnSize = ({ ratio }: Pick<SizeVerdict, 'ratio'>): boolean =>
  sizeGapOf(ratio) <= Math.log(SPOT_ON_SIZE_RATIO)

/**
 * What a size pays for its precision: the whole round within
 * `SPOT_ON_SIZE_RATIO`, falling with the logarithm of the miss to nothing at
 * `ZERO_PAY_SIZE_RATIO`.
 */
export const pointsForSize = ({ ratio }: Pick<SizeVerdict, 'ratio'>): number =>
  paidShare(
    1 -
      (sizeGapOf(ratio) - Math.log(SPOT_ON_SIZE_RATIO)) /
        (Math.log(ZERO_PAY_SIZE_RATIO) - Math.log(SPOT_ON_SIZE_RATIO))
  )
