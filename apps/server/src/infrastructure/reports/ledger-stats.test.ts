import { describe, expect, it } from 'vitest'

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
  language: 'fr',
  level: 'mixed',
  medianMs: 4000,
  mode: 'choice',
  players: 4,
  roundId: crypto.randomUUID(),
  rubric: 'history',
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
})
