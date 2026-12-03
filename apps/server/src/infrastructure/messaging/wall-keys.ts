import type { HostToken, WallKey } from '@melee/protocol/identifiers'

import { keepWallKey } from '@/domain/room/room-walls'
import { isSameDigest } from '@/domain/room/secret-digest'
import { newWallKey } from '@/infrastructure/ids'
import {
  commitRoom,
  type RoomEngine
} from '@/infrastructure/messaging/room-engine'
import { digestOf } from '@/infrastructure/secret-digest'

/**
 * The host's device vouching for a screen, answered with the key that screen
 * will be admitted by. The room keeps the key's digest and the pairing hands
 * the key itself over once, so the screen on the wall never holds the token.
 */
export const issueWallKey = ({
  engine,
  hostToken
}: {
  engine: RoomEngine | null
  hostToken: HostToken
}): WallKey | null => {
  if (
    engine === null ||
    !isSameDigest(digestOf(hostToken), engine.room.hostTokenDigest)
  ) {
    return null
  }

  const wallKey = newWallKey()

  keepWallKey(engine.room, digestOf(wallKey))
  commitRoom(engine)

  return wallKey
}
