import type { RoundId, SessionId } from '@melee/protocol/identifiers'
import type {
  ClipFault,
  SilentClip,
  Speaker,
  WallScreen
} from '@melee/protocol/sound'

import type { Room } from './room'
import { isSameDigest, type SecretDigest } from './secret-digest'

/**
 * How many paired screens a room remembers: more walls than any room hangs,
 * and a bound on what a host pairing to codes that were never there can add.
 * The oldest key goes first, and only a wall reconnecting with it notices.
 */
export const MAX_WALL_KEYS = 8

/** Kept by its digest, as the host's device vouches for a screen. */
export const keepWallKey = (
  room: Pick<Room, 'wallKeyDigests'>,
  digest: SecretDigest
): void => {
  room.wallKeyDigests = [digest, ...room.wallKeyDigests].slice(0, MAX_WALL_KEYS)
}

export const isWallKeyOf = ({
  digest,
  room
}: {
  digest: SecretDigest
  room: Pick<Room, 'wallKeyDigests'>
}): boolean => room.wallKeyDigests.some((kept) => isSameDigest(kept, digest))

/** The host letting the walls go: none of them gets back in with its key. */
export const forgetWallKeys = (room: Pick<Room, 'wallKeyDigests'>): void => {
  room.wallKeyDigests = []
}

type Wall = { isSpeaker: boolean; number: number; sessionId: SessionId }

/**
 * The wall that sounds, or `null` when the console does. The host's pick wins
 * while that wall is there; otherwise the wall already sounding keeps it, so a
 * pick that left does not shuffle the sound between the others, and the first
 * wall takes it when none holds it. A pick of the console silences them all.
 * With the sound everywhere this is still the one screen that answers for the
 * clip — its end, its faults — while the others play beside it.
 */
export const speakingWallOf = <W extends Wall>({
  choice,
  walls
}: {
  choice: Speaker | null
  walls: readonly W[]
}): W | null => {
  if (choice?.kind === 'console') {
    return null
  }

  const chosen =
    choice?.kind === 'wall'
      ? walls.find((wall) => wall.sessionId === choice.wallId)
      : undefined

  return chosen ?? walls.find((wall) => wall.isSpeaker) ?? walls[0] ?? null
}

/** The number a wall arriving is called by: the lowest one no wall holds. */
export const freeWallNumber = (
  walls: readonly Pick<Wall, 'number'>[]
): number => {
  const taken = new Set(walls.map((wall) => wall.number))
  let number = 1

  while (taken.has(number)) {
    number += 1
  }

  return number
}

/**
 * The silent clip the console is told about: the one reported on the round
 * still on screen, by the screen still sounding. A report outlives neither —
 * the next round's clip, or another speaker, has not been heard from yet — so
 * nothing ever has to clear it.
 */
export const silentClipOf = ({
  reported,
  roundId,
  walls
}: {
  reported: {
    cause: ClipFault
    roundId: RoundId
    wallId: SessionId | null
  } | null
  roundId: RoundId | null
  walls: readonly WallScreen[]
}): SilentClip | null => {
  if (reported === null || reported.roundId !== roundId) {
    return null
  }

  const speaking = walls.find((wall) => wall.isSpeaker) ?? null

  if ((speaking?.id ?? null) !== reported.wallId) {
    return null
  }

  return {
    cause: reported.cause,
    roundId: reported.roundId,
    wallNumber: speaking?.number ?? null
  }
}
