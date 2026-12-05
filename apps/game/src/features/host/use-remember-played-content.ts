import { useEffect, useEffectEvent } from 'react'

import type { HostRoomView } from '@melee/protocol/room'

import { rememberPlayedContent } from '@/infrastructure/storage/recent-content-storage'

/**
 * Keeps what this table dealt from the banks on the console's machine, so the
 * next table it opens steers clear of it. The room sends the list only in the
 * lobby and on the final board, whole each time.
 */
export const useRememberPlayedContent = (view: HostRoomView | null): void => {
  const playedCount = view?.playedContentIds.length ?? 0

  const remember = useEffectEvent(() => {
    if (view !== null) {
      rememberPlayedContent(view.playedContentIds)
    }
  })

  useEffect(() => {
    if (playedCount > 0) {
      remember()
    }
  }, [playedCount])
}
