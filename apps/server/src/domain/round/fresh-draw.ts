import type { Room } from '@/domain/room/room'

/**
 * A bank draw that steers clear of what the console's device played at its
 * last tables (`recentContentIds`) while anything else is left, then falls
 * back on the room's own no-repeat set alone. A draw that spends ids into the
 * set it is handed keeps them on the room either way.
 */
export const drawFresh = <T>(
  room: Pick<Room, 'playedContentIds' | 'recentContentIds'>,
  draw: (playedIds: Set<string>) => T | null
): T | null => {
  if (room.recentContentIds.size > 0) {
    const avoided = new Set([
      ...room.playedContentIds,
      ...room.recentContentIds
    ])
    const sizeBefore = avoided.size
    const fresh = draw(avoided)

    if (fresh !== null) {
      for (const id of [...avoided].slice(sizeBefore)) {
        room.playedContentIds.add(id)
      }

      return fresh
    }
  }

  return draw(room.playedContentIds)
}
