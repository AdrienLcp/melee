import { removeStored, writeStoredJson } from '@adrienlcp/safe-storage'
import { z } from 'zod'

import { connectionRoleSchema } from '@melee/protocol/client-message'
import {
  type HostToken,
  hostTokenSchema,
  type Nickname,
  nicknameSchema,
  type RoomCode,
  roomCodeSchema,
  type SessionId,
  sessionIdSchema
} from '@melee/protocol/identifiers'

import { newSessionId } from '@melee/core/room/session-id'
import {
  forgetSeat,
  hostedRoomCodes,
  hostTokenFor,
  hostTokensWithout,
  type RememberedHostToken,
  type RememberedSeat,
  rememberedSeatFor,
  rememberHostToken,
  rememberSeat,
  type SeatScope,
  stillRemembered
} from '@melee/core/room/session-memory'

import { nowMs } from '@/infrastructure/clock'

import { readStoredWithSchema } from './read-stored-with-schema'

export const SEATS_KEY = 'melee:seats'
export const HOST_TOKENS_KEY = 'melee:host-tokens'
const ONE_KEY_EACH_PREFIX = 'taverla:session:'

/**
 * `nickname` defaults rather than being required, because this store predates
 * it: a blob written by the previous build has no such field, and a required one
 * would fail the whole array and cost every device its seats on the deploy that
 * added it.
 */
const rememberedSeatsSchema = z.array(
  z.object({
    at: z.number(),
    nickname: nicknameSchema.nullable().default(null),
    role: connectionRoleSchema,
    roomCode: roomCodeSchema,
    sessionId: sessionIdSchema
  })
)

const rememberedHostTokensSchema = z.array(
  z.object({
    at: z.number(),
    hostToken: hostTokenSchema,
    roomCode: roomCodeSchema
  })
)

/**
 * The session id is minted by the client, not the server, and that is
 * load-bearing rather than stylistic: React's StrictMode opens a socket, tears
 * it down and opens another, and the server can still be holding the first when
 * the second says hello. A client-supplied id makes the second connection a
 * *reclaim* of the same seat instead of a stranger fighting for it — the same
 * path a player takes when they reconnect after a screen lock.
 *
 * Nothing is stored until the room answers (`keepSession`): a page left before
 * its code is refused would otherwise keep a seat nobody granted, and the home
 * reads a stored seat as a device that has sat at a table. Until then the id is
 * held in memory, where a second socket finds it.
 */
export const sessionIdFor = (scope: SeatScope): SessionId => {
  const remembered = claimedSeatFor({ ...scope, seats: readSeats() })

  if (remembered !== null) {
    return remembered.sessionId
  }

  const key = seatKey(scope)
  const sessionId = mintedIds.get(key) ?? newSessionId()

  mintedIds.set(key, sessionId)

  return sessionId
}

/**
 * Stores the claim the room has just answered with a view, stamped now: that is
 * the moment the device can say which of the seats it remembers is worth
 * keeping.
 *
 * Every access is guarded: `localStorage` throws outright in a Safari private
 * window. The degradation is losing the ability to reclaim a seat, which beats
 * a blank page.
 */
export const keepSession = ({
  sessionId,
  ...scope
}: SeatScope & { sessionId: SessionId }): void => {
  const seats = readSeats()

  writeSeats(
    rememberSeat({
      ...scope,
      at: nowMs(),
      nickname: claimedSeatFor({ ...scope, seats })?.nickname ?? null,
      seats,
      sessionId
    })
  )
}

/** The ids this page has said hello under, answered or not. */
const mintedIds = new Map<string, SessionId>()

const seatKey = ({ role, roomCode }: SeatScope): string => `${role}:${roomCode}`

/**
 * The name this screen holds a seat under in this room, and `null` when it holds
 * none. The console is what needs it: a host takes a seat by putting a nickname
 * on the `hello`, so a tab discarded on a screen lock — routine on Android, and
 * a reload rather than a socket blink — used to come back saying nothing and be
 * seated nowhere, with no way to ask again until the game ended.
 */
export const readSeatNickname = (scope: SeatScope): Nickname | null =>
  claimedSeatFor({ ...scope, seats: readSeats() })?.nickname ?? null

/**
 * A console holding no token claims the room with the seat this device holds
 * at its table, when it holds one: the server hands a room on without its
 * token only to a session already seated there, which is the player around
 * the table taking over from a console whose battery died — and they keep
 * their seat and score doing it. A screen holding the token needs no seat to
 * claim with, and keeps its own: one browser hosting in a tab and playing in
 * another must not trade identities.
 */
const claimedSeatFor = ({
  seats,
  ...scope
}: SeatScope & { seats: RememberedSeat[] }): RememberedSeat | null => {
  const tableSeat =
    scope.role === 'host' && readHostToken(scope.roomCode) === null
      ? rememberedSeatFor({ role: 'player', roomCode: scope.roomCode, seats })
      : null

  return tableSeat ?? rememberedSeatFor({ ...scope, seats })
}

