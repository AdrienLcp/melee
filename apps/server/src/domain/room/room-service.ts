import { Result } from '@adrienlcp/result'

import type { Nickname, PlayerId, SessionId } from '@melee/protocol/identifiers'
import { MAX_PLAYERS_PER_ROOM, type RoomSettings } from '@melee/protocol/room'
import type { PawnPiece } from '@melee/protocol/team'

import {
  isPawnPieceFree,
  pawnPieceForArrival
} from '@melee/core/board/pawn-piece'
import { randomUnit } from '@melee/core/helpers/random'
import { decksFollowingLineUp } from '@melee/core/room/evening-decks'
import { guestNumberRead } from '@melee/core/room/guest-name'
import { dealsOf, orderDealsOf } from '@melee/core/room/line-up-deals'
import { playedPerEntry } from '@melee/core/room/next-game'
import { isRoundInPlay } from '@melee/core/room/room-phase'
import { dealtOrder } from '@melee/core/room/running-order'
import { isAbandoned } from '@melee/core/room/seat-presence'

import type { Participant, Room } from './room'
import { isSameDigest, type SecretDigest } from './secret-digest'

export type JoinError =
  | 'nickname_of_away_seat'
  | 'nickname_taken'
  | 'room_full'
  | 'room_plays_aloud'
export type HostClaimError = 'host_already_connected' | 'host_reconnecting'

export const touch = (room: Room, now: number): void => {
  room.lastActivityAt = now
}

/**
 * A player who reloads, locks their screen or drops off Wi-Fi comes back with
 * the `sessionId` they stored, and reclaims the same seat and score. Only when
 * no seat matches is a new participant created — which is why the nickname
 * clash check runs against *other* participants, never against the returning
 * one.
 *
 * **A returning seat keeps the name it holds**, whatever the `hello` says.
 * Renaming is `player.rename`'s job, and a screen that renamed itself carries
 * the old name in memory until it reloads: honouring the hello here would let a
 * Wi-Fi blink undo a rename nobody asked to undo. The pawn's piece follows the
 * same rule: `askedPiece` is asked for a new seat only.
 *
 * **A claim lost is not a seat lost.** A device can come back with a session
 * nobody holds — the QR opened in a scanner's browser and then the real one —
 * and a name held by a seat whose screen is away is that player far more often
 * than a namesake. The join is refused with `nickname_of_away_seat`, and the
 * same name sent again with `takesBackAwaySeat` takes the seat over, score and
 * all. Never a connected seat, and never the console's own.
 *
 * **A screen that says no name is seated all the same**, as the table's next
 * guest (`dealGuestSeat`): no name is asked before a seat is taken, and the
 * seat is named from its own lobby or the menu once it is held.
 */
