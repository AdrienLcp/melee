import { describe, expect, it } from 'vite-plus/test'

import {
  clampedView,
  DEEPEST_MAP_WIDTH_PX,
  fittedView,
  framedOn,
  pannedBy,
  perchedOver,
  pinched,
  toMap,
  toScreen,
  zoomedAround
} from './map-view'

const map = { height: 500, width: 1000 }
const portrait = { height: 800, width: 400 }
const deepestScale = DEEPEST_MAP_WIDTH_PX / map.width

describe('map view', () => {
  it('[map] fits the whole world across a portrait frame, centred on its height', () => {
    expect(fittedView({ frame: portrait, map })).toEqual({
      scale: 0.4,
      x: 0,
      y: 300
    })
  })

  it('[map] keeps the map point under the finger while zooming', () => {
    const view = fittedView({ frame: portrait, map })
    const focus = [200, 400] as const
    const zoomed = zoomedAround({
      factor: 4,
      focus,
      frame: portrait,
      map,
      view
    })

    expect(toScreen(zoomed, toMap(view, focus))).toEqual(focus)
    expect(zoomed.scale).toBe(1.6)
  })

  it('[map] never zooms out past the whole world, nor in past the deepest zoom', () => {
    const view = fittedView({ frame: portrait, map })
    const focus = [200, 400] as const

    expect(
      zoomedAround({ factor: 0.1, focus, frame: portrait, map, view }).scale
    ).toBe(0.4)
    expect(
      zoomedAround({ factor: 1000, focus, frame: portrait, map, view }).scale
    ).toBe(deepestScale)
  })

  it('[map] stops a pan where the map edge meets the frame edge', () => {
    const view = clampedView({
      frame: portrait,
      map,
      view: { scale: 2, x: -100, y: -100 }
    })

    expect(pannedBy({ by: [500, -5000], frame: portrait, map, view })).toEqual({
      scale: 2,
      x: 0,
      y: 800 - 1000
    })
  })

  it('[map] keeps a map shorter than the frame inside it, wherever it is panned', () => {
    const view = fittedView({ frame: portrait, map })

    expect(pannedBy({ by: [0, 120], frame: portrait, map, view }).y).toBe(420)
    expect(pannedBy({ by: [0, 5000], frame: portrait, map, view }).y).toBe(600)
    expect(pannedBy({ by: [0, -5000], frame: portrait, map, view }).y).toBe(0)
  })

  it('[map] keeps the point under the finger off the middle of a portrait frame', () => {
    const view = fittedView({ frame: portrait, map })
    const focus = [200, 330] as const
    const zoomed = zoomedAround({
      factor: 1.5,
      focus,
      frame: portrait,
      map,
      view
    })

    expect(toScreen(zoomed, toMap(view, focus))).toEqual(focus)
  })

  it('[map] keeps the point under the finger when the zoom hits its ceiling', () => {
    const view = { scale: deepestScale - 1, x: -2000, y: -1000 }
    const focus = [120, 500] as const
    const zoomed = zoomedAround({
      factor: 4,
      focus,
      frame: portrait,
      map,
      view
    })

    expect(zoomed.scale).toBe(deepestScale)
    const [x, y] = toScreen(zoomed, toMap(view, focus))
    expect(x).toBeCloseTo(focus[0])
    expect(y).toBeCloseTo(focus[1])
  })

  it('[map] follows two fingers spreading apart around their midpoint', () => {
    const view = fittedView({ frame: portrait, map })
    const from = [
      [150, 400],
      [250, 400]
    ] as const
    const to = [
      [100, 400],
      [300, 400]
    ] as const
    const result = pinched({ frame: portrait, from, map, to, view })

    expect(result.scale).toBe(0.8)
    expect(toScreen(result, toMap(view, [200, 400]))).toEqual([200, 400])
  })

  it('[map] frames a box in the middle of the frame, with room around it', () => {
    const box = { max: [600, 300], min: [500, 250] } as const
    const view = framedOn({ box, frame: portrait, map })
    const [left, top] = toScreen(view, box.min)
    const [right, bottom] = toScreen(view, box.max)

    expect((left + right) / 2).toBeCloseTo(portrait.width / 2)
    expect((top + bottom) / 2).toBeCloseTo(portrait.height / 2)
    expect(right - left).toBeCloseTo(portrait.width * 0.7)
  })

  it('[map] frames a point no deeper than the zoom allows', () => {
    const view = framedOn({
      box: { max: [500, 250], min: [500, 250] },
      frame: portrait,
      map
    })

    expect(view.scale).toBe(deepestScale)
  })

  it('[map] zooms the narrowest phone as deep as a wall, deep enough to cover a thumb with Malta', () => {
    const narrowPhone = { height: 640, width: 320 }
    const wall = { height: 1080, width: 1920 }
    const deepestOn = (frame: typeof wall) =>
      zoomedAround({
        factor: 10_000,
        focus: [0, 0],
        frame,
        map,
        view: fittedView({ frame, map })
      }).scale
    const maltaSpan = 1
    const thumbPx = 44

    expect(deepestOn(narrowPhone)).toBe(deepestOn(wall))
    expect(maltaSpan * deepestOn(narrowPhone)).toBeGreaterThan(thumbPx)
  })
})

