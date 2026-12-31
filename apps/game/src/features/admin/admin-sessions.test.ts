import { describe, expect, it } from 'vite-plus/test'

import type { PlayedTable } from '@melee/core/ledger/tables'

import {
  consoleNumbersOf,
  SESSION_BREAK_MS,
  sessionsOf
} from './admin-sessions'

const round = (endedAt: number): PlayedTable['rounds'][number] => ({
  answers: 3,
  choiceCounts: null,
  contentId: null,
  correct: 1,
  endedAt,
  flags: 0,
  game: 'quiz',
  isDriven: false,
  isDropped: false,
  isOwn: false,
  label: null,
  language: null,
  level: null,
  medianMs: null,
  mode: 'choice',
  players: 3,
  roundId: `round-${endedAt}`,
  rubric: null,
  stakeCounts: null,
  tableId: 'table',
  tier: null
})

const table = ({
  closedAt,
  consoleId,
  lastResultsAt,
  openedAt
}: {
  closedAt: number
  consoleId: string | null
  /** When its one round's results went up; no round when left out. */
  lastResultsAt?: number
  openedAt: number
}): PlayedTable => ({
  city: null,
  closedAt,
  console:
    consoleId === null
      ? null
      : { browser: 'chrome', id: consoleId, system: 'android' },
  door: null,
  ending: 'closed',
  games: [],
  hadWall: false,
  isDriven: false,
  isOwn: false,
  isReadyMadeChanged: false,
  openedAt,
  peakSeats: 3,
  readyMade: null,
  roundCount: lastResultsAt === undefined ? 0 : 1,
  rounds: lastResultsAt === undefined ? [] : [round(lastResultsAt)],
  tableId: `${consoleId}-${openedAt}`
})

describe('sessionsOf', () => {
  it('[admin] keeps one device’s tables together until a break of an hour', () => {
    const sessions = sessionsOf([
      table({ closedAt: 100, consoleId: 'a', lastResultsAt: 90, openedAt: 0 }),
      table({
        closedAt: 250 + SESSION_BREAK_MS,
        consoleId: 'a',
        lastResultsAt: 250,
        openedAt: 200
      }),
      table({
        closedAt: 400 + SESSION_BREAK_MS,
        consoleId: 'a',
        lastResultsAt: 300 + SESSION_BREAK_MS,
        openedAt: 260 + SESSION_BREAK_MS
      })
    ])

    expect(sessions.map(({ tables }) => tables.length)).toEqual([1, 2])
    expect(sessions[1]).toMatchObject({ openedAt: 0, playedUntil: 250 })
  })

  it('[admin] never joins two devices, nor a table with no device', () => {
    const sessions = sessionsOf([
      table({ closedAt: 100, consoleId: 'a', openedAt: 0 }),
      table({ closedAt: 150, consoleId: 'b', openedAt: 50 }),
      table({ closedAt: 250, consoleId: null, openedAt: 120 }),
      table({ closedAt: 260, consoleId: null, openedAt: 130 })
    ])

    expect(sessions).toHaveLength(4)
  })
})

describe('consoleNumbersOf', () => {
  it('[admin] numbers each device from 1 by the first table it opened', () => {
    const numbers = consoleNumbersOf([
      table({ closedAt: 500, consoleId: 'b', openedAt: 400 }),
      table({ closedAt: 100, consoleId: 'a', openedAt: 0 }),
      table({ closedAt: 300, consoleId: null, openedAt: 200 }),
      table({ closedAt: 700, consoleId: 'a', openedAt: 600 })
    ])

    expect([...numbers]).toEqual([
      ['a', 1],
      ['b', 2]
    ])
  })
})
