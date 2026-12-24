/** A rectangle of the screen, in pixels from its top left corner. */
export type Box = { height: number; left: number; top: number; width: number }

export type Size = { height: number; width: number }

/** Where a bubble lies from what it hangs on, `null` when it only lies near. */
export type BubbleSide = 'above' | 'below' | 'left' | 'right'

export type BubblePlace = { left: number; side: BubbleSide | null; top: number }

/** Between a bubble and what it hangs on, where its tail is drawn. */
const TAIL_GAP = 10
/** Between two bubbles. */
const BUBBLE_GAP = 6
/** How far along its edge a bubble's tail may stand, from either corner. */
const TAIL_MARGIN = 16
const SEARCH_STEP = 12
/** How far from its seat a bubble may lie, as a share of the screen's shorter side. */
const REACH = 0.45
/** The tail's place along the bubble: the middle first, then towards each end. */
const ALIGNMENTS = [0.5, 0.2, 0.8] as const

const centreOf = (box: Box): { x: number; y: number } => ({
  x: box.left + box.width / 2,
  y: box.top + box.height / 2
})

const isWithin = ({ bounds, box }: { bounds: Box; box: Box }): boolean =>
  box.left >= bounds.left &&
  box.top >= bounds.top &&
  box.left + box.width <= bounds.left + bounds.width &&
  box.top + box.height <= bounds.top + bounds.height

const areApart = (box: Box, other: Box): boolean =>
  box.left + box.width + BUBBLE_GAP <= other.left ||
  other.left + other.width + BUBBLE_GAP <= box.left ||
  box.top + box.height + BUBBLE_GAP <= other.top ||
  other.top + other.height + BUBBLE_GAP <= box.top

/** `start` moved inside `from..to`, or `from` where `length` is longer than both. */
const heldWithin = ({
  from,
  length,
  start,
  to
}: {
  from: number
  length: number
  start: number
  to: number
}): number => Math.max(from, Math.min(start, to - length))

const placesTouching = ({
  anchor,
  bounds,
  size
}: {
  anchor: Box
  bounds: Box
  size: Size
}): BubblePlace[] => {
  const centre = centreOf(anchor)
  const right = bounds.left + bounds.width
  const bottom = bounds.top + bounds.height

  const across = ALIGNMENTS.map((share) =>
    heldWithin({
      from: bounds.left,
      length: size.width,
      start: centre.x - size.width * share,
      to: right
    })
  ).filter(
    (left) =>
      centre.x >= left + TAIL_MARGIN &&
      centre.x <= left + size.width - TAIL_MARGIN
  )
  const down = heldWithin({
    from: bounds.top,
    length: size.height,
    start: centre.y - size.height / 2,
    to: bottom
  })
  const isLevel =
    centre.y >= down + TAIL_MARGIN / 2 &&
    centre.y <= down + size.height - TAIL_MARGIN / 2

  return [
    ...across.map((left) => ({
      left,
      side: 'above' as const,
      top: anchor.top - TAIL_GAP - size.height
    })),
    ...across.map((left) => ({
      left,
      side: 'below' as const,
      top: anchor.top + anchor.height + TAIL_GAP
    })),
    ...(isLevel
      ? [
          {
            left: anchor.left + anchor.width + TAIL_GAP,
            side: 'right' as const,
            top: down
          },
          {
            left: anchor.left - TAIL_GAP - size.width,
            side: 'left' as const,
            top: down
          }
        ]
      : [])
  ]
}

/** Every place on a grid around a point, the nearest first. */
const placesAround = ({
  bounds,
  point,
  size
}: {
  bounds: Box
  point: { x: number; y: number }
  size: Size
}): BubblePlace[] => {
  const reach = Math.min(bounds.width, bounds.height) * REACH
  const steps = Math.floor(reach / SEARCH_STEP)
  const offsets = Array.from(
    { length: steps * 2 + 1 },
    (_, index) => (index - steps) * SEARCH_STEP
  )
  const start = {
    x: heldWithin({
      from: bounds.left,
      length: size.width,
      start: point.x - size.width / 2,
      to: bounds.left + bounds.width
    }),
    y: heldWithin({
      from: bounds.top,
      length: size.height,
      start: point.y - size.height / 2,
      to: bounds.top + bounds.height
    })
  }

  return offsets
    .flatMap((x) => offsets.map((y) => ({ distance: Math.hypot(x, y), x, y })))
    .filter(({ distance }) => distance <= reach)
    .toSorted((near, far) => near.distance - far.distance)
    .map(({ x, y }) => ({ left: start.x + x, side: null, top: start.y + y }))
}

/**
 * Where a new bubble goes: against its seat, tail on it, else the nearest free
 * place around, never over another bubble nor past the edge of the screen.
 * `null` while there is none, and the bubble waits for one to clear — a table
 * all talking at once is read a few at a time rather than in a heap.
 */
export const placeBubble = ({
  anchor,
  bounds,
  corner,
  size,
  taken
}: {
  /** What the seat is drawn as on this screen, `null` where nothing shows it. */
  anchor: Box | null
  /** The part of the screen bubbles may lie on. */
  bounds: Box
  /** Where a seat this screen shows nowhere speaks from. */
  corner: { x: number; y: number }
  size: Size
  /** The bubbles already up, and what none may cover. */
  taken: readonly Box[]
}): BubblePlace | null => {
  const isFree = (place: BubblePlace, others: readonly Box[]): boolean => {
    const box = { ...size, left: place.left, top: place.top }

    return (
      isWithin({ bounds, box }) && others.every((other) => areApart(box, other))
    )
  }

  if (anchor === null) {
    return (
      placesAround({ bounds, point: corner, size }).find((place) =>
        isFree(place, taken)
      ) ?? null
    )
  }

  return (
    placesTouching({ anchor, bounds, size }).find((place) =>
      isFree(place, taken)
    ) ??
    placesAround({ bounds, point: centreOf(anchor), size }).find((place) =>
      isFree(place, [...taken, anchor])
    ) ??
    null
  )
}
