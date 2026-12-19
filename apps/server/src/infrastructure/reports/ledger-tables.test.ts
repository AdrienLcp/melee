import { describe, expect, it } from 'vite-plus/test'

import type { RoundRow, TableRow } from './ledger-rows'
import { tablesOf } from './ledger-tables'

const table = (overrides: Partial<TableRow>): TableRow => ({
  build: 'b',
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
  readyMadeSettings: null,
  rounds: 2,
  settings: null,
  tableId: 't1',
  ...overrides
})

const round = (overrides: Partial<RoundRow>): RoundRow => ({
  answers: 4,
  build: 'b',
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
  pay: null,
  players: 4,
  roundId: crypto.randomUUID(),
  rubric: null,
  stakeCounts: { cash: 1, duo: 2, square: 1 },
  tableId: 't1',
  tier: null,
  ...overrides
})

describe('tablesOf', () => {
  it('[admin] lists each table newest first with its rounds oldest first', () => {
    const { tables } = tablesOf({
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
    const { tables } = tablesOf({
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
