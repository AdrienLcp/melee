import { z } from 'zod'

export const ROOM_CODE_LENGTH = 4

/**
 * Room codes are read aloud and typed back, so the alphabet drops every glyph
 * pair a human confuses under stress: `I`/`1`, `O`/`0`, `S`/`5`, `Z`/`2`.
 * Generation lives in `@melee/core/room/room-code`; this is only the shape
 * the wire accepts.
 */
export const ROOM_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRTUVWXY346789'

export const roomCodeSchema = z
  .string()
  .length(ROOM_CODE_LENGTH)
  .regex(new RegExp(`^[${ROOM_CODE_ALPHABET}]+$`))

export const HOST_TOKEN_LENGTH = 8

/**
 * Minted with the room, handed to whoever created it and to nobody else. The
 * code says which room; this says who may host it, which is why a takeover can
 * be undone — the screen holding it always gets the room back.
 *
 * Same alphabet as the code because it is read off one screen and typed on
 * another, and eight characters because that is 38 bits of a secret that has to
 * survive being retyped by somebody whose laptop just died.
 */
export const hostTokenSchema = z
  .string()
  .length(HOST_TOKEN_LENGTH)
  .regex(new RegExp(`^[${ROOM_CODE_ALPHABET}]+$`))

/**
 * What admits one wall to one room, and nothing else: never the host token,
 * which would let the screen on the wall open the console and every answer. A
 * random credential minted when the host's device vouches for the screen, kept
 * by the room only as a digest, and void once the host lets the walls go.
 */
export const wallKeySchema = z.string().min(16).max(64)

export const playerIdSchema = z.string().min(1).max(64)
export const roundIdSchema = z.string().min(1).max(64)

/**
 * No session id shorter is read: the id is the whole of what reclaims a seat,
 * so a client choosing a one-character one would hand its seat to the first
 * guess. Sixteen is what one was minted at before `newSessionId` drew 43, and a
 * screen keeps its id for a day.
 */
export const SESSION_ID_MIN_LENGTH = 16

/**
 * Held in the client's `localStorage` and replayed in `hello`. It is what lets
 * a player who locks their screen, loses signal or reloads come back to the
 * same seat with the same score instead of joining as a stranger.
 */
export const sessionIdSchema = z.string().min(SESSION_ID_MIN_LENGTH).max(64)

/**
 * Exported because the fields a name is typed into cap themselves on it: a
 * nickname the schema refuses is a `hello` the server cannot even read, so the
 * refusal never reaches the form that would explain it.
 */
export const NICKNAME_MAX_LENGTH = 20

export const nicknameSchema = z.string().trim().min(1).max(NICKNAME_MAX_LENGTH)

/** Server clock, milliseconds since the epoch. Never a client-supplied value. */
export const serverTimeSchema = z.number().int().nonnegative()

export type RoomCode = z.infer<typeof roomCodeSchema>
export type HostToken = z.infer<typeof hostTokenSchema>
export type WallKey = z.infer<typeof wallKeySchema>
export type PlayerId = z.infer<typeof playerIdSchema>
export type RoundId = z.infer<typeof roundIdSchema>
export type SessionId = z.infer<typeof sessionIdSchema>
export type Nickname = z.infer<typeof nicknameSchema>
export type ServerTime = z.infer<typeof serverTimeSchema>
