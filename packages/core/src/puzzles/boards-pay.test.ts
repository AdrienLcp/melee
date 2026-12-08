import { describe, expect, it } from 'vite-plus/test'

import { MOST_A_ROUND_PAYS, POINT } from '@melee/protocol/scoring'

import {
  isEveryBoardCleared,
  pointsForBoards,
  replayedBoardOf
} from './boards-pay'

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

describe('the board the reveal replays', () => {
  it('[puzzles] replays a seat the board it was stuck on', () => {
    expect(replayedBoardOf({ cleared: [3, 3, 0], yours: 0 })).toBe(0)
    expect(replayedBoardOf({ cleared: [3, 1, 1], yours: 1 })).toBe(1)
  })

  it('[puzzles] replays the room the earliest board fewer than half the seats cleared', () => {
    expect(replayedBoardOf({ cleared: [0, 0, 3], yours: null })).toBe(0)
    expect(replayedBoardOf({ cleared: [1, 1, 2, 3], yours: null })).toBe(2)
    expect(replayedBoardOf({ cleared: [1, 1, 2, 3], yours: 3 })).toBe(2)
  })

  it('[puzzles] replays the last board when the table got past them all', () => {
    expect(replayedBoardOf({ cleared: [3, 3], yours: null })).toBe(2)
    expect(replayedBoardOf({ cleared: [], yours: null })).toBe(2)
  })
})
