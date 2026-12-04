import { describe, expect, it } from 'vitest'

import { MOST_A_ROUND_PAYS, POINT } from '@melee/protocol/scoring'

import { isEveryBoardCleared, pointsForBoards } from './boards-pay'

describe('what three boards pay', () => {
  it('[puzzles] pays each cleared board its share, easy to hard', () => {
    expect(pointsForBoards({ cleared: 0, covered: 0 })).toBe(0)
    expect(pointsForBoards({ cleared: 1, covered: 0 })).toBe(20 * POINT)
    expect(pointsForBoards({ cleared: 2, covered: 0 })).toBe(50 * POINT)
    expect(pointsForBoards({ cleared: 3, covered: 0 })).toBe(MOST_A_ROUND_PAYS)
  })

  it('[puzzles] pays the board in hand its share by the way covered', () => {
    expect(pointsForBoards({ cleared: 0, covered: 0.5 })).toBe(10 * POINT)
    expect(pointsForBoards({ cleared: 2, covered: 0.5 })).toBe(75 * POINT)
  })

  it('[puzzles] banks the whole round only once every board is cleared', () => {
    expect(isEveryBoardCleared({ cleared: 2, covered: 1 })).toBe(false)
    expect(isEveryBoardCleared({ cleared: 3, covered: 0 })).toBe(true)
  })
})
