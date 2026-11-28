import { describe, expect, it } from 'vitest'

import { type BoardStrategy, POINTS_PER_CASE } from '@melee/protocol/board'

import { pointsForCells } from '../blacksquare/sheet-pay'
import { advanceOnTrack } from './board-strategy'

const LENGTH = 12

/** Three teams over six rounds, as a team evening would score them. */
const EVENING: Record<string, number>[] = [
  { blue: 2.4 * POINTS_PER_CASE, green: 0, red: 3 * POINTS_PER_CASE },
  {
    blue: 1.9 * POINTS_PER_CASE,
    green: 0.6 * POINTS_PER_CASE,
    red: POINTS_PER_CASE
  },
  { blue: 3 * POINTS_PER_CASE, green: 2 * POINTS_PER_CASE, red: 0 },
  { blue: 0, green: 3 * POINTS_PER_CASE, red: 2.5 * POINTS_PER_CASE },
  {
    blue: 2 * POINTS_PER_CASE,
    green: POINTS_PER_CASE,
    red: 3 * POINTS_PER_CASE
  },
  {
    blue: 3 * POINTS_PER_CASE,
    green: 3 * POINTS_PER_CASE,
    red: 3 * POINTS_PER_CASE
  }
]

const play = ({
  catchUp = false,
  rounds,
  strategy
}: {
  catchUp?: boolean
  rounds: Record<string, number>[]
  strategy: BoardStrategy
}) => {
  const positions = new Map<string, number>()
  const log: { isOver: boolean; positions: Record<string, number> }[] = []

  for (const round of rounds) {
    const progress = advanceOnTrack({
      catchUp,
      length: LENGTH,
      positions,
      results: Object.entries(round).map(([pawnId, points]) => ({
        isPerfect: points >= 3 * POINTS_PER_CASE,
        pawnId,
        points,
        scoredAfterMs: null,
        speedBonus: 0
      })),
      strategy
    })

    for (const position of progress.positions) {
      positions.set(position.pawnId, position.case)
    }

    log.push({
      isOver: progress.isOver,
      positions: Object.fromEntries(positions)
    })

    if (progress.isOver) {
      break
    }
  }

  return log
}

