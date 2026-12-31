import type { BlindtestSettings } from '@melee/protocol/game'

import type { Room } from '@/domain/room/room'
import { isSamePoolAsk, stockPool } from '@/domain/round/track-pool'
import { logger } from '@/infrastructure/logging/logger'
import { roomLogFields } from '@/infrastructure/logging/room-log-fields'
import { isOutage } from '@/infrastructure/music/music-source'

import { commitRoom, type RoomEngine } from './room-engine'

/** A host moving through the settings asks Deezer once, for what they settle on. */
export const STOCK_SETTLE_MS = 2_000

/** How long a refused stock waits before it asks again. */
export const STOCK_RETRY_MS = 15_000

/** Five minutes of tries; the next round, or the next setting, starts them over. */
export const MOST_STOCK_RETRIES = 20

/** A low pool asks for its lists again no more often than this. */
const TOP_UP_EVERY_MS = 5 * 60_000

/**
 * The blind test the table is on or has ahead of it, `null` when it has none —
 * or several drawing on different sources, where one pool cannot serve both.
 */
const blindtestAhead = ({ settings }: Room): BlindtestSettings | null => {
  if (settings.game?.kind === 'blindtest') {
    return settings.game
  }

  const [first, ...others] = settings.lineUp.filter(
    (entry) => entry.kind === 'blindtest'
  )

  return first !== undefined &&
    others.every((other) => isSamePoolAsk(first, other))
    ? first
    : null
}

/**
 * Gets the table's next tracks ready in the background, so that Deezer refusing
 * us — for minutes at a time, on 31 December 2026 — finds rounds in hand. Called
 * wherever the need may have moved: a host arriving, a setting, a round opened.
 */
export const stockTracksSoon = (
  engine: RoomEngine,
  { afterMs, triesLeft }: { afterMs: number; triesLeft: number } = {
    afterMs: STOCK_SETTLE_MS,
    triesLeft: MOST_STOCK_RETRIES
  }
): void => {
  const { stock } = engine

  if (stock.timer !== null) {
    clearTimeout(stock.timer)
    stock.timer = null
  }

  if (engine.isClosed || blindtestAhead(engine.room) === null) {
    return
  }

  stock.timer = setTimeout(() => {
    stock.timer = null
    engine.background(stockTracks(engine, triesLeft))
  }, afterMs)
}

const stockTracks = async (
  engine: RoomEngine,
  triesLeft: number
): Promise<void> => {
  const { room, stock } = engine
  const settings = blindtestAhead(room)

  if (
    engine.isClosed ||
    settings === null ||
    room.phase === 'finished' ||
    engine.connections.all().length === 0
  ) {
    return
  }

  if (stock.isRunning || engine.isDrawing) {
    stockTracksSoon(engine, { afterMs: STOCK_SETTLE_MS, triesLeft })

    return
  }

  stock.isRunning = true

  try {
    const now = engine.now()
    const { faults, hasFilled, isStocked } = await stockPool({
      canTopUp:
        stock.filledAt === null || now - stock.filledAt > TOP_UP_EVERY_MS,
      isStillWanted: () => {
        const wanted = blindtestAhead(room)

        return (
          !engine.isClosed && wanted !== null && isSamePoolAsk(wanted, settings)
        )
      },
      now,
      room,
      settings
    })

    if (hasFilled) {
      stock.filledAt = now
    }

    if (isOutage(faults) && !stock.isRefusalLogged) {
      logger.error('Could not get every track ready ahead', {
        ...roomLogFields(room),
        faults
      })
    }

    stock.isRefusalLogged = isOutage(faults)
    commitRoom(engine)

    if (!isStocked && triesLeft > 0 && stock.timer === null) {
      stockTracksSoon(engine, {
        afterMs: STOCK_RETRY_MS,
        triesLeft: triesLeft - 1
      })
    }
  } finally {
    stock.isRunning = false
  }
}
