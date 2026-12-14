import { useEffect } from 'react'

import { usePathname } from '@/infrastructure/router/navigation'

const TRANSPARENT = 'rgba(0, 0, 0, 0)'
const SETTLED_MS = 1500

/** The first background met walking up from the element at a point. */
const paintedAt = (x: number, y: number): string | null => {
  for (
    let element = document.elementFromPoint(x, y);
    element !== null;
    element = element.parentElement
  ) {
    const { backgroundColor } = getComputedStyle(element)

    if (backgroundColor !== TRANSPARENT) {
      return backgroundColor
    }
  }

  return null
}

/**
 * In development only, says when the scrollbar gutter `html` keeps shows as a
 * stripe: a page that does not scroll, painted beside the gutter in another
 * colour than the field the gutter shows. Such a page gives the gutter back
 * (`html:has(.its-page) { scrollbar-gutter: auto }`), and a screenshot is
 * where nobody notices it.
 */
export const useGutterStripeWarning = (): void => {
  const pathname = usePathname()

  useEffect(() => {
    if (!import.meta.env.DEV) {
      return
    }

    const timer = setTimeout(() => {
      // Chromium keeps the gutter inside `html`, not out of the viewport: the
      // body stops short of the root's edge, and the strip between is html's.
      const root = document.documentElement
      const bodyEnd = document.body.getBoundingClientRect().right
      const isGutterKept = root.clientWidth - bodyEnd >= 1
      const scrolls = root.scrollHeight > root.clientHeight
      const page = paintedAt(bodyEnd - 1, window.innerHeight / 2)
      const field = getComputedStyle(root).backgroundColor

      if (isGutterKept && !scrolls && page !== null && page !== field) {
        console.error(
          `${pathname} does not scroll and the scrollbar gutter html keeps shows as a stripe beside it: give the gutter back on this page (scrollbar-gutter: auto)`
        )
      }
    }, SETTLED_MS)

    return () => {
      clearTimeout(timer)
    }
  }, [pathname])
}
