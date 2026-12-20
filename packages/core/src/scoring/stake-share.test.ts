import { describe, expect, it } from 'vite-plus/test'

import type { Stake } from '@melee/protocol/room'
import {
  MOST_A_ROUND_PAYS,
  POINT,
  POINTS_PER_HALF
} from '@melee/protocol/scoring'

import { clockedPay } from './speed-bonus'
import { isPerfectStake, stakedPay, stakePaidAs } from './stake-share'

const THIRTY_SECONDS = 30_000

const paid = ({
  earned = MOST_A_ROUND_PAYS,
  elapsedMs,
  stake
}: {
  earned?: number
  elapsedMs: number | null
  stake: Stake
}) =>
  stakedPay({
    clocked: clockedPay({ earned, elapsedMs, roundDurationMs: THIRTY_SECONDS }),
    stake
  }).points

describe('stakedPay', () => {
  it('[stakes] pays a right answer 40, 60 or 100 at once and 36, 54 or 90 at the bell', () => {
    expect(paid({ elapsedMs: 0, stake: 'duo' })).toBe(40 * POINT)
    expect(paid({ elapsedMs: 0, stake: 'square' })).toBe(60 * POINT)
    expect(paid({ elapsedMs: 0, stake: 'cash' })).toBe(100 * POINT)
    expect(paid({ elapsedMs: THIRTY_SECONDS, stake: 'duo' })).toBe(36 * POINT)
    expect(paid({ elapsedMs: THIRTY_SECONDS, stake: 'square' })).toBe(
      54 * POINT
    )
    expect(paid({ elapsedMs: THIRTY_SECONDS, stake: 'cash' })).toBe(90 * POINT)
  })

  it('[stakes] pays the stake alone with the clock off', () => {
    const offTheClock = (stake: Stake) =>
      stakedPay({
        clocked: { points: MOST_A_ROUND_PAYS, speedBonus: 0 },
        stake
      }).points

    expect(offTheClock('duo')).toBe(40 * POINT)
    expect(offTheClock('square')).toBe(60 * POINT)
    expect(offTheClock('cash')).toBe(100 * POINT)
  })

  it('[stakes] pays a cash line holding one half what a right square pays, speed included', () => {
    const oneHalf = stakePaidAs({
      earned: POINTS_PER_HALF,
      stake: 'cash',
      verdict: { artistCorrect: true, kind: 'halves', titleCorrect: false }
    })

    expect(paid({ ...oneHalf, elapsedMs: 0 })).toBe(60 * POINT)
    expect(paid({ ...oneHalf, elapsedMs: THIRTY_SECONDS })).toBe(54 * POINT)
    expect(
      stakePaidAs({
        earned: MOST_A_ROUND_PAYS,
        stake: 'cash',
        verdict: { artistCorrect: true, kind: 'halves', titleCorrect: true }
      })
    ).toEqual({ earned: MOST_A_ROUND_PAYS, stake: 'cash' })
  })

  it('[stakes] keeps every band apart, so the slowest of one beats the quickest below it', () => {
    expect(
      paid({ elapsedMs: THIRTY_SECONDS, stake: 'square' })
    ).toBeGreaterThan(paid({ elapsedMs: 0, stake: 'duo' }))
    expect(paid({ elapsedMs: THIRTY_SECONDS, stake: 'cash' })).toBeGreaterThan(
      paid({ elapsedMs: 0, stake: 'square' })
    )
  })

  it('[stakes] keeps the top step for a right cash answer', () => {
    expect(isPerfectStake({ earned: MOST_A_ROUND_PAYS, stake: 'cash' })).toBe(
      true
    )
    expect(isPerfectStake({ earned: MOST_A_ROUND_PAYS, stake: 'square' })).toBe(
      false
    )
  })
})
