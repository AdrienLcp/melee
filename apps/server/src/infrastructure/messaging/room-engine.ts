import type { PlayerId, RoundId, SessionId } from '@melee/protocol/identifiers'

import type { Room, Round } from '@/domain/room/room'
import {
  earliestDeadline,
  type RoomDeadline,
  roomDeadlines
} from '@/domain/room/room-deadlines'
import {
  elapsedRoundMs,
  settleReadyHold,
  settleTableStart
} from '@/domain/round/round-service'
import { env } from '@/env'
import { logger } from '@/infrastructure/logging/logger'
import { roomLogFields } from '@/infrastructure/logging/room-log-fields'
import {
  roundRowOf,
  type TableEnding,
  tableRowOf
} from '@/infrastructure/reports/ledger-rows'
import {
  isNeverSeated,
  liveRoomFactsOf,
  liveRoomRowToWrite,
  type WrittenLiveRoom
} from '@/infrastructure/reports/live-room-row'
import {
  keepLiveRoom,
  keepRoundRow,
  keepTableRow
} from '@/infrastructure/reports/server-reports'

import type { Connection } from './connection'
import { broadcastRoom } from './outbound'
import { electSpeakerWall, isHostConnected, wallsOf } from './room-connections'

/**
 * What a room needs from the process keeping it. Nothing here is global: two
 * rooms sharing a process — or a runtime evicting one and keeping the other —
 * must never see each other's sockets, clock or deadlines.
 */
export type RoomPorts = {
  /**
   * Work the room starts and never waits for — its row in `rooms_live`. The
   * Durable Object hands it to `waitUntil`, so a slow database never holds a
   * frame back.
   */
  background: (task: Promise<void>) => void
  connections: {
    add: (connection: Connection) => void
    all: () => Connection[]
    remove: (connection: Connection) => void
  }
  /**
   * The room is over: whatever holds it lets it go, and its code stops
   * resolving. A table the host closed is remembered as closed, so a screen
   * asleep through the close is told so when it comes back.
   */
  discard: (ending: TableEnding) => void
  now: () => number
  /** Called after every accepted change, with the whole room — rule 3 applies to storage too. */
  persist: (room: Room) => void
  /** One wake at a time, replacing the last; `null` cancels it. */
  wakeAt: (at: number | null) => void
}

export type RoomEngine = RoomPorts & {
  /**
   * The views held back while the room is inside a broadcast window, sent
   * whole when it ends. Not persisted: the room is, and a woken object
   * sends every screen its view on the first change.
   */
  heldBroadcast: ReturnType<typeof setTimeout> | null
  /**
   * When each seat last said something. Not persisted: a woken object forgets
   * a wait of two seconds.
   */
  chattedAt: Map<PlayerId, number>
  /**
   * When the last window ends: a change before then joins the held send
   * rather than paying a view per socket of its own.
   */
  broadcastWindowEndsAt: number
  /** `milestoneOf` the room as the screens were last sent it. */
  broadcastMilestone: string | null
  /**
   * The round whose clip has already been replaced once. A replacement that
   * would not load either is said to the console rather than replaced again.
   */
  clipReplacedOn: RoundId | null
  /**
   * The speakers whose clip report this round already wrote a row: one each,
   * since a speaker looping on a fault would otherwise write one per frame.
   * Not persisted: a woken object writing one more is bounded.
   */
  clipReportsKept: { reporters: Set<SessionId>; roundId: RoundId } | null
  /**
   * When the frame being handled reached the room, read before anything else
   * is done with it; `null` between frames. Not persisted: it lives for one
   * frame.
   */
  frameArrivedAt: number | null
  isClosed: boolean
  /** Not persisted: a draw is an `await` in flight, and nothing outlives one. */
  isDrawing: boolean
  /** Not persisted: an object woken from hibernation writes its row once more, which is cheap. */
  liveRoomWritten: WrittenLiveRoom | null
  room: Room
  /**
   * The round the last publish saw, so one dropped before its reveal — a game
   * changed or ended under it — still writes its line. Not persisted: a woken
   * object starts from the round it stored.
   */
  roundOnWatch: Round | null
  /**
   * The sound check last handed to the speaking wall, whose report alone is
   * kept. Not persisted: a sample lasts seconds, and a woken object asks again.
   */
  soundCheckSent: number | null
  /** The table's lead over its blind test rounds (`track-stock.ts`). Not persisted: the next round opened starts it again. */
  stock: TrackStock
}

