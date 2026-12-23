import { useEffect } from 'react'

import { onShownViewportChange } from '@/infrastructure/browser'

/**
 * The heights, in rem, a stylesheet's `shown-height-below` may test: the ones
 * a keyboard coming up takes an answering screen under.
 */
const SHOWN_HEIGHT_STEPS_REM = [24, 30, 36] as const

/** A media query's rem, which is the initial font size and not the root's. */
const MEDIA_REM_PX = 16

/**
 * Whether the page, moved down to the band, still ends on the screen — read
 * off the app root's own box, which a transform leaves alone. Never off the
 * document's `scrollHeight`: the pan is a `translate` on that root and counts
 * as scrollable overflow, so a page read its own pan as "too tall", took it
 * off, fitted again and put it back on every `scroll` — the whole screen
 * shook.
 */
const isPageHeld = (offsetTopPx: number): boolean =>
  (document.getElementById('root')?.offsetHeight ?? 0) + offsetTopPx <=
  innerHeight + 1

/**
 * Publishes what the screen shows on the root element, mounted once by the
 * shell because every surface holding itself to the screen reads it:
 *
 * - `--visual-viewport-height`, which `--shown-height` reads;
 * - `--visual-viewport-pan`, the band's offset as a `translate`, while a
 *   keyboard laid over a page no taller than the screen has panned the band
 *   down it — the page shrinks to the band, so it has to move to it too;
 * - `data-shown-height-below`, every step of `SHOWN_HEIGHT_STEPS_REM` the
 *   shown height is under, for the rules a keyboard opens which a media
 *   query, reading the layout viewport, misses where the keyboard is laid
 *   over the page;
 * - `--keyboard-cover`, what a keyboard laid over the page hides at the foot
 *   of the layout viewport, for a piece held to the foot of a page that
 *   scrolls: the browser scrolls a field into view, and one that is stuck
 *   there does not move with the page.
 *
 * A page taller than the screen is scrolled to the field by the browser
 * itself, and never moved — nor shrunk: a page held to the band's height
 * but not moved to it is drawn above what the screen shows, and the whole
 * screen goes blank. Whole, the page at least keeps the field the browser
 * scrolled to.
 */
export const usePublishShownViewport = (): void => {
  useEffect(() => {
    const root = document.documentElement
    const stopListening = onShownViewportChange(({ heightPx, offsetTopPx }) => {
      const coveredPx = innerHeight - offsetTopPx - heightPx

      root.style.setProperty('--visual-viewport-height', `${heightPx}px`)

      if (coveredPx > 0.5) {
        root.style.setProperty('--keyboard-cover', `${coveredPx}px`)
      } else {
        root.style.removeProperty('--keyboard-cover')
      }
      root.setAttribute(
        'data-shown-height-below',
        SHOWN_HEIGHT_STEPS_REM.filter(
          (stepRem) => heightPx < stepRem * MEDIA_REM_PX
        ).join(' ')
      )

      if (offsetTopPx <= 0.5) {
        root.style.removeProperty('--visual-viewport-pan')
      } else if (isPageHeld(offsetTopPx)) {
        root.style.setProperty('--visual-viewport-pan', `0 ${offsetTopPx}px`)
      } else {
        root.style.removeProperty('--visual-viewport-pan')
        root.style.removeProperty('--visual-viewport-height')
      }
    })

    return () => {
      stopListening()
      root.style.removeProperty('--visual-viewport-height')
      root.style.removeProperty('--visual-viewport-pan')
      root.style.removeProperty('--keyboard-cover')
      root.removeAttribute('data-shown-height-below')
    }
  }, [])
}
