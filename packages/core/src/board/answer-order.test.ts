import { describe, expect, it } from 'vite-plus/test'

import { byBetterAnswer } from './answer-order'

const answer = (points: number, speedBonus = 0, isPerfect = false) => ({
  isPerfect,
  points,
  speedBonus
})

describe('byBetterAnswer', () => {
  it('[board] parts two equal answers by what the clock paid each', () => {
    expect(byBetterAnswer(answer(57, 3), answer(55, 1))).toBeLessThan(0)
  })

  it('[board] ties two answers a room that pays no speed paid alike', () => {
    expect(byBetterAnswer(answer(60), answer(60))).toBe(0)
  })

  it('[board] ranks the better answer first, whatever the clock paid', () => {
    expect(byBetterAnswer(answer(40), answer(57, 3))).toBeGreaterThan(0)
  })
})