export const joinAsPlayer = ({
  askedPiece,
  newPlayerId,
  nickname,
  now,
  room,
  sessionId,
  takesBackAwaySeat = false
}: {
  /** The piece this device last played as, and `null` from one that never picked. */
  askedPiece: PawnPiece | null
  newPlayerId: PlayerId
  /** `null` from a screen that holds no name: a new seat is the table's next guest. */
  nickname: Nickname | null
  now: number
  room: Room
  sessionId: SessionId
  /** The screen said it is the away seat holding `nickname`. */
  takesBackAwaySeat?: boolean
}): Result<Participant, JoinError> => {
  touch(room, now)

  const existing = [...room.players.values()].find(
    (participant) => participant.sessionId === sessionId
  )

  if (existing !== undefined) {
    existing.disconnectedAt = null
    existing.isConnected = true

    return Result.success(existing)
  }

  if (room.settings.teams.kind === 'aloud') {
    return Result.failure('room_plays_aloud')
  }

  const namesake =
    nickname === null ? undefined : seatNamed({ nickname, room, sessionId })

  if (namesake !== undefined) {
    if (namesake.isConnected || namesake.sessionId === room.hostSessionId) {
      return Result.failure('nickname_taken')
    }

    if (!takesBackAwaySeat) {
      return Result.failure('nickname_of_away_seat')
    }

    // The number goes with the seat: dealt again to the session that lost it,
    // it would name two guests.
    if (namesake.guestNumber !== undefined) {
      room.guestNumbers.delete(namesake.sessionId)
      rememberGuest({ guestNumber: namesake.guestNumber, room, sessionId })
    }

    namesake.sessionId = sessionId
    namesake.disconnectedAt = null
    namesake.isConnected = true
    namesake.seatedAt = now

    return Result.success(namesake)
  }

  // A guest's wording no seat holds is still the table's: the guest dealt
  // that number later would read as this seat.
  if (nickname !== null && guestNumberRead(nickname) !== null) {
    return Result.failure('nickname_taken')
  }

  if (room.players.size >= MAX_PLAYERS_PER_ROOM) {
    return Result.failure('room_full')
  }

  const piece = pawnPieceForArrival({
    asked: askedPiece,
    heldByOthers: [...room.players.values()]
  })
  const participant: Participant = {
    bankedCase: 0,
    colour: piece.colour,
    disconnectedAt: null,
    head: piece.head,
    id: newPlayerId,
    isConnected: true,
    isReady: false,
    ...(nickname === null ? dealGuestSeat({ room, sessionId }) : { nickname }),
    score: 0,
    seatedAt: now,
    sessionId,
    teamId: null
  }

  room.players.set(participant.id, participant)

  return Result.success(participant)
}

/**
 * The sessions whose guest number a room keeps, the oldest forgotten first:
 * four full tables of them, so only a page opening sockets in a loop gets
 * there, and it must not grow the stored room without end.
 */
const MOST_GUESTS_REMEMBERED = 4 * MAX_PLAYERS_PER_ROOM

const rememberGuest = ({
  guestNumber,
  room,
  sessionId
}: {
  guestNumber: number
  room: Room
  sessionId: SessionId
}): void => {
  room.guestNumbers.set(sessionId, guestNumber)

  const [oldest] = room.guestNumbers.keys()

  if (oldest !== undefined && room.guestNumbers.size > MOST_GUESTS_REMEMBERED) {
    room.guestNumbers.delete(oldest)
  }
}

/**
 * What a guest's seat is held under: a number of the table's own — the one
 * this session was dealt before, since a phone sent to the background in the
 * lobby loses its seat and is the same guest when it is back, else the next
 * after the last one dealt, so a guest that goes never hands its number on —
 * and the server's wording of it. No screen prints that wording — each writes the
 * number in its own language — and no seat can type any of them as its name
 * (`guestNumberRead`), so a number is never another seat's.
 */
const dealGuestSeat = ({
  room,
  sessionId
}: {
  room: Room
  sessionId: SessionId
}): Required<Pick<Participant, 'guestNumber' | 'nickname'>> => {
  let guestNumber = room.guestNumbers.get(sessionId)

  if (guestNumber === undefined) {
    room.guestsDealt += 1
    guestNumber = room.guestsDealt
    rememberGuest({ guestNumber, room, sessionId })
  }

  return { guestNumber, nickname: `Guest ${guestNumber}` }
}

/**
 * Whether a seat is only a place taken on arrival, which its screen leaving
 * gives back at once: a guest in a lobby with nothing to its name. A screen
 * that opens the link and goes would otherwise leave an away seat the table's
 * start waits on and the room's size counts.
 */
export const isSeatOnlyAnArrival = ({
  participant,
  room
}: {
  participant: Participant
  room: Room
}): boolean =>
  room.phase === 'lobby' &&
  participant.guestNumber !== undefined &&
  participant.score === 0 &&
  participant.bankedCase === 0

/**
 * A seat renaming itself, which is not a join: nothing is created and a full
 * room has no bearing on it. Only the clash still applies, and it excludes this
 * seat's own session the same way a returning player's does. A guest that
 * names itself is a guest no longer — and no name reads as a guest's seat,
 * save a guest's own, which leaves it the guest it is.
 */