export type TrackStock = {
  isRunning: boolean
  /** Whether the refusal being waited out is already logged. */
  isRefusalLogged: boolean
  /** When the pool last asked for its lists ahead of need. */
  filledAt: number | null
  timer: ReturnType<typeof setTimeout> | null
}

export const createRoomEngine = (room: Room, ports: RoomPorts): RoomEngine => ({
  ...ports,
  broadcastMilestone: null,
  broadcastWindowEndsAt: 0,
  chattedAt: new Map(),
  clipReplacedOn: null,
  clipReportsKept: null,
  frameArrivedAt: null,
  heldBroadcast: null,
  isClosed: false,
  isDrawing: false,
  liveRoomWritten: null,
  room,
  roundOnWatch: room.round,
  soundCheckSent: null,
  stock: {
    filledAt: null,
    isRefusalLogged: false,
    isRunning: false,
    timer: null
  }
})

const liveRoomFactsOfEngine = (engine: RoomEngine) =>
  liveRoomFactsOf({ room: engine.room, wallCount: wallsOf(engine).length })

const noteLiveRoom = (engine: RoomEngine): void => {
  const now = engine.now()
  const facts = liveRoomFactsOfEngine(engine)
  const row = liveRoomRowToWrite({
    facts,
    last: engine.liveRoomWritten,
    now,
    room: engine.room
  })

  if (row === null) {
    return
  }

  engine.liveRoomWritten = { at: now, facts }
  engine.background(keepLiveRoom(row))
}

/**
 * The time a race is stamped at: the frame's arrival when one is being
 * handled, so decoding it and the checks before the stamp never add to a
 * buzz's or a press's time.
 */
export const arrivalOf = (engine: RoomEngine): number =>
  engine.frameArrivedAt ?? engine.now()

export const deadlinesOf = (engine: RoomEngine): RoomDeadline[] =>
  roomDeadlines({
    hasConnections: engine.connections.all().length > 0,
    isDrawing: engine.isDrawing,
    isHostConnected: isHostConnected(engine),
    now: engine.now(),
    room: engine.room
  })

export const commitRoom = (engine: RoomEngine): void => {
  if (engine.isClosed) {
    return
  }

  engine.persist(engine.room)
  engine.wakeAt(earliestDeadline(deadlinesOf(engine))?.at ?? null)
  noteLiveRoom(engine)
}

/**
 * A round's row in `rounds`, written with its log line, and what the table's
 * own row counts of it.
 */
const keepRoundLedger = (
  engine: RoomEngine,
  round: Round,
  isDropped: boolean
): void => {
  const { ledger } = engine.room

  ledger.roundsPlayed += 1

  if (!ledger.gamesPlayed.includes(round.content.kind)) {
    ledger.gamesPlayed.push(round.content.kind)
  }

  // The ledger is a statistic: a row that cannot be built never costs the reveal.
  try {
    engine.background(
      keepRoundRow(
        roundRowOf({
          build: env.build,
          isDropped,
          now: engine.now(),
          room: engine.room,
          round
        })
      )
    )
  } catch (error) {
    logger.error('A round row could not be built', {
      code: engine.room.code,
      error: String(error),
      roundId: round.id
    })
  }
}

/** The most seats and whether a wall ever showed the room, for the table's row. */
const noteLedger = (engine: RoomEngine): void => {
  const { ledger } = engine.room

  ledger.peakSeats = Math.max(ledger.peakSeats, engine.room.players.size)
  ledger.hadWall ||= wallsOf(engine).length > 0
}

/**
 * A round's one line as it reveals, with what it refused meanwhile. Written
 * here because every path to a reveal ends in `publishRoom`, and before the
 * commit, which keeps the mark that it is written.
 */
const logRevealOnce = (engine: RoomEngine): void => {
  const round = engine.room.round

  if (round === null || !round.revealed || round.isRevealLogged) {
    return
  }

  round.isRevealLogged = true
  logger.info('Round revealed', {
    ...roomLogFields(engine.room),
    ranMs: elapsedRoundMs(round, engine.now()),
    refusals: { ...round.refusals }
  })
  keepRoundLedger(engine, round, false)
}

/**
 * The line of a round that left before its reveal, which `logRevealOnce`
 * never reaches: its refusals would otherwise go unsaid.
 */
