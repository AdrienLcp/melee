import { useEffect, useEffectEvent, useState } from 'react'

import type { SavedEvening } from '@melee/core/room/saved-evening'

import { newTablePathForEvening } from '@/infrastructure/router/navigation'

type WrittenPath = { key: string; path: string }

/**
 * The link that opens a table on `evening`, or `undefined` while its fragment
 * is being deflated — a few milliseconds the ticket stays a link to nowhere.
 * Keyed on the evening's contents, since its owner builds a fresh object on
 * every render.
 */
export const useEveningTablePath = (
  evening: SavedEvening
): string | undefined => {
  const key = JSON.stringify(evening)
  const [written, setWritten] = useState<WrittenPath | null>(null)
  const currentEvening = useEffectEvent(() => evening)

  useEffect(() => {
    const controller = new AbortController()

    void newTablePathForEvening(currentEvening()).then((path) => {
      if (!controller.signal.aborted) {
        setWritten({ key, path })
      }
    })

    return () => {
      controller.abort()
    }
  }, [key])

  return written?.key === key ? written.path : undefined
}
