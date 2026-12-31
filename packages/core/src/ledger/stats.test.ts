import { describe, expect, it } from 'vite-plus/test'

import type { LedgerRound } from '@melee/protocol/ledger'

import { QUESTION_STATS_MIN_ROUNDS, statsOf } from './stats'

const round = (overrides: Partial<LedgerRound>): LedgerRound => ({
  answers: 4,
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
  players: 4,
  roundId: crypto.randomUUID(),
  rubric: 'history',
  stakeCounts: null,
  tableId: 't',
  tier: 'easy',
  ...overrides
})

const window = { banks: [], from: 0, tables: [], to: 60 * 60_000 }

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
      banks: [{ game: 'quiz', rubric: 'history', size: 10 }],
      rounds,
      withOwn: false
    })

    expect(stats.byQuestion[0]?.picks).toEqual({ decoys: [7, 1, 0], right: 4 })
    expect(stats.banks).toEqual([
      { game: 'quiz', rubric: 'history', served: 2, size: 10 }
    ])
  })

  it('[stats] read the median of the tables that played, and count the others apart', () => {
    const table = (tableId: string, peakSeats: number, isOwn = false) => ({
      city: null,
      closedAt: 50 * 60_000,
      console: null,
      door: null,
      ending: 'abandoned',
      games: ['quiz'],
      hadWall: false,
      isDriven: false,
      isOwn,
      isReadyMadeChanged: false,
      openedAt: 0,
      peakSeats,
      readyMade: null,
      roundCount: 2,
      tableId
    })
    const played = (tableId: string, minutes: number) => [
      round({ endedAt: 60_000, tableId }),
      round({ endedAt: (minutes + 1) * 60_000, tableId })
    ]
    const stats = statsOf({
      ...window,
      rounds: [
        ...played('short', 10),
        ...played('middle', 20),
        ...played('long', 40),
        round({ isDropped: true, tableId: 'dropped' })
      ],
      tables: [
        table('short', 2),
        table('middle', 6),
        table('long', 11),
        table('dropped', 1),
        table('empty', 0),
        table('mine', 0, true)
      ],
      withOwn: false
    })

    expect(stats.hidden.tables).toBe(1)
    expect(stats.tables).toMatchObject({
      count: 3,
      medianMinutes: 20,
      peakSeats: { max: 11, median: 6, min: 2 },
      unplayed: 2
    })
  })
})