describe('a framing with a least span', () => {
  const wall = { height: 900, width: 1600 }
  const phone = { height: 1600, width: 900 }
  /** About Europe across, on a map a thousand units wide. */
  const leastSpan = 120
  /** What the framing's margins leave the box of the frame. */
  const room = 0.7
  const roundParis = { max: [512, 78], min: [505, 72] } as const

  it('[map] opens a tight cluster on the region round it, across a wide frame', () => {
    const view = framedOn({ box: roundParis, frame: wall, leastSpan, map })

    expect(wall.width / view.scale).toBeCloseTo(leastSpan / room)
  })

  it('[map] spends the least span on the long side of an upright frame', () => {
    const view = framedOn({ box: roundParis, frame: phone, leastSpan, map })

    expect(phone.height / view.scale).toBeCloseTo(leastSpan / room)
  })

  it('[map] widens to a far pawn rather than leaving it off', () => {
    const toBrazil = { max: [512, 290], min: [330, 72] } as const
    const view = framedOn({ box: toBrazil, frame: wall, leastSpan, map })
    const [left, top] = toScreen(view, toBrazil.min)
    const [right, bottom] = toScreen(view, toBrazil.max)

    expect(left).toBeGreaterThanOrEqual(0)
    expect(top).toBeGreaterThanOrEqual(0)
    expect(right).toBeLessThanOrEqual(wall.width)
    expect(bottom).toBeLessThanOrEqual(wall.height)
    expect(wall.width / view.scale).toBeGreaterThan(leastSpan / room)
  })

  it('[map] leaves a box wider than the least span as it would frame it', () => {
    const box = { max: [700, 300], min: [300, 100] } as const

    expect(framedOn({ box, frame: wall, leastSpan, map })).toEqual(
      framedOn({ box, frame: wall, map })
    )
  })
})

describe('perched over a pawn', () => {
  const frame = { height: 600, width: 400 }
  const box = { height: 60, width: 200 }
  const lift = 40
  const margin = 10

  it('[map] sits centred above the pawn, clear of its head', () => {
    expect(
      perchedOver({ anchor: [200, 300], box, frame, lift, margin })
    ).toEqual({
      at: [100, 190],
      isBelow: false
    })
  })

  it('[map] flips under the tip when the frame top would cut it', () => {
    expect(
      perchedOver({ anchor: [200, 80], box, frame, lift, margin })
    ).toEqual({
      at: [100, 90],
      isBelow: true
    })
  })

  it('[map] slides along an edge rather than past it', () => {
    expect(
      perchedOver({ anchor: [20, 300], box, frame, lift, margin }).at[0]
    ).toBe(margin)
    expect(
      perchedOver({ anchor: [390, 300], box, frame, lift, margin }).at[0]
    ).toBe(190)
  })

  it('[map] stays inside a frame too short to hold it under the pawn', () => {
    expect(
      perchedOver({
        anchor: [200, 80],
        box,
        frame: { height: 120, width: 400 },
        lift,
        margin
      }).at[1]
    ).toBe(50)
  })
})