export const renameSeat = ({
  nickname,
  now,
  participant,
  room
}: {
  nickname: Nickname
  now: number
  participant: Participant
  room: Room
}): Result<Participant, 'nickname_taken'> => {
  touch(room, now)

  const guestNumber = guestNumberRead(nickname)

  if (guestNumber !== null) {
    return guestNumber === participant.guestNumber
      ? Result.success(participant)
      : Result.failure('nickname_taken')
  }

  if (isNicknameTaken({ nickname, room, sessionId: participant.sessionId })) {
    return Result.failure('nickname_taken')
  }

  participant.nickname = nickname
  participant.guestNumber = undefined

  return Result.success(participant)
}

/**
 * A seat changing its piece: refused while a round is in play, when a pawn
 * changing looks loses the room the track, and for a piece another seat holds.
 */
export const recolourSeat = ({
  now,
  participant,
  piece,
  room
}: {
  now: number
  participant: Participant
  piece: PawnPiece
  room: Room
}): Result<Participant, 'colour_taken' | 'wrong_phase'> => {
  if (isRoundInPlay(room.phase)) {
    return Result.failure('wrong_phase')
  }

  const heldByOthers = [...room.players.values()].filter(
    (other) => other !== participant
  )

  if (!isPawnPieceFree({ heldByOthers, piece })) {
    return Result.failure('colour_taken')
  }

  participant.colour = piece.colour
  participant.head = piece.head
  touch(room, now)

  return Result.success(participant)
}

/**
 * How long the room stays the previous console's after its socket dies. A lid
 * closing, a Wi-Fi handover and a reload all land well inside it, and the screen
 * that comes back is the one that was already hosting.
 *
 * It runs out rather than holding, because the console that is never coming back
 * is the same shape as the one blinking: a minute of a refusal is an evening
 * saved, where a room nobody can pick up is the party over. What the token
 * changes is that neither is final — the screen that holds it takes the room
 * back whatever happened while it was gone.
 */
export const HOST_RECLAIM_GRACE_MS = 60 * 1_000

/**
 * `isHostConnected` comes from the messaging layer: a room whose host closed
 * their laptop still carries their `hostSessionId`, and the difference between
 * "the host is reloading" and "a second screen is trying to take over" is
 * whether a socket is currently attached.
 *
 * Without the token, only a screen already seated at the table may pick the
 * room up: the rescue is somebody around it taking over from a dead battery,
 * and the code alone — four characters, read aloud — would hand a stranger
 * every answer once the console blinked for a minute. See `mayRescueTheRoom`
 * for which seat counts as already there.
 */
const refuseHostClaim = ({
  hostTokenDigest,
  isHostConnected,
  now,
  room,
  sessionId
}: {
  hostTokenDigest: SecretDigest | null
  isHostConnected: boolean
  now: number
  room: Room
  sessionId: SessionId
}): HostClaimError | null => {
  if (
    (hostTokenDigest !== null &&
      isSameDigest(hostTokenDigest, room.hostTokenDigest)) ||
    room.hostSessionId === sessionId
  ) {
    return null
  }

  if (isHostConnected) {
    return 'host_already_connected'
  }

  return mayRescueTheRoom({ now, room, sessionId }) ? null : 'host_reconnecting'
}

/**
 * A seat counts as already at the table when its session took it before the
 * console left: the console was there to see it arrive, and to remove it.
 * Joining with the code once the console is gone, or taking over an away seat
 * by its name (`takesBackAwaySeat`, which stamps the seat afresh), is the code
 * alone with one more step — the second shows no new seat at all.
 *
 * A room no console ever claimed has lost none, so nothing rescues it. A seat
 * need not be connected: the rescuing phone closes its seat's socket to open
 * the console, and the session is what proves it sat down in time.
 */
