import { describe, expect, it } from 'vite-plus/test'

import { wayCovered } from './puzzle-rules'

describe('the way covered', () => {
  it('[puzzles] is the share of the deal’s distance played off', () => {
    expect(wayCovered({ atBell: 4, atDeal: 10 })).toBeCloseTo(0.6)
    expect(wayCovered({ atBell: 0, atDeal: 10 })).toBe(1)
    expect(wayCovered({ atBell: 10, atDeal: 10 })).toBe(0)
  })

  it('[puzzles] is nothing, never less, for a seat that played itself further away', () => {
    expect(wayCovered({ atBell: 13, atDeal: 10 })).toBe(0)
  })
})
