import type { GameKind } from '@melee/protocol/game'
import type { HostToken, RoomCode } from '@melee/protocol/identifiers'
import type { Locale } from '@melee/protocol/locale'

import { generateRoomCode } from '@melee/core/room/room-code'

import { newRoom, type TableMarks } from '@/domain/room/new-room'
import type { Room } from '@/domain/room/room'
import { clipUrlOf } from '@/domain/round/clip-url'
import { nowMs } from '@/infrastructure/clock'
import type { RoomDoor } from '@/infrastructure/http/http-ports'
import { newHostToken } from '@/infrastructure/ids'
import { logger } from '@/infrastructure/logging/logger'
import type { Connection } from '@/infrastructure/messaging/connection'
import {
  commitRoom,
  createRoomEngine,
  type RoomEngine
} from '@/infrastructure/messaging/room-engine'
import { wakeRoom } from '@/infrastructure/messaging/round-conductor'
import { issueWallKey } from '@/infrastructure/messaging/wall-keys'
import { keepChallengeAhead } from '@/infrastructure/questions/challenge-dealer'
import { digestOf } from '@/infrastructure/secret-digest'

/**
 * Every room this process holds, in memory and nowhere else: a restart or a
 * deploy ends every party in progress. It is the one process-wide table left,
 * and it lives until rooms move to an object of their own each.
 */
const engines = new Map<RoomCode, RoomEngine>()

/** The codes whose last room its host closed, until a room is dealt the code again. */
const closedByHost = new Set<RoomCode>()

const MAX_CODE_ATTEMPTS = 20

export const wasClosedByHost = (code: RoomCode): boolean =>
  closedByHost.has(code)

export const findRoomEngine = (code: RoomCode): RoomEngine | null =>
  engines.get(code) ?? null

export const openRoomInProcess = ({
  games,
  locale,
  marks
}: {
  games: readonly GameKind[]
  locale: Locale
  marks?: TableMarks
}): { engine: RoomEngine; hostToken: HostToken } | null => {
  const code = drawUnusedCode()

  if (code === null) {
    return null
  }

  const hostToken = newHostToken()
  const engine = engineFor(
    newRoom({
      code,
      games,
      hostTokenDigest: digestOf(hostToken),
      locale,
      marks,
      now: nowMs()
    })
  )

  keepChallengeAhead(engine.room)
  closedByHost.delete(code)
  engines.set(code, engine)
  commitRoom(engine)

  return { engine, hostToken }
}

/** Exported for the restore test: a room rebuilt from a snapshot, with nothing else surviving. */
export const engineFor = (room: Room): RoomEngine => {
  const connections = new Set<Connection>()
  let wake: ReturnType<typeof setTimeout> | null = null

  const engine: RoomEngine = createRoomEngine(room, {
    background: (task) => {
      void task
    },
    connections: {
      add: (connection) => {
        connections.add(connection)
      },
      all: () => [...connections],
      remove: (connection) => {
        connections.delete(connection)
      }
    },
    discard: (ending) => {
      if (engines.get(room.code) === engine) {
        engines.delete(room.code)
      }

      if (ending === 'closed') {
        closedByHost.add(room.code)
      }
    },
    now: nowMs,
    // Cloned as the Durable Object's storage clones it, so a room the Worker
    // could not store fails here too.
    persist: (current) => {
      structuredClone(current)
    },
    wakeAt: (at) => {
      if (wake !== null) {
        clearTimeout(wake)
        wake = null
      }

      if (at === null) {
        return
      }

      wake = setTimeout(
        () => {
          wake = null
          void wakeRoom(engine)
        },
        Math.max(0, at - nowMs())
      )

      wake.unref()
    }
  })

  return engine
}

/**
 * 28^4 codes against a handful of live rooms, so a collision is a curiosity
 * rather than a risk — but a silent overwrite would drop a game in progress,
 * and retrying costs nothing.
 */
const drawUnusedCode = (): RoomCode | null => {
  for (let attempt = 0; attempt < MAX_CODE_ATTEMPTS; attempt++) {
    const code = generateRoomCode()

    if (!engines.has(code)) {
      return code
    }
  }

  logger.error('Exhausted room code attempts', { liveRooms: engines.size })

  return null
}

export const inProcessRoomDoor: RoomDoor = {
  clipUrl: async ({ clipId, code }) =>
    clipUrlOf({ clipId, room: findRoomEngine(code)?.room ?? null }),
  issueWallKey: async ({ code, hostToken }) =>
    issueWallKey({ engine: findRoomEngine(code), hostToken }),
  openRoom: async (input) => {
    const opened = openRoomInProcess(input)

    return opened === null
      ? null
      : { code: opened.engine.room.code, hostToken: opened.hostToken }
  },
  roomExists: async (code) => findRoomEngine(code) !== null
}
