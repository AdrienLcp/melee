import { describe, expect, it } from 'vitest'

import { type Box, placeBubble } from './bubble-placement'

const PHONE: Box = { height: 844, left: 0, top: 0, width: 390 }
const WALL: Box = { height: 1080, left: 0, top: 0, width: 1920 }
const BUBBLE = { height: 48, width: 160 }

const place = ({
  anchor,
  bounds = WALL,
  taken = []
}: {
  anchor: Box | null
  bounds?: Box
  taken?: Box[]
}) =>
  placeBubble({
    anchor,
    bounds,
    corner: { x: bounds.width, y: 0 },
    size: BUBBLE,
    taken
  })

const pawnAt = (left: number, top: number): Box => ({
  height: 28,
  left,
  top,
  width: 24
})

const overlaps = (one: Box, other: Box): boolean =>
  one.left < other.left + other.width &&
  other.left < one.left + one.width &&
  one.top < other.top + other.height &&
  other.top < one.top + one.height

describe('placeBubble', () => {
  it('[chat] stands over the middle of the pawn that spoke', () => {
    expect(place({ anchor: pawnAt(500, 500) })).toEqual({
      left: 512 - 80,
      side: 'above',
      top: 500 - 10 - 48
    })
  })

  it('[chat] hangs under a pawn along the top edge', () => {
    expect(place({ anchor: pawnAt(500, 4) })?.side).toBe('below')
  })

  it('[chat] stays on the screen beside a pawn in its corner', () => {
    const placed = place({ anchor: pawnAt(362, 810), bounds: PHONE })

    expect(placed?.left).toBeGreaterThanOrEqual(0)
    expect((placed?.left ?? 0) + BUBBLE.width).toBeLessThanOrEqual(390)
    expect((placed?.top ?? 0) + BUBBLE.height).toBeLessThanOrEqual(844)
  })

  it('[chat] speaks from the corner for a seat the screen shows nowhere', () => {
    expect(place({ anchor: null, bounds: PHONE })).toEqual({
      left: 390 - 160,
      side: null,
      top: 0
    })
  })

  it('[chat] never lays two bubbles over each other, all twenty-four on one case', () => {
    const taken: Box[] = []

    for (let seat = 0; seat < 24; seat += 1) {
      const placed = place({ anchor: pawnAt(900, 40), taken })

      expect(placed).not.toBeNull()

      if (placed !== null) {
        const box = { ...BUBBLE, left: placed.left, top: placed.top }

        expect(taken.some((other) => overlaps(box, other))).toBe(false)
        taken.push(box)
      }
    }
  })

  it('[chat] has a bubble wait where a phone has no room left near its seat', () => {
    expect(
      place({ anchor: pawnAt(180, 400), bounds: PHONE, taken: [PHONE] })
    ).toBeNull()
  })
})
