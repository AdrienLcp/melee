import { describe, expect, it } from 'vite-plus/test'

import type { AdminTable } from '@melee/protocol/admin'

import { SESSION_BREAK_MS, sessionsOf } from './admin-sessions'

const table = ({
  closedAt,
  consoleId,
  openedAt
}: {
  closedAt: number
  consoleId: string | null
  openedAt: number
}): AdminTable => ({
  closedAt,
  console:
    consoleId === null
      ? null
      : { browser: 'chrome', id: consoleId, system: 'android' },
  door: null,
  ending: 'closed',
  games: [],
  hadWall: false,
  isOwn: false,
  openedAt,
  peakSeats: 3,
  rounds: [],
  tableId: `${consoleId}-${openedAt}`
})

describe('sessionsOf', () => {
  it('[admin] keeps one device’s tables together until a break of an hour', () => {
    const sessions = sessionsOf([
      table({ closedAt: 100, consoleId: 'a', openedAt: 0 }),
      table({ closedAt: 300, consoleId: 'a', openedAt: 200 }),
      table({
        closedAt: 400 + SESSION_BREAK_MS,
        consoleId: 'a',
        openedAt: 300 + SESSION_BREAK_MS
      })
    ])

    expect(sessions.map(({ tables }) => tables.length)).toEqual([1, 2])
    expect(sessions[1]).toMatchObject({ closedAt: 300, openedAt: 0 })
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
