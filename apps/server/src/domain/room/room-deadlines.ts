import {
  ABANDONED_SEAT_MS,
  RECONNECT_GRACE_MS
} from '@melee/core/room/seat-presence'

import { lightsPublishDueAt } from '@/domain/round/lights-round'
import { pairsBrawlPublishDueAt } from '@/domain/round/pairs-brawl-round'
import {
  advanceDueAt,
  remainingRoundMs,
  tableStartDueAt
} from '@/domain/round/round-service'
import { trailsPublishDueAt } from '@/domain/round/trails-round'

import type { Room } from './room'

/**
 * How long a room with nobody connected is kept: an hour, so a table that
 * breaks for dinner or closes the laptop to change rooms finds its game again.
 * Longer than `ABANDONED_SEAT_MS` on purpose — an empty seat is a name the
 * others watch not playing, while an empty room keeps nobody waiting.
 */
export const ABANDONED_ROOM_GRACE_MS = 60 * 60 * 1000

/**
 * How long a room is kept with screens still connected but nobody doing
 * anything: a day, whatever is open. A wall left on or a forgotten tab would
 * otherwise hold the nicknames, answers and scores for as long as it stayed
 * up. A day so that no evening, however long its breaks, ever meets it.
 */
export const IDLE_ROOM_CEILING_MS = 24 * 60 * 60 * 1000

/**
 * Everything a room does on its own rather than on a message. Each is read off
 * the room as it stands rather than remembered beside it, so a room restored
 * from a snapshot knows what it is waiting for without anything else surviving.
 */
export type RoomDeadlineKind =
  | 'advance'
  | 'answer'
  | 'countdown'
  | 'expiry'
  | 'presence'
  | 'publish'
  | 'round'
  | 'seats'
  | 'start'

export type RoomDeadline = { at: number; kind: RoomDeadlineKind }

export const roomDeadlines = ({
  hasConnections,
  isDrawing,
  isHostConnected,
  now,
  room
}: {
  hasConnections: boolean
  /**
   * A track draw is a network call, and a reveal whose hold ran out during it
   * is already being advanced — it must not be due again until the draw lands.
   * A countdown waits for one too: it is a clip that would not load being
   * replaced, and the round must not open on the clip that failed.
   */
  isDrawing: boolean
  /**
   * The host's browser is the room's speaker and judge, so no round clock runs
   * without it — nor while the host holds the room on pause.
   */
  isHostConnected: boolean
  now: number
  room: Room
}): RoomDeadline[] => {
  const round =
    isHostConnected && room.round?.isPaused !== true
      ? roundDeadline({ isDrawing, now, room })
      : null
  const startAt = isHostConnected && !isDrawing ? tableStartDueAt(room) : null
  const seats = seatDeadline(room)
  const presence = presenceDeadline(room)
  const publishAt =
    lightsPublishDueAt(room) ??
    trailsPublishDueAt(room) ??
    pairsBrawlPublishDueAt(room)

  return [
    ...(round === null ? [] : [round]),
    ...(startAt === null ? [] : [{ at: startAt, kind: 'start' as const }]),
    ...(publishAt === null
      ? []
      : [{ at: publishAt, kind: 'publish' as const }]),
    ...(seats === null ? [] : [seats]),
    ...(presence === null ? [] : [presence]),
    {
      at:
        room.lastActivityAt +
        (hasConnections ? IDLE_ROOM_CEILING_MS : ABANDONED_ROOM_GRACE_MS),
      kind: 'expiry' as const
    }
  ]
}

export const earliestDeadline = (
  deadlines: readonly RoomDeadline[]
): RoomDeadline | null =>
  deadlines.reduce<RoomDeadline | null>(
    (earliest, deadline) =>
      earliest === null || deadline.at < earliest.at ? deadline : earliest,
    null
  )

const roundDeadline = ({
  isDrawing,
  now,
  room
}: {
  isDrawing: boolean
  now: number
  room: Room
}): RoomDeadline | null => {
  const round = room.round

  if (round === null) {
    return null
  }

  switch (room.phase) {
    case 'countdown': {
      return isDrawing || round.startsAt === null
        ? null
        : { at: round.startsAt, kind: 'countdown' }
    }

    case 'playing': {
      const remaining =
        round.runningSince === null ? null : remainingRoundMs(room, now)

      return remaining === null ? null : { at: now + remaining, kind: 'round' }
    }

    case 'buzzed': {
      const expiresAt = round.activeBuzz?.expiresAt ?? null

      return expiresAt === null ? null : { at: expiresAt, kind: 'answer' }
    }

    case 'revealed': {
      const dueAt = advanceDueAt(room)

      return isDrawing || dueAt === null ? null : { at: dueAt, kind: 'advance' }
    }

    default: {
      return null
    }
  }
}

/**
 * When the next dropped seat stops being expected: the screens grey it then,
 * and a round it was holding up may have nobody left to wait for.
 */
const presenceDeadline = (room: Room): RoomDeadline | null => {
  const graceEndsAt = [...room.players.values()]
    .filter((participant) => !participant.isConnected)
    .flatMap((participant) => participant.disconnectedAt ?? [])
    .map((leftAt) => leftAt + RECONNECT_GRACE_MS)
    .filter((endsAt) => endsAt > room.presenceAnnouncedUntil)

  return graceEndsAt.length === 0
    ? null
    : { at: Math.min(...graceEndsAt), kind: 'presence' }
}

const seatDeadline = (room: Room): RoomDeadline | null => {
  const leftAt = [...room.players.values()]
    .filter((participant) => !participant.isConnected)
    .flatMap((participant) => participant.disconnectedAt ?? [])

  return leftAt.length === 0
    ? null
    : { at: Math.min(...leftAt) + ABANDONED_SEAT_MS, kind: 'seats' }
}
