import { describe, expect, it } from 'vite-plus/test'

import type { LedgerRound, LedgerTable } from '@melee/protocol/ledger'

import { hasPlayed, playedMinutesOf, tablesOf } from './tables'

const table = (overrides: Partial<LedgerTable>): LedgerTable => ({
  city: null,
  closedAt: 5000,
  console: { browser: 'chrome', id: 'abcdefghijkl', system: 'android' },
  door: 'lobby',
  ending: 'closed',
  games: ['quiz'],
  hadWall: false,
  isDriven: false,
  isOwn: false,
  isReadyMadeChanged: false,
  openedAt: 1000,
  peakSeats: 4,
  readyMade: null,
  roundCount: 2,
  tableId: 't1',
  ...overrides
})

const round = (overrides: Partial<LedgerRound>): LedgerRound => ({
  answers: 4,
  choiceCounts: null,
  contentId: null,
  correct: 2,
  endedAt: 2000,
  flags: 0,
  game: 'quiz',
  isDriven: false,
  isDropped: false,
  isOwn: false,
  label: null,
  language: 'fr',
  level: null,
  medianMs: null,
  mode: 'staked',
  players: 4,
  roundId: crypto.randomUUID(),
  rubric: null,
  stakeCounts: { cash: 1, duo: 2, square: 1 },
  tableId: 't1',
  tier: null,
  ...overrides
})

describe('a table’s play', () => {
  it('[admin] runs from its first round to its last results, not to its closing', () => {
    const left = {
      ...table({ closedAt: 4_200_000, openedAt: 0 }),
      rounds: [
        round({ endedAt: 60_000 }),
        round({ endedAt: 600_000 }),
        round({ endedAt: 4_200_000, isDropped: true })
      ]
    }

    expect(playedMinutesOf(left)).toBe(9)
  })

  it('[admin] needs a round revealed', () => {
    expect(hasPlayed({ ...table({}), rounds: [] })).toBe(false)
    expect(
      hasPlayed({ ...table({}), rounds: [round({ isDropped: true })] })
    ).toBe(false)
    expect(hasPlayed({ ...table({}), rounds: [round({})] })).toBe(true)
  })
})

describe('tablesOf', () => {
  it('[admin] lists each table newest first with its rounds oldest first', () => {
    const tables = tablesOf({
      from: 0,
      rounds: [
        round({ endedAt: 3000, roundId: 'late' }),
        round({ endedAt: 2000, roundId: 'early' }),
        round({ roundId: 'other', tableId: 't2' })
      ],
      tables: [table({}), table({ closedAt: 9000, tableId: 't2' })],
      to: 10_000,
      withOwn: false
    })

    expect(tables.map(({ tableId }) => tableId)).toEqual(['t2', 't1'])
    expect(tables[1]?.rounds.map(({ roundId }) => roundId)).toEqual([
      'early',
      'late'
    ])
    expect(tables[1]?.rounds[0]?.stakeCounts).toEqual({
      cash: 1,
      duo: 2,
      square: 1
    })
  })

  it('[admin] leaves out the owner’s tables and those outside the window', () => {
    const tables = tablesOf({
      from: 4000,
      rounds: [],
      tables: [
        table({ isOwn: true }),
        table({ closedAt: 3000, tableId: 'early' }),
        table({ tableId: 'kept' })
      ],
      to: 10_000,
      withOwn: false
    })

    expect(tables.map(({ tableId }) => tableId)).toEqual(['kept'])
  })
})
