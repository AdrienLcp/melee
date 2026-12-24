import type { PlayerId } from '@melee/protocol/identifiers'

import type { Box } from '@/helpers/bubble-placement'

/** The board's drawings, where a seat's own pawn stands. */
const ON_THE_BOARD = '.board-track, .track-strip'
/** The console's drawing of the room, too small to hang a bubble on beside a named row. */
const IN_THE_ROOM_PLAN = '.room-scene'

/** The presses a page holds at its foot: rows scroll under them, bubbles stay off. */
const PINNED_PRESSES = '.back-at-the-table, .launch'

const rankOf = (element: Element): number => {
  if (element.closest(ON_THE_BOARD) !== null) {
    return 2
  }

  return element.closest(IN_THE_ROOM_PLAN) === null ? 1 : 0
}

const intersectionOf = (one: Box, other: Box): Box => {
  const left = Math.max(one.left, other.left)
  const top = Math.max(one.top, other.top)

  return {
    height: Math.max(
      0,
      Math.min(one.top + one.height, other.top + other.height) - top
    ),
    left,
    top,
    width: Math.max(
      0,
      Math.min(one.left + one.width, other.left + other.width) - left
    )
  }
}

/** The screen less its scrollbar. */
export const viewportBox = (): Box => ({
  height: document.documentElement.clientHeight,
  left: 0,
  top: 0,
  width: document.documentElement.clientWidth
})

/** What no bubble may cover, and what hides a seat passing under it. */
export const pinnedBoxes = (): Box[] =>
  [...document.querySelectorAll(PINNED_PRESSES)]
    .map((press) => press.getBoundingClientRect())
    .filter(({ height, width }) => height * width > 0)

/** The element's box if most of it is seen: on screen, opaque, scrolled into view. */
export const seenBoxOf = (element: Element): Box | null => {
  const rect = element.getBoundingClientRect()
  const area = rect.width * rect.height

  if (
    area === 0 ||
    element.closest('[inert]') !== null ||
    !element.checkVisibility({
      opacityProperty: true,
      visibilityProperty: true
    })
  ) {
    return null
  }

  let seen = intersectionOf(rect, viewportBox())

  for (
    let parent = element.parentElement;
    parent !== null && parent !== document.body;
    parent = parent.parentElement
  ) {
    if (getComputedStyle(parent).overflow !== 'visible') {
      seen = intersectionOf(seen, parent.getBoundingClientRect())
    }
  }

  const isUnderPresses = pinnedBoxes().some((press) => {
    const covered = intersectionOf(seen, press)

    return covered.width * covered.height > area / 2
  })

  return !isUnderPresses && seen.width * seen.height > area / 2
    ? { height: rect.height, left: rect.left, top: rect.top, width: rect.width }
    : null
}

/**
 * What stands for a seat on this screen, whichever screen it is: its pawn on
 * the board, else the largest drawn of it — its row of the standings, its
 * team's. `null` where the screen shows nothing of it.
 */
export const seatAnchorOf = (playerId: PlayerId): Element | null => {
  const seen = [
    ...document.querySelectorAll(`[data-seats~="${CSS.escape(playerId)}"]`)
  ].flatMap((element) => {
    const box = seenBoxOf(element)

    return box === null
      ? []
      : [
          {
            area: box.width * box.height,
            element,
            rank: rankOf(element)
          }
        ]
  })

  return (
    seen.toSorted(
      (one, other) => other.rank - one.rank || other.area - one.area
    )[0]?.element ?? null
  )
}
