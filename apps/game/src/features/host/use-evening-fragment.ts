import { useEffect, useEffectEvent, useState } from 'react'

import { eveningFragmentOf } from '@melee/core/room/evening-link'
import type { SavedEvening } from '@melee/core/room/saved-evening'

type WrittenFragment = { fragment: string; key: string }

/**
 * The fragment a link carries `evening` in, or `undefined` for the few
 * milliseconds it takes to deflate. It is written before anybody presses: a
 * clipboard written after a promise has left the press that allowed it, which
 * Safari refuses. Keyed on the evening's contents, since its owner may build a
 * fresh object on every render.
 */
export const useEveningFragment = (
  evening: SavedEvening
): string | undefined => {
  const key = JSON.stringify(evening)
  const [written, setWritten] = useState<WrittenFragment | null>(null)
  const currentEvening = useEffectEvent(() => evening)

  useEffect(() => {
    const controller = new AbortController()

    void eveningFragmentOf(currentEvening()).then((fragment) => {
      if (!controller.signal.aborted) {
        setWritten({ fragment, key })
      }
    })

    return () => {
      controller.abort()
    }
  }, [key])

  return written?.key === key ? written.fragment : undefined
}
