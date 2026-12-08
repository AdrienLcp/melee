import { describe, expect, it } from 'vite-plus/test'

import { MOST_A_ROUND_PAYS } from '@melee/protocol/scoring'

import {
  isSpotOnSize,
  pointsForSize,
  SPOT_ON_SIZE_RATIO,
  ZERO_PAY_SIZE_RATIO
} from './size-pay'

describe('what a size pays', () => {
  it('[scale] pays the whole round on the truth and within the spot-on ratio, either way', () => {
    expect(pointsForSize({ ratio: 1 })).toBe(MOST_A_ROUND_PAYS)
    expect(pointsForSize({ ratio: SPOT_ON_SIZE_RATIO })).toBe(MOST_A_ROUND_PAYS)
    expect(pointsForSize({ ratio: 1 / SPOT_ON_SIZE_RATIO })).toBe(
      MOST_A_ROUND_PAYS
    )
    expect(isSpotOnSize({ ratio: 1.02 })).toBe(true)
    expect(isSpotOnSize({ ratio: 1.05 })).toBe(false)
  })

  it('[scale] pays twice too big what it pays half too small, and nothing from there', () => {
    expect(pointsForSize({ ratio: 1.5 })).toBe(
      pointsForSize({ ratio: 1 / 1.5 })
    )
    expect(pointsForSize({ ratio: ZERO_PAY_SIZE_RATIO })).toBe(0)
    expect(pointsForSize({ ratio: 1 / ZERO_PAY_SIZE_RATIO })).toBe(0)
    expect(pointsForSize({ ratio: 8 })).toBe(0)
    expect(pointsForSize({ ratio: 1.5 })).toBe(43_352)
  })

  it('[scale] pays a nearer size more', () => {
    expect(pointsForSize({ ratio: 1.1 })).toBeGreaterThan(
      pointsForSize({ ratio: 1.2 })
    )
    expect(pointsForSize({ ratio: 1.2 })).toBeLessThan(MOST_A_ROUND_PAYS)
  })
})