const mayRescueTheRoom = ({
  now,
  room,
  sessionId
}: {
  now: number
  room: Room
  sessionId: SessionId
}): boolean => {
  const { hostLeftAt } = room

  if (hostLeftAt === null || now - hostLeftAt < HOST_RECLAIM_GRACE_MS) {
    return false
  }

  return [...room.players.values()].some(
    (participant) =>
      participant.sessionId === sessionId && participant.seatedAt < hostLeftAt
  )
}

export const claimHost = ({
  hostTokenDigest,
  isHostConnected,
  now,
  room,
  sessionId
}: {
  /** Of the token replayed from the claiming screen's storage; `null` when it holds none. */
  hostTokenDigest: SecretDigest | null
  isHostConnected: boolean
  now: number
  room: Room
  sessionId: SessionId
}): Result<void, HostClaimError> => {
  touch(room, now)

  const refusal = refuseHostClaim({
    hostTokenDigest,
    isHostConnected,
    now,
    room,
    sessionId
  })

  if (refusal !== null) {
    return Result.failure(refusal)
  }

  room.hostSessionId = sessionId
  room.hostLeftAt = null

  return Result.success()
}

/**
 * Stamped when the room's last console goes, so the grace window is measured
 * from the moment it actually lost its host rather than from the last frame that
 * console happened to send.
 */
export const markHostAway = (room: Room, now: number): void => {
  room.hostLeftAt = now
}

/**
 * A room read back from storage with a console on record, none connected and
 * no `hostLeftAt` lost its console without the close reaching it — an object
 * restarted under it. Left so, no seat could ever rescue it: the console is
 * counted as having left when the room was read back. A room no console ever
 * claimed is left alone, since it lost none.
 */
export const noticeUnseenHostExit = ({
  isHostConnected,
  now,
  room
}: {
  isHostConnected: boolean
  now: number
  room: Room
}): void => {
  if (
    room.hostSessionId !== null &&
    room.hostLeftAt === null &&
    !isHostConnected
  ) {
    markHostAway(room, now)
  }
}

/**
 * The same for the seats: one a stored room still counts as connected, with no
 * socket behind it, left while the object was down. Left so, every round waits
 * for it and its nickname stays taken. Counted from the read, so a screen
 * coming back with everybody else keeps its grace.
 */
export const noticeUnseenSeatExits = ({
  connectedIds,
  now,
  room
}: {
  connectedIds: ReadonlySet<PlayerId>
  now: number
  room: Room
}): void => {
  for (const participant of room.players.values()) {
    if (participant.isConnected && !connectedIds.has(participant.id)) {
      participant.disconnectedAt = now
      participant.isConnected = false
    }
  }
}

export const markPlayerDisconnected = (
  room: Room,
  playerId: PlayerId,
  now: number
): void => {
  const participant = room.players.get(playerId)

  if (participant !== undefined) {
    participant.disconnectedAt = now
    participant.isConnected = false
  }

  touch(room, now)
}

export const removePlayer = (
  room: Room,
  playerId: PlayerId,
  now: number
): void => {
  room.players.delete(playerId)
  room.round?.lockedOutPlayerIds.delete(playerId)
  touch(room, now)
}

/**
 * Gives up the seats nobody has been behind for long enough that they are not
 * coming back. A greyed row costs nothing through a break; a player who went
 * home in the first game should not be on the scoreboard of the last one.
 *
 * Returns who went, because the caller has to release whatever they were
 * holding — the floor, most of all — before it broadcasts.
 */
export const releaseAbandonedSeats = (room: Room, now: number): PlayerId[] => {
  const released = [...room.players.values()]
    .filter((participant) => isAbandoned(participant, now))
    .map((participant) => participant.id)

  for (const playerId of released) {
    removePlayer(room, playerId, now)
  }

  return released
}

/**
 * A seat back at the table, or no longer: in the lobby to open the game, on a
 * reveal for the next round or the final board, on the final board to play it
 * again. Refused while a round is under way,
 * where it would mean nothing: the round opening is what cleared it, and the
 * next reveal is when it is asked again. A press landing in the countdown
 * crossed that opening on the wire — often the very round it armed — and is
 * dropped without a word rather than told it came too late, as is one in a
 * room whose host alone opens the next round, sent by a screen that drew the
 * press before the setting reached it.
 */
