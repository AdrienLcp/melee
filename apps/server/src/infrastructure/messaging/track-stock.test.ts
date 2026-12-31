import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'

import {
  DEFAULT_BLINDTEST_SETTINGS,
  type GameSettings
} from '@melee/protocol/game'

import { generateHostToken } from '@melee/core/room/host-token'

import { newRoom } from '@/domain/room/new-room'
import type { stockPool } from '@/domain/round/track-pool'
import { logger } from '@/infrastructure/logging/logger'

import type { Connection } from './connection'
import { closeRoomEngine, createRoomEngine } from './room-engine'
import {
  MOST_STOCK_RETRIES,
  STOCK_RETRY_MS,
  STOCK_SETTLE_MS,
  stockTracksSoon
} from './track-stock'

type Stocked = Awaited<ReturnType<typeof stockPool>>

const STOCKED: Stocked = { faults: [], hasFilled: true, isStocked: true }

const REFUSED: Stocked = {
  faults: [{ detail: '403', kind: 'http_error', path: '/playlist/1/tracks' }],
  hasFilled: false,
  isStocked: false
}

const stocking = vi.hoisted(() => ({ next: vi.fn() }))

vi.mock('@/domain/round/track-pool', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/domain/round/track-pool')>()),
  stockPool: stocking.next
}))

const host: Connection = {
  close: () => {},
  playerId: null,
  role: 'host',
  send: () => {},
  sessionId: 'host-session'
}

const tableOf = (game: GameSettings | null, connections = [host]) => {
  const room = newRoom({
    code: 'ABCD',
    games: ['blindtest'],
    hostTokenDigest: generateHostToken(),
    locale: 'fr',
    now: 0
  })

  room.settings.game = game
  room.settings.lineUp = game === null ? [] : [game]

  return createRoomEngine(room, {
    background: () => {},
    connections: { add: () => {}, all: () => connections, remove: () => {} },
    discard: () => {},
    now: () => 0,
    persist: () => {},
    wakeAt: () => {}
  })
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
  stocking.next.mockReset().mockResolvedValue(STOCKED)
})

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe('a table getting its tracks ready ahead', () => {
  it('[stock] asks once for a host moving through the settings', async () => {
    const engine = tableOf(DEFAULT_BLINDTEST_SETTINGS)

    stockTracksSoon(engine)
    await vi.advanceTimersByTimeAsync(STOCK_SETTLE_MS - 1)
    stockTracksSoon(engine)
    await vi.advanceTimersByTimeAsync(STOCK_SETTLE_MS)

    expect(stocking.next).toHaveBeenCalledTimes(1)
  })

  it('[stock] tries again until Deezer answers, and logs the refusal once', async () => {
    const error = vi.spyOn(logger, 'error').mockImplementation(() => {})
    const engine = tableOf(DEFAULT_BLINDTEST_SETTINGS)

    stocking.next
      .mockResolvedValueOnce(REFUSED)
      .mockResolvedValueOnce(REFUSED)
      .mockResolvedValueOnce(STOCKED)
    stockTracksSoon(engine)
    await vi.advanceTimersByTimeAsync(STOCK_SETTLE_MS + 10 * STOCK_RETRY_MS)

    expect(stocking.next).toHaveBeenCalledTimes(3)
    expect(error).toHaveBeenCalledTimes(1)
  })

  it('[stock] gives up on a block that never ends', async () => {
    vi.spyOn(logger, 'error').mockImplementation(() => {})
    const engine = tableOf(DEFAULT_BLINDTEST_SETTINGS)

    stocking.next.mockResolvedValue(REFUSED)
    stockTracksSoon(engine)
    await vi.advanceTimersByTimeAsync(100 * STOCK_RETRY_MS)

    expect(stocking.next).toHaveBeenCalledTimes(1 + MOST_STOCK_RETRIES)
  })

  it('[stock] gets a blind test ready while the table plays another game', async () => {
    const engine = tableOf(DEFAULT_BLINDTEST_SETTINGS)

    engine.room.settings.game = null
    stockTracksSoon(engine)
    await vi.advanceTimersByTimeAsync(STOCK_SETTLE_MS)

    expect(stocking.next).toHaveBeenCalledTimes(1)
  })

  it('[stock] asks Deezer for nothing without a blind test, a screen or a room', async () => {
    const closed = tableOf(DEFAULT_BLINDTEST_SETTINGS)

    stockTracksSoon(tableOf(null))
    stockTracksSoon(tableOf(DEFAULT_BLINDTEST_SETTINGS, []))
    stockTracksSoon(closed)
    closeRoomEngine(closed, 'closed')
    await vi.advanceTimersByTimeAsync(STOCK_SETTLE_MS)

    expect(stocking.next).not.toHaveBeenCalled()
  })
})
