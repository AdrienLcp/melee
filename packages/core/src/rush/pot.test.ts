import { describe, expect, it } from 'vite-plus/test'

import { MOST_A_ROUND_PAYS, POINT } from '@melee/protocol/scoring'

import {
  burstsAfterMs,
  drawBurst,
  lastSeatIn,
  potAt,
  RUSH_BURST_FLOOR,
  RUSH_CLIMB_MS
} from './pot'

describe('the pot', () => {
  it('[rush] holds nothing before the climb and the whole round after it', () => {
    expect(potAt({ climbedMs: -500, climbMs: RUSH_CLIMB_MS })).toBe(0)
    expect(potAt({ climbedMs: 0, climbMs: RUSH_CLIMB_MS })).toBe(0)
    expect(potAt({ climbedMs: RUSH_CLIMB_MS, climbMs: RUSH_CLIMB_MS })).toBe(
      MOST_A_ROUND_PAYS
    )
    expect(
      potAt({ climbedMs: RUSH_CLIMB_MS * 2, climbMs: RUSH_CLIMB_MS })
    ).toBe(MOST_A_ROUND_PAYS)
  })

  it('[rush] climbs slow, then faster', () => {
    const firstFifth = potAt({ climbedMs: 5_000, climbMs: 25_000 })
    const lastFifth =
      MOST_A_ROUND_PAYS - potAt({ climbedMs: 20_000, climbMs: 25_000 })

    expect(firstFifth).toBe(4 * POINT)
    expect(lastFifth).toBe(36 * POINT)
  })

  it('[rush] pays two takes a few milliseconds apart apart', () => {
    const sooner = potAt({ climbedMs: 15_000, climbMs: RUSH_CLIMB_MS })
    const later = potAt({ climbedMs: 15_003, climbMs: RUSH_CLIMB_MS })

    expect(later).toBeGreaterThan(sooner)
  })
})

describe('the burst', () => {
  it('[rush] bursts on the first millisecond the pot holds it', () => {
    for (const burst of [RUSH_BURST_FLOOR, 37_777, 64 * POINT, 99_999]) {
      const afterMs = burstsAfterMs({ burst, climbMs: RUSH_CLIMB_MS })

      expect(
        potAt({ climbedMs: afterMs, climbMs: RUSH_CLIMB_MS })
      ).toBeGreaterThanOrEqual(burst)
      expect(
        potAt({ climbedMs: afterMs - 1, climbMs: RUSH_CLIMB_MS })
      ).toBeLessThan(burst)
    }
  })

  it('[rush] bursts at the end of the climb on a burst of the whole round', () => {
    expect(
      burstsAfterMs({ burst: MOST_A_ROUND_PAYS, climbMs: RUSH_CLIMB_MS })
    ).toBe(RUSH_CLIMB_MS)
  })

  it('[rush] is drawn between the floor and the whole round', () => {
    for (let draw = 0; draw < 500; draw += 1) {
      const burst = drawBurst()

      expect(Number.isInteger(burst)).toBe(true)
      expect(burst).toBeGreaterThanOrEqual(RUSH_BURST_FLOOR)
      expect(burst).toBeLessThanOrEqual(MOST_A_ROUND_PAYS)
    }
  })
})

describe('the last seat in', () => {
  it('[rush] is the one seat left once every other has taken', () => {
    expect(
      lastSeatIn({ expected: ['a', 'b', 'c'], taken: new Set(['a', 'c']) })
    ).toBe('b')
  })

  it('[rush] is nobody while two seats are still in', () => {
    expect(
      lastSeatIn({ expected: ['a', 'b', 'c'], taken: new Set(['a']) })
    ).toBeNull()
  })

  it('[rush] is nobody once every seat has taken', () => {
    expect(
      lastSeatIn({ expected: ['a', 'b'], taken: new Set(['a', 'b']) })
    ).toBeNull()
  })

  it('[rush] is nobody in a round of one seat, which plays the burst alone', () => {
    expect(lastSeatIn({ expected: ['a'], taken: new Set() })).toBeNull()
  })

  it('[rush] is nobody at two seats, whose survivor plays on to the burst', () => {
    expect(
      lastSeatIn({ expected: ['a', 'b'], taken: new Set(['a']) })
    ).toBeNull()
  })
})