export const markReady = ({
  isReady,
  now,
  participant,
  room
}: {
  isReady: boolean
  now: number
  participant: Participant
  room: Room
}): Result<void, 'wrong_phase'> => {
  if (room.phase === 'countdown' || room.settings.hostOpensNextRound) {
    return Result.success()
  }

  if (isRoundInPlay(room.phase)) {
    return Result.failure('wrong_phase')
  }

  participant.isReady = isReady

  if (isReady) {
    room.openingRefusedFor = null
  }

  touch(room, now)

  return Result.success()
}

/**
 * The name a line-up keeps through a frame: the one the frame carries, unless
 * it only repeats the name the room holds over different games, which is a
 * name that no longer fits what it was given to.
 */
const lineUpNameKept = ({
  held,
  sent
}: {
  held: RoomSettings
  sent: RoomSettings
}): string | null => {
  const kindsOf = (settings: RoomSettings) =>
    settings.lineUp.map((entry) => entry.kind).join()

  return sent.lineUpName === held.lineUpName && kindsOf(sent) !== kindsOf(held)
    ? null
    : sent.lineUpName
}

/**
 * Writes the settings a host sent, with the running order dealt over them
 * (`dealtOrder`). The round about to open is settled in the lobby, and on a
 * reveal once the console has drawn it off the entry just played.
 *
 * A host taking the next round to themselves clears every seat's ready, so no
 * mark stays up saying a seat is waited on, and the hold a whole table armed
 * goes back to the setting's (`settleReadyHold`). A change in the lobby starts
 * a table's start over (`settleTableStart`).
 */
export const updateSettings = (
  room: Room,
  settings: RoomSettings,
  now: number
): void => {
  const { lineUp, lineUpAt, lineUpDeals, lineUpTours, runningOrder } = settings
  const isNextSettled =
    room.phase === 'lobby' ||
    (room.phase === 'revealed' && room.round?.lineUpAt !== lineUpAt)

  room.decks = decksFollowingLineUp({
    decks: room.decks,
    from: room.settings.lineUp,
    to: lineUp
  })
  room.settings = {
    ...settings,
    lineUpDeals: dealsOf({ deals: lineUpDeals, lineUp }),
    lineUpName: lineUpNameKept({ held: room.settings, sent: settings }),
    runningOrder: dealtOrder({
      deals: orderDealsOf({
        drawsEveryRound: settings.drawsEveryRound,
        lineUp,
        lineUpDeals
      }),
      drawnAt: isNextSettled ? lineUpAt : null,
      lineUp,
      order: runningOrder,
      played: playedPerEntry({ lineUp, opened: room.openedEntries }),
      random: randomUnit,
      tours: lineUpTours,
      upcoming: room.round?.index ?? 0
    })
  }

  if (settings.hostOpensNextRound) {
    for (const seat of room.players.values()) {
      seat.isReady = false
    }
  }

  // A host still setting the game up is at the console, and a table that was
  // ready before the change would open it under their hands.
  if (room.phase === 'lobby') {
    room.readyStartsAt = null
  }

  room.openingRefusedFor = null
  touch(room, now)
}

/**
 * The other seat already held under `nickname`, whatever its case — a guest's
 * by its number, in whichever language the name words it.
 */
const seatNamed = ({
  nickname,
  room,
  sessionId
}: {
  nickname: Nickname
  room: Room
  sessionId: SessionId
}): Participant | undefined => {
  const guestNumber = guestNumberRead(nickname)

  return [...room.players.values()].find(
    (participant) =>
      participant.sessionId !== sessionId &&
      (participant.guestNumber === undefined
        ? participant.nickname.toLowerCase() === nickname.toLowerCase()
        : participant.guestNumber === guestNumber)
  )
}

const isNicknameTaken = (options: {
  nickname: Nickname
  room: Room
  sessionId: SessionId
}): boolean => seatNamed(options) !== undefined
