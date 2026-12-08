import type React from 'react'
import { useLayoutEffect, useRef } from 'react'

import './page-off-the-menu.sass'

/** Where the link that opened a page off the menu was, in the viewport. */
let pressedAt: { x: number; y: number } | null = null

/**
 * The circle is drawn on the page's own picture, so the point goes in that
 * page's box: `top` is where the box starts, measured as the picture is taken.
 */
const placeOrigin = ({ left, top }: { left: number; top: number }): void => {
  if (pressedAt === null) {
    return
  }

  const { style } = document.documentElement
  style.setProperty('--press-x', `${pressedAt.x - left}px`)
  style.setProperty('--press-y', `${pressedAt.y - top}px`)
}

/**
 * The page this link opens grows from it as a circle (`open-from-press`), over
 * the page left, which stays whole until covered (`data-page-opens`).
 */
export const opensFromPress = (link: EventTarget): void => {
  if (!(link instanceof Element)) {
    return
  }

  const { height, left, top, width } = link.getBoundingClientRect()
  pressedAt = { x: left + width / 2, y: top + height / 2 }
  document.documentElement.dataset.pageOpens = ''
}

/** The page off the menu has gone: the next page leaves as any other. */
export const pageOpensNoLonger = (): void => {
  delete document.documentElement.dataset.pageOpens
}

type PageOffTheMenuProps = {
  children: React.ReactNode
}

/**
 * A page the menu opens, in a box across the whole field: the circle is drawn
 * on this box's picture, and the page's own column would have cut it into a
 * band. It opens scrolled to the top, so the circle starts where the box will
 * stand there; it closes as it is scrolled, measured while the box is still in
 * the document — a layout cleanup runs before React detaches it. A page
 * reached by its address has no press: the circle keeps to the menu's corner.
 */
export const PageOffTheMenu: React.FC<PageOffTheMenuProps> = ({ children }) => {
  const box = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const page = box.current

    if (page === null) {
      return
    }

    const opened = page.getBoundingClientRect()
    placeOrigin({ left: opened.left, top: opened.top + window.scrollY })

    return () => {
      const closing = page.getBoundingClientRect()
      placeOrigin({ left: closing.left, top: closing.top })
    }
  }, [])

  return (
    <div className='page-off-the-menu' ref={box}>
      {children}
    </div>
  )
}
