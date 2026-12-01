import type { RoundId } from '@melee/protocol/identifiers'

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
import { logger } from '@/infrastructure/logging/logger'
import { roomLogFields } from '@/infrastructure/logging/room-log-fields'
import {
  liveRoomFactsOf,
  liveRoomRowToWrite,
  type WrittenLiveRoom
} from '@/infrastructure/reports/live-room-row'
import { keepLiveRoom } from '@/infrastructure/reports/server-reports'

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
  /** The room is over: whatever holds it lets it go, and its code stops resolving. */
  discard: () => void
  now: () => number
  /** Called after every accepted change, with the whole room — rule 3 applies to storage too. */
  persist: (room: Room) => void
  /** One wake at a time, replacing the last; `null` cancels it. */
  wakeAt: (at: number | null) => void
}

export type RoomEngine = RoomPorts & {
  /**
   * The round whose clip has already been replaced once. A replacement that
   * would not load either is said to the console rather than replaced again.
   */
  clipReplacedOn: RoundId | null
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
}

export const createRoomEngine = (room: Room, ports: RoomPorts): RoomEngine => ({
  ...ports,
  clipReplacedOn: null,
  isClosed: false,
  isDrawing: false,
  liveRoomWritten: null,
  room,
  roundOnWatch: room.round,
  soundCheckSent: null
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
export const publishRoom = (engine: RoomEngine): void => {
  const settling = {
    isHostConnected: isHostConnected(engine),
    now: engine.now(),
    room: engine.room
  }

  settleReadyHold(settling)
  settleTableStart(settling)
  electSpeakerWall(engine)
  logDropOnce(engine)
  logRevealOnce(engine)
  commitRoom(engine)
  broadcastRoom(engine)
}

export const closeRoomEngine = (engine: RoomEngine): void => {
  const now = engine.now()

  engine.isClosed = true
  engine.wakeAt(null)
  engine.background(
    keepLiveRoom({
      ...liveRoomFactsOfEngine(engine),
      closedAt: now,
      code: engine.room.code,
      openedAt: engine.room.createdAt,
      updatedAt: now
    })
  )
  engine.discard()
}
