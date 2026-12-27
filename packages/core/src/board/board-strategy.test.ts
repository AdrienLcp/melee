import { describe, expect, it } from 'vite-plus/test'

import {
  type BoardStrategy,
  POINTS_PER_CASE,
  TRACK_TIE_WINDOW_MS
} from '@melee/protocol/board'

import { pointsForCells } from '../blacksquare/sheet-pay'
import { advanceOnTrack, type PawnRoundResult } from './board-strategy'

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
          scoredAfterMs: null,
          speedBonus: 0.1 * POINTS_PER_CASE
        },
        {
          isPerfect: false,
          pawnId: 'slow',
          points: answer,
          scoredAfterMs: null,
          speedBonus: 0
        }
      ],
      strategy: 'onePointOneCase'
    })

    expect(progress.moves).toEqual([
      { cases: 1, pawnId: 'quick' },
      { cases: 1, pawnId: 'slow' }
    ])
  })

  it('[board] walks the clearly quickest of two perfect answers a case further', () => {
    const perfect = (pawnId: string, scoredAfterMs: number | null) => ({
      isPerfect: true,
      pawnId,
      points: 3 * POINTS_PER_CASE,
      scoredAfterMs,
      speedBonus: 0
    })
    const walk = (results: PawnRoundResult[]) =>
      advanceOnTrack({
        catchUp: false,
        length: LENGTH,
        positions: new Map(),
        results,
        strategy: 'onePointOneCase'
      }).moves.map((move) => move.cases)
    const wrong = {
      isPerfect: false,
      pawnId: 'wrong',
      points: 0,
      scoredAfterMs: null,
      speedBonus: 0
    }

    expect(
      walk([
        perfect('slow', 4_000 + TRACK_TIE_WINDOW_MS + 1),
        perfect('quick', 4_000),
        wrong
      ])
    ).toEqual([3, 4, 0])
    expect(
      walk([
        perfect('slow', 4_000 + TRACK_TIE_WINDOW_MS),
        perfect('quick', 4_000)
      ])
    ).toEqual([3, 3])
    expect(walk([perfect('alone', 4_000), wrong])).toEqual([3, 0])
    expect(walk([perfect('family', null), perfect('table', null)])).toEqual([
      3, 3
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
          scoredAfterMs: null,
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
          scoredAfterMs: null,
          speedBonus: 0
        }
      ],
      strategy: 'onePointOneCase'
    })

    expect(progress.isOver).toBe(false)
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
  })

  it('[board] says which pawn catch-up lifted, and never one the finish stopped', () => {
    const alike = (length: number) =>
      advanceOnTrack({
        catchUp: true,
        length,
        positions: new Map([
          ['blue', 0],
          ['green', 2],
          ['red', 2]
        ]),
        results: ['blue', 'green', 'red'].map((pawnId) => ({
          isPerfect: false,
          pawnId,
          points: POINTS_PER_CASE,
          scoredAfterMs: null,
          speedBonus: 0
        })),
        strategy: 'onePointOneCase'
      }).moves

    expect(alike(LENGTH)).toStrictEqual([
      { cases: 2, isLifted: true, pawnId: 'blue' },
      { cases: 1, pawnId: 'green' },
      { cases: 1, pawnId: 'red' }
    ])
    expect(alike(1)[0]).toStrictEqual({ cases: 1, pawnId: 'blue' })
  })

  it('[board] walks both seats of a black square that found three and two of nine, the better further', () => {
    const tiers = [1, 1, 1, 2, 2, 2, 3, 3, 3]
    const sheet = (foundCells: number[]) =>
      pointsForCells({ cellTiers: tiers, foundCells, hitBlackWord: false })

    {
      const progress = advanceOnTrack({
        catchUp: false,
        length: LENGTH,
        positions: new Map(),
        results: [
          {
            isPerfect: false,
            pawnId: 'three',
            points: sheet([0, 1, 2]),
            scoredAfterMs: null,
            speedBonus: 0
          },
          {
            isPerfect: false,
            pawnId: 'two',
            points: sheet([0, 1]),
            scoredAfterMs: null,
            speedBonus: 0
          },
          {
            isPerfect: false,
            pawnId: 'none',
            points: 0,
            scoredAfterMs: null,
            speedBonus: 0
          }
        ],
        strategy: 'onePointOneCase'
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