describe('board strategy', () => {
  it('[board] walks three teams over six rounds to the finish', () => {
    expect(play({ rounds: EVENING, strategy: 'onePointOneCase' })).toEqual([
      { isOver: false, positions: { blue: 2, green: 0, red: 3 } },
      { isOver: false, positions: { blue: 4, green: 1, red: 4 } },
      { isOver: false, positions: { blue: 7, green: 3, red: 4 } },
      { isOver: false, positions: { blue: 7, green: 6, red: 6 } },
      { isOver: false, positions: { blue: 9, green: 7, red: 9 } },
      { isOver: true, positions: { blue: 12, green: 10, red: 12 } }
    ])
  })

  it('[board] walks two pawns that answered alike the same, the clock left out', () => {
    const answer = 0.9 * POINTS_PER_CASE
    const progress = advanceOnTrack({
      catchUp: false,
      length: LENGTH,
      positions: new Map(),
      results: [
        {
          isPerfect: false,
          pawnId: 'quick',
          points: answer + 0.1 * POINTS_PER_CASE,
          speedBonus: 0.1 * POINTS_PER_CASE
        },
        { isPerfect: false, pawnId: 'slow', points: answer, speedBonus: 0 }
      ],
      strategy: 'onePointOneCase'
    })

    expect(progress.moves).toEqual([
      { cases: 1, pawnId: 'quick' },
      { cases: 1, pawnId: 'slow' }
    ])
  })

  it('[board] stops a pawn on the last case and ends there', () => {
    const progress = advanceOnTrack({
      catchUp: false,
      length: LENGTH,
      positions: new Map([['blue', LENGTH - 1]]),
      results: [
        {
          isPerfect: true,
          pawnId: 'blue',
          points: 3 * POINTS_PER_CASE,
          speedBonus: 0
        }
      ],
      strategy: 'onePointOneCase'
    })

    expect(progress).toEqual({
      isOver: true,
      moves: [{ cases: 1, pawnId: 'blue' }],
      positions: [{ case: LENGTH, pawnId: 'blue' }]
    })
  })

  it('[board] is not over while every pawn is short of the end', () => {
    const progress = advanceOnTrack({
      catchUp: false,
      length: LENGTH,
      positions: new Map([['blue', LENGTH - 4]]),
      results: [
        {
          isPerfect: true,
          pawnId: 'blue',
          points: 3 * POINTS_PER_CASE,
          speedBonus: 0
        }
      ],
      strategy: 'onePointOneCase'
    })

    expect(progress.isOver).toBe(false)
  })

  it('[board] ranks the same evening 3, 2 and 1 cases a round', () => {
    expect(play({ rounds: EVENING, strategy: 'rank' })).toEqual([
      { isOver: false, positions: { blue: 2, green: 0, red: 3 } },
      { isOver: false, positions: { blue: 5, green: 1, red: 5 } },
      { isOver: false, positions: { blue: 8, green: 3, red: 5 } },
      { isOver: false, positions: { blue: 8, green: 6, red: 7 } },
      { isOver: false, positions: { blue: 10, green: 7, red: 10 } },
      { isOver: true, positions: { blue: 12, green: 10, red: 12 } }
    ])
  })

  it('[board] shares the better place on a tie, skips the next and walks the pawns past the podium one case', () => {
    const progress = advanceOnTrack({
      catchUp: false,
      length: LENGTH,
      positions: new Map(),
      results: [
        {
          isPerfect: false,
          pawnId: 'blue',
          points: 2 * POINTS_PER_CASE,
          speedBonus: 0
        },
        {
          isPerfect: false,
          pawnId: 'red',
          points: 2 * POINTS_PER_CASE,
          speedBonus: 0
        },
        {
          isPerfect: false,
          pawnId: 'green',
          points: POINTS_PER_CASE,
          speedBonus: 0
        },
        {
          isPerfect: false,
          pawnId: 'gold',
          points: 0.5 * POINTS_PER_CASE,
          speedBonus: 0
        },
        { isPerfect: false, pawnId: 'pink', points: 0, speedBonus: 0 }
      ],
      strategy: 'rank'
    })

    expect(progress.moves).toEqual([
      { cases: 3, pawnId: 'blue' },
      { cases: 3, pawnId: 'red' },
      { cases: 1, pawnId: 'green' },
      { cases: 1, pawnId: 'gold' },
      { cases: 0, pawnId: 'pink' }
    ])
  })

  it('[board] ranks a turn against nobody, the waiting teams paid nothing', () => {
    const progress = advanceOnTrack({
      catchUp: false,
      length: LENGTH,
      positions: new Map(),
      results: [
        {
          isPerfect: false,
          pawnId: 'blue',
          points: POINTS_PER_CASE,
          speedBonus: 0
        },
        { isPerfect: false, pawnId: 'red', points: 0, speedBonus: 0 }
      ],
      strategy: 'rank'
    })

    expect(progress.moves).toEqual([
      { cases: 3, pawnId: 'blue' },
      { cases: 0, pawnId: 'red' }
    ])
  })

  it('[board] puts on the podium a pawn whose answer earned less than a case, behind a better one', () => {
    const progress = advanceOnTrack({
      catchUp: false,
      length: LENGTH,
      positions: new Map(),
      results: [
        {
          isPerfect: false,
          pawnId: 'right',
          points: POINTS_PER_CASE,
          speedBonus: 0
        },
        {
          isPerfect: false,
          pawnId: 'near',
          points: POINTS_PER_CASE,
          speedBonus: 0.1 * POINTS_PER_CASE
        },
        {
          isPerfect: false,
          pawnId: 'far',
          points: 0.2 * POINTS_PER_CASE,
          speedBonus: 0
        }
      ],
      strategy: 'rank'
    })

    expect(progress.moves).toEqual([
      { cases: 3, pawnId: 'right' },
      { cases: 2, pawnId: 'near' },
      { cases: 1, pawnId: 'far' }
    ])
  })

  it('[board] gives the team alone at the back one case more, never level with a better answer', () => {
    expect(
      play({ catchUp: true, rounds: EVENING, strategy: 'onePointOneCase' })
    ).toEqual([
      { isOver: false, positions: { blue: 2, green: 0, red: 3 } },
      { isOver: false, positions: { blue: 4, green: 1, red: 4 } },
      { isOver: false, positions: { blue: 7, green: 3, red: 4 } },
      { isOver: false, positions: { blue: 7, green: 7, red: 6 } },
      { isOver: false, positions: { blue: 9, green: 8, red: 10 } },
      { isOver: true, positions: { blue: 12, green: 12, red: 12 } }
    ])
    expect(play({ catchUp: true, rounds: EVENING, strategy: 'rank' })).toEqual([
      { isOver: false, positions: { blue: 2, green: 0, red: 3 } },
      { isOver: false, positions: { blue: 5, green: 1, red: 5 } },
      { isOver: false, positions: { blue: 8, green: 3, red: 5 } },
      { isOver: false, positions: { blue: 8, green: 7, red: 7 } },
      { isOver: false, positions: { blue: 10, green: 8, red: 10 } },
      { isOver: true, positions: { blue: 12, green: 12, red: 12 } }
    ])
  })

  it('[board] walks both seats of a black square that found three and two of nine, the better further', () => {
    const tiers = [1, 1, 1, 2, 2, 2, 3, 3, 3]
    const sheet = (foundCells: number[]) =>
      pointsForCells({ cellTiers: tiers, foundCells, hitBlackWord: false })

    for (const strategy of ['onePointOneCase', 'rank'] as const) {
      const progress = advanceOnTrack({
        catchUp: false,
        length: LENGTH,
        positions: new Map(),
        results: [
          {
            isPerfect: false,
            pawnId: 'three',
            points: sheet([0, 1, 2]),
            speedBonus: 0
          },
          {
            isPerfect: false,
            pawnId: 'two',
            points: sheet([0, 1]),
            speedBonus: 0
          },
          { isPerfect: false, pawnId: 'none', points: 0, speedBonus: 0 }
        ],
        strategy
      })
      const walked = Object.fromEntries(
        progress.moves.map((move) => [move.pawnId, move.cases])
      )

      expect(walked.none).toBe(0)
      expect(walked.two).toBeGreaterThan(0)
      expect(walked.three).toBeGreaterThan(walked.two ?? 0)
    }
  })
})
