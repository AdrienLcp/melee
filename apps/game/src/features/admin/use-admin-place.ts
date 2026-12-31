import {
  useAdminNavigation,
  useAdminSegments
} from '@/infrastructure/router/navigation'

import { type AdminPlace, isSamePlace, placeOf } from './admin-place'

/**
 * Where the back office stands, read off the address, so a reload keeps it and
 * the browser's back returns to the place before. `go` adds a step to the
 * history unless told to `replace` the one it leaves, and going where the
 * console already stands adds none.
 */
export const useAdminPlace = (): {
  go: (to: Partial<AdminPlace>, options?: { replace?: boolean }) => void
  place: AdminPlace
} => {
  const place = placeOf(useAdminSegments())
  const navigate = useAdminNavigation()

  return {
    go: (to, options) => {
      const next = { itemId: null, roundId: null, view: place.view, ...to }

      if (!isSamePlace(next, place)) {
        navigate([next.view, next.itemId, next.roundId], options)
      }
    },
    place
  }
}
