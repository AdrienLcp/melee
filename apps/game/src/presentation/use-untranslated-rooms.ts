import { useLayoutEffect } from 'react'

import { setPageTranslatable } from '@/infrastructure/browser'
import { localeInPath, usePathname } from '@/infrastructure/router/navigation'

/**
 * Keeps a browser's translator off every page whose address names no language
 * — a room's screens, where an answer is matched on its words — and hands it
 * back every page that names one. Read off the page being drawn rather than
 * left to the document, because the shelf opens a room with no document
 * loaded, and a room is left for the shelf the same way. Before paint, so no
 * question is on screen while the page still says it may be translated.
 */
export const useUntranslatedRooms = (): void => {
  const namesItsLanguage = localeInPath(usePathname()) !== null

  useLayoutEffect(() => {
    setPageTranslatable(namesItsLanguage)
  }, [namesItsLanguage])
}
