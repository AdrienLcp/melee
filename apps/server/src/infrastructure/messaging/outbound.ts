import type { ChatContent } from '@melee/protocol/chat'
import { encodeChecked } from '@melee/protocol/codec'
import type { ProtocolErrorCode } from '@melee/protocol/error-code'
import type { PlayerId, SessionId } from '@melee/protocol/identifiers'
import {
  hostServerMessageSchema,
  playerServerMessageSchema,
  roomChatMessageSchema,
  protocolErrorMessageSchema,
  timePongMessageSchema,
  type WallServerMessage,
  wallServerMessageSchema
} from '@melee/protocol/server-message'
import type { WallScreen } from '@melee/protocol/sound'
import { PROTOCOL_VERSION } from '@melee/protocol/version'

import type { Room } from '@/domain/room/room'
import { toHostView, toPlayerView, toWallView } from '@/domain/room/room-view'

import type { Connection, Outbound } from './connection'
import { electSpeakerWall, isHostConnected, wallsOf } from './room-connections'
import type { RoomEngine } from './room-engine'

export const sendError = (
  outbound: Outbound,
  {
    code,
    fatal,
    message
  }: { code: ProtocolErrorCode; fatal: boolean; message: string }
): void => {
  outbound.send(
    encodeChecked(protocolErrorMessageSchema, {
      code,
      fatal,
      message,
      type: 'error'
    })
  )
  outbound.onRefusal?.(code)
}

/** A wall frame that is not a view: the sound check's start and stop, and the console's ask to say which wall is which. */
export const sendToWall = (
  outbound: Outbound,
  frame: Extract<
    WallServerMessage,
    { type: 'wall.identify' | 'wall.stopSoundTest' | 'wall.testSound' }
  >
): void => {
  outbound.send(encodeChecked(wallServerMessageSchema, frame))
}

/** What a seat said, to every screen at once, the seat's own included. */
export const broadcastChat = (
  engine: RoomEngine,
  { content, playerId }: { content: ChatContent; playerId: PlayerId }
): void => {
  for (const connection of engine.connections.all()) {
    connection.send(
      encodeChecked(roomChatMessageSchema, {
        content,
        playerId,
        type: 'room.chat'
      })
    )
  }
}

export const sendPong = (
  outbound: Outbound,
  { clientSentAt, serverTime }: { clientSentAt: number; serverTime: number }
): void => {
  outbound.send(
    encodeChecked(timePongMessageSchema, {
      clientSentAt,
      serverTime,
      type: 'time.pong'
    })
  )
}

/**
 * The one place a connection's role picks its view, for the welcome and every
 * update alike. Encoding runs through the role's own schema, so a field that
 * reached the wrong projection by mistake is stripped before it leaves the
 * process rather than shipped — see `encodeChecked`.
 */
const encodeViewFor = (
  connection: Connection,
  {
    envelope,
    isHostThere,
    now,
    room,
    walls
  }: {
    envelope:
      | {
          protocolVersion: number
          serverTime: number
          sessionId: SessionId
          type: 'welcome'
        }
      | { type: 'room.updated' }
    isHostThere: boolean
    now: number
    room: Room
    walls: readonly WallScreen[]
  }
): string => {
  const isWallThere = walls.length > 0

  switch (connection.role) {
    case 'host': {
      return encodeChecked(hostServerMessageSchema, {
        ...envelope,
        view: toHostView({
          isHostConnected: isHostThere,
          now,
          room,
          seatId: connection.playerId,
          walls
        })
      })
    }

    case 'player': {
      return encodeChecked(playerServerMessageSchema, {
        ...envelope,
        view: toPlayerView({
          isHostConnected: isHostThere,
          isWallConnected: isWallThere,
          now,
          room,
          youId: connection.playerId
        })
      })
    }

    case 'wall': {
      return encodeChecked(wallServerMessageSchema, {
        ...envelope,
        view: toWallView({
          isHostConnected: isHostThere,
          now,
          room,
          wall: connection,
          wallCount: walls.length
        })
      })
    }
  }
}

/**
 * One entry per wall session: a wall reloading can be seated again a moment
 * before its old socket is seen to close.
 */
const wallScreensOf = (engine: RoomEngine): WallScreen[] =>
  [
    ...new Map(
      wallsOf(engine).map(({ aspect, isSpeaker, number, sessionId }) => [
        sessionId,
        { aspect, id: sessionId, isSpeaker, number }
      ])
    ).values()
  ].toSorted((one, other) => one.number - other.number)

export const sendWelcome = (
  connection: Connection,
  { engine, sessionId }: { engine: RoomEngine; sessionId: SessionId }
): void => {
  const now = engine.now()

  electSpeakerWall(engine)
  connection.send(
    encodeViewFor(connection, {
      envelope: {
        protocolVersion: PROTOCOL_VERSION,
        serverTime: now,
        sessionId,
        type: 'welcome'
      },
      isHostThere: isHostConnected(engine),
      now,
      room: engine.room,
      walls: wallScreensOf(engine)
    })
  )
}

/**
 * Each socket receives its whole role-scoped view, never a delta. The speaker
 * is elected before this, by `publishRoom`, so the stored room names it too.
 */
export const broadcastRoom = (engine: RoomEngine): void => {
  const isHostThere = isHostConnected(engine)
  const walls = wallScreensOf(engine)
  const now = engine.now()

  for (const connection of engine.connections.all()) {
    connection.send(
      encodeViewFor(connection, {
        envelope: { type: 'room.updated' },
        isHostThere,
        now,
        room: engine.room,
        walls
      })
    )
  }
}
