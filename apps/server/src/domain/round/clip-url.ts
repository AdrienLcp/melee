import type { Room } from '@/domain/room/room'

/**
 * Deezer's address of the clip on screen, when `clipId` names it: a clip of an
 * earlier round, or the one a dead file was swapped for, answers to nothing.
 */
export const clipUrlOf = ({
  clipId,
  room
}: {
  clipId: string
  room: Room | null
}): string | null => {
  const content = room?.round?.content

  return content?.kind === 'blindtest' &&
    content.clipId !== '' &&
    content.clipId === clipId
    ? content.track.previewUrl
    : null
}