const logDropOnce = (engine: RoomEngine): void => {
  const watched = engine.roundOnWatch

  engine.roundOnWatch = engine.room.round

  if (
    watched === null ||
    watched === engine.room.round ||
    watched.isRevealLogged
  ) {
    return
  }

  watched.isRevealLogged = true
  logger.info('Round dropped', {
    ...roomLogFields(engine.room),
    ranMs: elapsedRoundMs(watched, engine.now()),
    refusals: { ...watched.refusals },
    roundId: watched.id,
    roundIndex: watched.index
  })
  keepRoundLedger(engine, watched, true)
}

/**
 * Where every state change ends: the room is kept, then each socket is sent its
 * view. In that order because a Durable Object holds a frame back only behind a
 * write already issued — sent first, a view could reach a screen and the room
 * be evicted before storing it, coming back older than what every screen shows.
 * Every change passes here, a wall leaving included, which is what makes it the
 * place a departed speaker is replaced — before the commit, which writes who
 * speaks onto each wall's socket.
 */
/**
 * How long a burst of changes shares one send. Every socket is sent the room
 * each time, so twenty-four answers landing together cost each screen
 * twenty-four snapshots of a table that grows with them: held, they cost two
 * or three. A change after a quiet spell still goes out at once, which is
 * what keeps a lone buzz or a pick as prompt as before.
 */
export const BROADCAST_WINDOW_MS = 60

/**
 * What never waits for the window: a phase, a round or a pause turning over.
 * Held, a countdown shorter than the window would never reach a screen and a
 * reveal would land a window late; what bursts is the field filling up inside
 * one phase.
 */
const milestoneOf = (room: Room): string =>
  `${room.phase}:${room.round?.id ?? ''}:${String(room.round?.isPaused ?? false)}`

const sendViewsNow = (engine: RoomEngine): void => {
  if (engine.heldBroadcast !== null) {
    clearTimeout(engine.heldBroadcast)
    engine.heldBroadcast = null
  }

  engine.broadcastMilestone = milestoneOf(engine.room)
  engine.broadcastWindowEndsAt = engine.now() + BROADCAST_WINDOW_MS
  broadcastRoom(engine)
}

/**
 * Still a whole snapshot per socket: the held send renders the room as it
 * stands when the window ends, every change inside it included.
 */
const broadcastSoon = (engine: RoomEngine): void => {
  const waitMs = engine.broadcastWindowEndsAt - engine.now()

  if (waitMs <= 0 || milestoneOf(engine.room) !== engine.broadcastMilestone) {
    sendViewsNow(engine)

    return
  }

  if (engine.heldBroadcast !== null) {
    return
  }

  engine.heldBroadcast = setTimeout(() => {
    engine.heldBroadcast = null

    if (!engine.isClosed) {
      sendViewsNow(engine)
    }
  }, waitMs)
}

/**
 * The held views sent before a frame that must not overtake them — a refusal
 * read against a state its screen has not been shown yet.
 */
export const flushHeldBroadcast = (engine: RoomEngine): void => {
  if (engine.heldBroadcast !== null && !engine.isClosed) {
    sendViewsNow(engine)
  }
}

export const publishRoom = (engine: RoomEngine): void => {
  const settling = {
    isHostConnected: isHostConnected(engine),
    now: engine.now(),
    room: engine.room
  }

  settleReadyHold(settling)
  settleTableStart(settling)
  electSpeakerWall(engine)
  noteLedger(engine)
  logDropOnce(engine)
  logRevealOnce(engine)
  commitRoom(engine)
  broadcastSoon(engine)
}

export const closeRoomEngine = (
  engine: RoomEngine,
  ending: TableEnding
): void => {
  const now = engine.now()
  const { round } = engine.room

  if (round !== null && !round.isRevealLogged) {
    round.isRevealLogged = true
    keepRoundLedger(engine, round, true)
  }

  engine.background(
    keepTableRow(
      tableRowOf({ build: env.build, ending, now, room: engine.room })
    )
  )

  engine.isClosed = true
  engine.wakeAt(null)

  if (engine.heldBroadcast !== null) {
    clearTimeout(engine.heldBroadcast)
    engine.heldBroadcast = null
  }

  if (engine.stock.timer !== null) {
    clearTimeout(engine.stock.timer)
    engine.stock.timer = null
  }

  if (!isNeverSeated(engine.room)) {
    engine.background(
      keepLiveRoom({
        ...liveRoomFactsOfEngine(engine),
        closedAt: now,
        code: engine.room.code,
        openedAt: engine.room.createdAt,
        updatedAt: now
      })
    )
  }

  engine.discard(ending)
}
