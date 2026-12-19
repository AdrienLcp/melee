import { describe, expect, it } from 'vite-plus/test'

import { QUESTION_STATS_MIN_ROUNDS } from '@melee/protocol/admin'

import type { RoundRow } from './ledger-rows'
import { statsOf } from './ledger-stats'

const round = (overrides: Partial<RoundRow>): RoundRow => ({
  answers: 4,
  build: 'b',
  choiceCounts: null,
  contentId: 'q1',
  correct: 2,
  endedAt: 1000,
  flags: 0,
  game: 'quiz',
  isDriven: false,
  isDropped: false,
  isOwn: false,
  label: null,
  language: 'fr',
  level: 'mixed',
  medianMs: 4000,
  mode: 'choice',
  pay: null,
  players: 4,
  roundId: crypto.randomUUID(),
  rubric: 'history',
  stakeCounts: null,
  tableId: 't',
  tier: 'easy',
  ...overrides
})

const window = { from: 0, tables: [], to: 2000 }

describe('the statistics', () => {
  it('[stats] leave the owner’s and the driven tables out unless asked', () => {
    const rounds = [
      round({}),
      round({ isOwn: true }),
      round({ isDriven: true })
    ]

    expect(statsOf({ ...window, rounds, withOwn: false })).toMatchObject({
      hidden: { rounds: 2 },
      totals: { rounds: 1 }
    })
    expect(statsOf({ ...window, rounds, withOwn: true }).totals.rounds).toBe(3)
  })

  it('[stats] show a question alone from its fifteenth play, or once flagged', () => {
    const rounds = [
      ...Array.from({ length: QUESTION_STATS_MIN_ROUNDS - 1 }, () => round({})),
      round({ contentId: 'q2', flags: 1 })
    ]
    const stats = statsOf({ ...window, rounds, withOwn: false })

    expect(stats.byQuestion.map(({ contentId }) => contentId)).toEqual(['q2'])
    expect(stats.byRubric).toEqual([
      expect.objectContaining({
        rounds: QUESTION_STATS_MIN_ROUNDS,
        rubric: 'history',
        tier: 'easy'
      })
    ])
  })

  it('[stats] sum a question’s picks apart from its decoys, and size each bank', () => {
    const rounds = [
      round({ choiceCounts: { correct: 0, counts: [3, 1, 0, 5] }, flags: 1 }),
      round({ choiceCounts: { correct: 2, counts: [2, 0, 1, 0] }, flags: 1 }),
      round({ contentId: 'q2' })
    ]
    const stats = statsOf({
      ...window,
      bank: {
        labelOf: () => null,
        sizes: [{ game: 'quiz', rubric: 'history', size: 10 }]
      },
      rounds,
      withOwn: false
    })

    expect(stats.byQuestion[0]?.picks).toEqual({ decoys: [7, 1, 0], right: 4 })
    expect(stats.banks).toEqual([
      { game: 'quiz', rubric: 'history', served: 2, size: 10 }
    ])
  })

  it('[stats] read the median table’s length and seats', () => {
    const table = (minutes: number, peakSeats: number) => ({
      build: 'b',
      closedAt: minutes * 60_000,
      console: null,
      door: null,
      ending: 'closed' as const,
      games: ['quiz'],
      hadWall: false,
      isDriven: false,
      isOwn: false,
      isReadyMadeChanged: false,
      openedAt: 0,
      peakSeats,
      readyMade: null,
      readyMadeSettings: null,
      rounds: 3,
      settings: null,
      tableId: crypto.randomUUID()
    })
    const stats = statsOf({
      ...window,
      rounds: [],
      tables: [table(10, 2), table(30, 6), table(50, 11)],
      withOwn: false
    })

    expect(stats.tables).toMatchObject({
      medianMinutes: 30,
      peakSeats: { max: 11, median: 6, min: 2 }
    })
  })
})
