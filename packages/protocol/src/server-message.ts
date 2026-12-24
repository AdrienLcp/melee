import { z } from 'zod'

import { chatContentSchema } from './chat'
import { protocolErrorCodeSchema } from './error-code'
import {
  playerIdSchema,
  serverTimeSchema,
  sessionIdSchema
} from './identifiers'
import {
  hostRoomViewSchema,
  playerRoomViewSchema,
  wallRoomViewSchema
} from './room'
import { soundCheckUrlSchema } from './sound'

/**
 * Mirrors `time.ping` back with the server's own clock reading. The client
 * needs its original send time to compute the round trip, and echoing it keeps
 * the server stateless across the handshake.
 */
export const timePongMessageSchema = z.object({
  clientSentAt: z.number().int().nonnegative(),
  serverTime: serverTimeSchema,
  type: z.literal('time.pong')
})

/**
 * The reason a socket that never said hello is closed on. Shared so a screen
 * can tell it from a frame it built wrong: a browser that froze the page — a
 * locked phone — says its hello late, and its reconnect is the whole cure.
 */
export const HELLO_DEADLINE_REFUSAL = 'No hello before the deadline'

export const protocolErrorMessageSchema = z.object({
  code: protocolErrorCodeSchema,
  /** The socket is being closed after this frame; reconnecting will not help. */
  fatal: z.boolean(),
  message: z.string(),
  type: z.literal('error')
})

const welcomeFields = {
  protocolVersion: z.number().int().positive(),
  serverTime: serverTimeSchema,
  /** Persist it: replaying it in `hello` is what reclaims this seat after a reload. */
  sessionId: sessionIdSchema,
  type: z.literal('welcome')
}

export const hostWelcomeMessageSchema = z.object({
  ...welcomeFields,
  view: hostRoomViewSchema
})

export const playerWelcomeMessageSchema = z.object({
  ...welcomeFields,
  view: playerRoomViewSchema
})

export const wallWelcomeMessageSchema = z.object({
  ...welcomeFields,
  view: wallRoomViewSchema
})

/**
 * The only broadcast in the protocol: after any state change the server sends
 * each socket its whole role-scoped view. A room holds at most
 * `MAX_PLAYERS_PER_ROOM` players and changes at human speed, so the snapshot
 * costs a few hundred bytes and removes every way for a client to hold a
 * partially-applied delta — see `docs/realtime-protocol.md`.
 */
export const hostRoomUpdatedMessageSchema = z.object({
  type: z.literal('room.updated'),
  view: hostRoomViewSchema
})

export const playerRoomUpdatedMessageSchema = z.object({
  type: z.literal('room.updated'),
  view: playerRoomViewSchema
})

export const wallRoomUpdatedMessageSchema = z.object({
  type: z.literal('room.updated'),
  view: wallRoomViewSchema
})

/**
 * The two frames that are not a view, both to the wall that is the speaker:
 * a sample to play now, and the word to cut it short. An event rather than
 * state, because a wall reloading an hour later must not play it again.
 */
export const wallTestSoundMessageSchema = z.object({
  checkId: z.number().int(),
  type: z.literal('wall.testSound'),
  url: soundCheckUrlSchema
})

export const wallStopSoundTestMessageSchema = z.object({
  type: z.literal('wall.stopSoundTest')
})

/**
 * To every wall when the console asks which is which: the screen shows its own
 * number — which its view already carries — for a moment. An event, for the
 * same reason as the two above.
 */
export const wallIdentifyMessageSchema = z.object({
  type: z.literal('wall.identify')
})

/**
 * What a seat just said, to every screen in the room. An event and not a
 * field of the view: a bubble lasts seconds, and a screen arriving after it
 * has missed it.
 */
export const roomChatMessageSchema = z.object({
  content: chatContentSchema,
  playerId: playerIdSchema,
  type: z.literal('room.chat')
})

/**
 * Split by role so that handing a player the answer is a compile error rather
 * than a review comment: only the host variants reference `hostRoomViewSchema`,
 * the one place `HostTrack` — title, artist, audio — reaches the wire before a
 * reveal.
 */
export const hostServerMessageSchema = z.discriminatedUnion('type', [
  hostWelcomeMessageSchema,
  hostRoomUpdatedMessageSchema,
  roomChatMessageSchema,
  timePongMessageSchema,
  protocolErrorMessageSchema
])

export const playerServerMessageSchema = z.discriminatedUnion('type', [
  playerWelcomeMessageSchema,
  playerRoomUpdatedMessageSchema,
  roomChatMessageSchema,
  timePongMessageSchema,
  protocolErrorMessageSchema
])

export const wallServerMessageSchema = z.discriminatedUnion('type', [
  wallWelcomeMessageSchema,
  wallRoomUpdatedMessageSchema,
  roomChatMessageSchema,
  wallTestSoundMessageSchema,
  wallStopSoundTestMessageSchema,
  wallIdentifyMessageSchema,
  timePongMessageSchema,
  protocolErrorMessageSchema
])

export type ProtocolErrorMessage = z.infer<typeof protocolErrorMessageSchema>
export type RoomChatMessage = z.infer<typeof roomChatMessageSchema>
export type HostServerMessage = z.infer<typeof hostServerMessageSchema>
export type PlayerServerMessage = z.infer<typeof playerServerMessageSchema>
export type WallServerMessage = z.infer<typeof wallServerMessageSchema>
export type ServerMessage =
  | HostServerMessage
  | PlayerServerMessage
  | WallServerMessage