/**
 * Parsed here rather than trusted, because the whole store is read through one
 * schema: a name the contract refuses would fail the array on the next read and
 * take every other seat down with it.
 */
export const writeSeatNickname = ({
  nickname,
  ...scope
}: SeatScope & { nickname: string }): void => {
  const parsed = nicknameSchema.safeParse(nickname)

  if (!parsed.success) {
    return
  }

  keepSeatNickname(scope, parsed.data)
}

/** Called when the seat is given up on purpose; the room is still this screen's. */
export const forgetSeatNickname = (scope: SeatScope): void => {
  keepSeatNickname(scope, null)
}

const keepSeatNickname = (
  scope: SeatScope,
  nickname: Nickname | null
): void => {
  const seats = readSeats()

  writeSeats(
    rememberSeat({
      ...scope,
      at: nowMs(),
      nickname,
      seats,
      sessionId:
        rememberedSeatFor({ ...scope, seats })?.sessionId ?? sessionIdFor(scope)
    })
  )
}

/**
 * Written the moment a room is created, before any socket opens, and again when
 * somebody types the token onto a second screen.
 *
 * A key of its own rather than a field on the host seat: a console displaced
 * from its own room is refused with a code that voids the seat, and a token
 * dropped along with it would leave the room's owner unable to take it back —
 * which is the whole of what a token is for.
 */
export const writeHostToken = ({
  hostToken,
  roomCode
}: {
  hostToken: HostToken
  roomCode: RoomCode
}): void => {
  writeHostTokens(
    rememberHostToken({
      at: nowMs(),
      hostToken,
      roomCode,
      tokens: readHostTokens()
    })
  )
}

export const readHostToken = (roomCode: RoomCode): HostToken | null =>
  hostTokenFor({ roomCode, tokens: readHostTokens() })

/** Called when the room is disbanded: the code stops resolving, so this opens nothing. */
export const forgetHostToken = (roomCode: RoomCode): void => {
  writeHostTokens(hostTokensWithout({ roomCode, tokens: readHostTokens() }))
}

/** Every room whose console this device can reopen, newest first, before the server is asked which still resolve. */
export const readHostedRoomCodes = (): RoomCode[] =>
  hostedRoomCodes(readHostTokens())

/**
 * The code has stopped resolving, so nothing this device holds for it opens
 * anything: the token, the console's seat and the player's all go together. It
 * keeps the eight slots each store has for rooms that still exist, which is what
 * stops a device that plays often pushing a live room out with dead ones.
 */
export const forgetRoom = (roomCode: RoomCode): void => {
  forgetHostToken(roomCode)
  forgetSessionId({ role: 'host', roomCode })
  forgetSessionId({ role: 'player', roomCode })
}

/**
 * Called when a player gives their seat up on purpose, or when a host disbands
 * the room they were running. Keeping the claim would not break anything — the
 * server no longer knows it, so a return would be a new arrival either way — but
 * a claim on a seat that has been handed back is a lie this device would
 * otherwise carry until it aged out.
 */
export const forgetSessionId = (scope: SeatScope): void => {
  mintedIds.delete(seatKey(scope))
  writeSeats(forgetSeat({ ...scope, seats: readSeats() }))
}

/**
 * A seat used to be a `localStorage` key of its own, and nothing ever removed
 * one — a browser that had played thirty rooms held thirty keys, all but the
 * last naming a code that stopped resolving the same evening.
 *
 * They are dropped rather than carried over, and that costs a device upgrading
 * mid-round its seat: they are undated, so the eight worth keeping cannot be
 * told from the seventy that are not.
 */
const dropSeatsKeptOneKeyEach = (): void => {
  try {
    for (const key of Object.keys(localStorage)) {
      if (key.startsWith(ONE_KEY_EACH_PREFIX)) {
        removeStored(key)
      }
    }
  } catch {
    return
  }
}

const readSeats = (): RememberedSeat[] => {
  const stored = readStoredWithSchema({
    key: SEATS_KEY,
    schema: rememberedSeatsSchema
  })

  if (stored.status === 'failure') {
    return []
  }

  if (stored.data === null) {
    dropSeatsKeptOneKeyEach()

    return []
  }

  const seats = stillRemembered({ kept: stored.data, now: nowMs() })

  if (seats.length < stored.data.length) {
    writeSeats(seats)
  }

  return seats
}

const writeSeats = (seats: RememberedSeat[]): void => {
  writeStoredJson({ key: SEATS_KEY, value: seats })
}

const readHostTokens = (): RememberedHostToken[] => {
  const stored = readStoredWithSchema({
    key: HOST_TOKENS_KEY,
    schema: rememberedHostTokensSchema
  })

  if (stored.status === 'failure' || stored.data === null) {
    return []
  }

  const tokens = stillRemembered({ kept: stored.data, now: nowMs() })

  if (tokens.length < stored.data.length) {
    writeHostTokens(tokens)
  }

  return tokens
}

const writeHostTokens = (tokens: RememberedHostToken[]): void => {
  writeStoredJson({ key: HOST_TOKENS_KEY, value: tokens })
}
