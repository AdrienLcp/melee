import { describe, expect, it } from 'vite-plus/test'

import { MOST_A_ROUND_PAYS } from '@melee/protocol/scoring'

import { clockedPay } from '../scoring/speed-bonus'
import {
  isPerfectOrder,
  pointsForOrder,
  swappedPairsOf,
  swapsOf
} from './order-pay'

const TRUE_ORDER = ['a', 'b', 'c', 'd', 'e']

const swapped = (sent: string[]) =>
  swappedPairsOf({ sent, trueOrder: TRUE_ORDER })

describe('how far an order is from the true one', () => {
  it('[timeline] counts nothing for the true order', () => {
    expect(swapped(['a', 'b', 'c', 'd', 'e'])).toBe(0)
  })

  it('[timeline] counts one pair for two neighbours swapped', () => {
    expect(swapped(['a', 'c', 'b', 'd', 'e'])).toBe(1)
  })

  it('[timeline] counts every pair for the order reversed', () => {
    expect(swapped(['e', 'd', 'c', 'b', 'a'])).toBe(10)
  })

  it('[timeline] counts the pairs one event jumped over, not the places it left', () => {
    expect(swapped(['b', 'c', 'd', 'e', 'a'])).toBe(4)
  })

  it('[timeline] refuses an order that is not every event once', () => {
    expect(swapped(['a', 'b', 'c', 'd'])).toBeNull()
    expect(swapped(['a', 'a', 'c', 'd', 'e'])).toBeNull()
    expect(swapped(['a', 'b', 'c', 'd', 'z'])).toBeNull()
  })
})

describe('which pairs an order swapped', () => {
  it('[timeline] names the one event that jumped and each it jumped over, in the order sent', () => {
    expect(
      swapsOf({ sent: ['e', 'a', 'b', 'c', 'd'], trueOrder: TRUE_ORDER })
    ).toEqual([
      ['e', 'a'],
      ['e', 'b'],
      ['e', 'c'],
      ['e', 'd']
    ])
  })

  it('[timeline] names two neighbours swapped and nothing else', () => {
    expect(
      swapsOf({ sent: ['a', 'c', 'b', 'd', 'e'], trueOrder: TRUE_ORDER })
    ).toEqual([['c', 'b']])
  })
})

describe('what an order earns', () => {
  it('[timeline] pays the whole round for the true order', () => {
    expect(pointsForOrder({ swappedPairs: 0 })).toBe(MOST_A_ROUND_PAYS)
    expect(isPerfectOrder({ swappedPairs: 0 })).toBe(true)
  })

  it('[timeline] still pays a near miss, less the further it is', () => {
    expect(pointsForOrder({ swappedPairs: 1 })).toBe(66_667)
    expect(pointsForOrder({ swappedPairs: 2 })).toBe(33_333)
    expect(isPerfectOrder({ swappedPairs: 1 })).toBe(false)
  })

  /** What a table saw before the clock was capped at a tenth: a fast swap above a slow true order. */
  it('[timeline] pays a true order sent last above one swapped pair sent first', () => {
    const roundDurationMs = 30_000
    const slowButTrue = clockedPay({
      earned: pointsForOrder({ swappedPairs: 0 }),
      elapsedMs: roundDurationMs - 1,
      roundDurationMs
    })
    const fastButSwapped = clockedPay({
      earned: pointsForOrder({ swappedPairs: 1 }),
      elapsedMs: 0,
      roundDurationMs
    })

    expect(slowButTrue.points).toBeGreaterThan(fastButSwapped.points)
  })

  it('[timeline] pays nothing for what a shuffle gets on its own', () => {
    expect(pointsForOrder({ swappedPairs: 3 })).toBe(0)
    expect(pointsForOrder({ swappedPairs: 5 })).toBe(0)
  })
})
