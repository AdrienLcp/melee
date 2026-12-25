import { type RefObject, useLayoutEffect } from 'react'

import { PODIUM_MOST_ROWS, PODIUM_PLACES } from '@/helpers/round-scorers'
import { onLayoutMoved } from '@/infrastructure/browser'
import { millisecondsOf } from '@/presentation/still-copy'

/** Layout sizes are rounded to the pixel, so two pieces may each hide half of one. */
const SLACK_PX = 1

const MIN_TRAVEL_PX = 1

/** The lists of the panel that give up whole chips of their own (`useWholeChips`). */
const CHIPS = '.tally > li, .most-likely-tally > ol > li'

const elementsIn = (parent: Element, selector: string): HTMLElement[] => [
  ...parent.querySelectorAll<HTMLElement>(selector)
]

const childrenOf = (parent: Element): HTMLElement[] =>
  [...parent.children].filter((child) => child instanceof HTMLElement)

const isClipped = (element: HTMLElement): boolean =>
  element.scrollHeight > element.clientHeight + SLACK_PX

/**
 * Whether the panel's pieces stand inside its box. Read off the layout rather
 * than the painted boxes, which the panel's entrance is still scaling.
 */
const isInside = (panel: HTMLElement): boolean => {
  const pieces = childrenOf(panel).filter((piece) => piece.offsetHeight > 0)
  const top = Math.min(...pieces.map((piece) => piece.offsetTop))
  const bottom = Math.max(
    ...pieces.map((piece) => piece.offsetTop + piece.offsetHeight)
  )
  const style = getComputedStyle(panel)
  const room =
    panel.clientHeight -
    Number.parseFloat(style.paddingBlockStart) -
    Number.parseFloat(style.paddingBlockEnd)

  // A panel of the podium alone deals it a box its rows can run out of.
  return (
    bottom - top <= room + SLACK_PX &&
    !elementsIn(panel, '.round-podium, .podium').some(isClipped)
  )
}

/**
 * Whether nothing gave way to the rows: the answer and every chip are whole,
 * and the map is still as tall as the world's own 2:1.
 */
const isNothingSqueezed = (panel: HTMLElement): boolean =>
  !elementsIn(panel, '.head, .tally, .most-likely-tally > ol').some(
    isClipped
  ) &&
  elementsIn(panel, '.world-map').every(
    (map) => map.clientHeight * 2 >= map.clientWidth
  )

/**
 * How many rows the panel holds. The best three come before the answer chips;
 * a fourth and every one after it only takes room nothing else wants.
 */
const rowsHeld = ({
  panel,
  rows,
  show
}: {
  panel: HTMLElement
  rows: number
  show: (count: number) => void
}): number => {
  show(1)

  const heightOfOne = panel.clientHeight

  show(rows)

  // A panel as tall as what it holds has no room to measure.
  const most =
    panel.clientHeight === heightOfOne ? rows : Math.min(rows, PODIUM_MOST_ROWS)
  const holds = (count: number, isRoomy: boolean): boolean => {
    show(count)

    return isInside(panel) && (!isRoomy || isNothingSqueezed(panel))
  }
  let held = Math.min(most, PODIUM_PLACES)

  while (held > 1 && !holds(held, false)) {
    held -= 1
  }

  while (held >= PODIUM_PLACES && held < most && holds(held + 1, true)) {
    held += 1
  }

  return held
}

/**
 * Shows as many whole rows of a round's podium as its reveal panel has room
 * for, and never half of one: a screen the room reads does not scroll. It
 * watches the stage, since the rows it hides resize everything nearer, and
 * runs ahead of the lists that cut their own chips to what is left. After the
 * first draw a row fades in or out and the pieces under it glide.
 */
export const usePodiumRows = ({
  isFitted,
  list
}: {
  /** `false` on a screen that scrolls, where every row stays. */
  isFitted: boolean
  list: RefObject<HTMLElement | null>
}): void => {
  useLayoutEffect(() => {
    const element = list.current
    const panel = element?.closest<HTMLElement>('.reveal-panel')
    const stage = element?.closest<HTMLElement>('.stage')

    if (!isFitted || element == null || panel == null || stage == null) {
      return
    }

    let running: Animation[] = []
    let isDrawn = false

    const fit = () => {
      const rows = childrenOf(element)
      const pieces = [
        ...childrenOf(panel).filter((piece) => !piece.contains(element)),
        ...rows,
        ...elementsIn(panel, '.round-podium > .found')
      ]
      const shownBefore = new Set(
        rows.filter((row) => !row.hidden && row.dataset.leaving === undefined)
      )
      const topsBefore = new Map(
        pieces.map((piece) => [piece, piece.getBoundingClientRect().top])
      )

      for (const animation of running) {
        animation.cancel()
      }

      running = []

      for (const row of rows) {
        delete row.dataset.leaving
      }

      const cutChips = elementsIn(panel, CHIPS).filter((chip) => chip.hidden)
      const show = (count: number) => {
        rows.forEach((row, index) => {
          row.hidden = index >= count
        })
      }

      for (const chip of cutChips) {
        chip.hidden = false
      }

      show(rowsHeld({ panel, rows: rows.length, show }))

      for (const chip of cutChips) {
        chip.hidden = true
      }

      const style = getComputedStyle(element)
      const duration = millisecondsOf(
        style.getPropertyValue('--transition-base')
      )

      if (!isDrawn || duration === 0) {
        isDrawn = true
        return
      }

      const timing = {
        duration,
        easing: style.getPropertyValue('--ease-out').trim() || 'ease-out'
      }

      for (const piece of pieces) {
        const isRow = piece.parentElement === element
        const wasShown = !isRow || shownBefore.has(piece)

        if (isRow && piece.hidden && wasShown) {
          piece.hidden = false
          piece.dataset.leaving = ''
          piece.style.setProperty(
            '--leaving-from',
            `${(topsBefore.get(piece) ?? 0) - element.getBoundingClientRect().top}px`
          )

          const leaving = piece.animate({ opacity: [1, 0] }, timing)

          leaving.addEventListener('finish', () => {
            delete piece.dataset.leaving
            piece.hidden = true
          })
          running.push(leaving)
        } else if (isRow && !piece.hidden && !wasShown) {
          running.push(piece.animate({ opacity: [0, 1] }, timing))
        } else if (!piece.hidden) {
          const travel =
            (topsBefore.get(piece) ?? 0) - piece.getBoundingClientRect().top

          if (Math.abs(travel) >= MIN_TRAVEL_PX) {
            running.push(
              piece.animate(
                { transform: [`translateY(${travel}px)`, 'none'] },
                timing
              )
            )
          }
        }
      }
    }

    const resizeObserver = new ResizeObserver(fit)
    const contentObserver = new MutationObserver(fit)
    const stopListening = onLayoutMoved(fit)

    fit()
    resizeObserver.observe(stage)
    contentObserver.observe(panel, {
      characterData: true,
      childList: true,
      subtree: true
    })

    return () => {
      resizeObserver.disconnect()
      contentObserver.disconnect()
      stopListening()

      for (const animation of running) {
        animation.cancel()
      }
    }
  }, [isFitted, list])
}
