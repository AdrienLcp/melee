import { writeStoredJson } from '@adrienlcp/safe-storage'
import { z } from 'zod'

import {
  type RoomCode,
  roomCodeSchema,
  type WallKey,
  wallKeySchema
} from '@melee/protocol/identifiers'

import { stillRemembered } from '@melee/core/room/session-memory'

import { nowMs } from '@/infrastructure/clock'

import { readStoredWithSchema } from './read-stored-with-schema'

export const WALL_KEYS_KEY = 'melee:wall-keys'

/** More rooms than one screen on a wall is paired to in a day. */
const MAX_REMEMBERED_WALL_KEYS = 8

const rememberedWallKeysSchema = z.array(
  z.object({
    at: z.number(),
    roomCode: roomCodeSchema,
    wallKey: wallKeySchema
  })
)

type RememberedWallKey = z.infer<typeof rememberedWallKeysSchema>[number]

/**
 * The key this screen was paired to a room with, kept for a day like a host
 * token so a television whose browser restarted mid-evening comes back as the
 * same wall. Never the room's token: a wall holding it could open the console.
 */
export const writeWallKey = ({
  roomCode,
  wallKey
}: {
  roomCode: RoomCode
  wallKey: WallKey
}): void => {
  const now = nowMs()

  writeWallKeys(
    stillRemembered({
      kept: [
        { at: now, roomCode, wallKey },
        ...readWallKeys().filter((kept) => kept.roomCode !== roomCode)
      ],
      now
    }).slice(0, MAX_REMEMBERED_WALL_KEYS)
  )
}

export const readWallKey = (roomCode: RoomCode): WallKey | null =>
  readWallKeys().find((kept) => kept.roomCode === roomCode)?.wallKey ?? null

const readWallKeys = (): RememberedWallKey[] => {
  const stored = readStoredWithSchema({
    key: WALL_KEYS_KEY,
    schema: rememberedWallKeysSchema
  })

  if (stored.status === 'failure' || stored.data === null) {
    return []
  }

  return stillRemembered({ kept: stored.data, now: nowMs() })
}

const writeWallKeys = (keys: RememberedWallKey[]): void => {
  writeStoredJson({ key: WALL_KEYS_KEY, value: keys })
}
