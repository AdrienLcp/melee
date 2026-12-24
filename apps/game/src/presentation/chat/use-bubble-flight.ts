import { type RefObject, useEffect } from 'react'

import {
  type Box,
  type BubblePlace,
  placeBubble,
  type Size
} from '@/helpers/bubble-placement'
import { prefersReducedMotion } from '@/infrastructure/browser'

import {
  pinnedBoxes,
  seatAnchorOf,
  seenBoxOf,
  viewportBox
} from './seat-anchor'
import { type SpokenMessage, useChatVoice } from './table-chat'

/** Long enough to find the pawn that speaks and read sixty characters. */
const SHOWN_MS = 5_000
/** Past this a message with no room to be read has missed its moment. */
const WAITS_MS = 10_000
/** How often a seat is looked for again: a page may draw it somewhere else. */
const LOOKED_FOR_EVERY_MS = 200
/** What a bubble keeps clear of the screen's edges. */
const EDGE = 8
/** How much of a jump between two cases is left a frame later. */
const GLIDE_LEFT = 0.8

type Point = { x: number; y: number }

type Flight = {
  anchor: Element | null
  arrivedAt: number
  /** What is left to travel after its seat was drawn somewhere else. */
  glide: Point
  lookedAt: number
  /** The bubble's corner from its anchor's, or on the screen without one. */
  offset: Point
  shownAt: number
  size: Size
  spot: Point
  state: 'leaving' | 'shown' | 'waiting'
}

/**
 * Moves the bubbles, frame by frame and outside React: each waits, unseen, for
 * a place near its seat, follows that seat while it is up — a pawn walks, a
 * list scrolls — and leaves after its time, when its seat speaks again or
 * when the screen no longer shows it.
 */
export const useBubbleFlight = ({
  bubbles,
  spoken
}: {
  /** Each bubble's element, by its message's key. */
  bubbles: RefObject<Map<number, HTMLElement>>
  spoken: readonly SpokenMessage[]
}): void => {
  const { forget } = useChatVoice()

  useEffect(() => {
    const elements = bubbles.current
    let frame = 0

    const step = (now: number) => {
      const messages = spoken.filter(({ key }) => elements.has(key))
      const taken: Box[] = pinnedBoxes()
      const corner = document.querySelector('.app-menu .corner')
      const cornerBox = corner?.getBoundingClientRect() ?? null

      if (cornerBox !== null) {
        taken.push(cornerBox)
      }

      for (const [index, message] of messages.entries()) {
        const element = elements.get(message.key)

        if (element === undefined) {
          continue
        }

        const flight = flightOf({ element, now })
        const isSpokenOver = messages
          .slice(index + 1)
          .some(({ playerId }) => playerId === message.playerId)

        if (flight.state === 'leaving') {
          if (!isStillPlaying(element)) {
            forget(message.key)
          }
          continue
        }

        lookForSeat({ flight, message, now })

        if (flight.state === 'waiting') {
          if (isSpokenOver || now - flight.arrivedAt > WAITS_MS) {
            forget(message.key)
          }
          continue
        }

        const isSeatGone = flight.anchor !== null && !flight.anchor.isConnected

        if (isSpokenOver || isSeatGone || now - flight.shownAt > SHOWN_MS) {
          leave({ element, flight })
          continue
        }

        follow({ element, flight })
        taken.push({
          ...flight.size,
          left: flight.spot.x,
          top: flight.spot.y
        })
      }

      const viewport = viewportBox()
      const bounds = {
        height: viewport.height - EDGE * 2,
        left: EDGE,
        top: EDGE,
        width: viewport.width - EDGE * 2
      }

      // Seats this screen shows nowhere speak over what it shows instead, the
      // question on a phone: one at a time there, more as the screen widens.
      const mostFromCorner = Math.max(1, Math.floor(viewport.width / 480))
      let spokenFromCorner = messages.filter(({ key }) => {
        const element = elements.get(key)
        const flight = element === undefined ? undefined : FLIGHTS.get(element)

        return flight?.state === 'shown' && flight.anchor === null
      }).length

      for (const { key } of messages) {
        const element = elements.get(key)
        const flight = element === undefined ? undefined : FLIGHTS.get(element)

        if (element === undefined || flight?.state !== 'waiting') {
          continue
        }

        const size = {
          height: element.offsetHeight,
          width: element.offsetWidth
        }
        const anchor = flight.anchor === null ? null : seenBoxOf(flight.anchor)
        if (anchor === null && spokenFromCorner >= mostFromCorner) {
          continue
        }

        const place = placeBubble({
          anchor,
          bounds,
          corner: besideCorner({ bounds, corner: cornerBox, size }),
          size,
          taken
        })

        if (place !== null) {
          spokenFromCorner += anchor === null ? 1 : 0
          show({ anchor, element, flight, now, place, size })
          taken.push({ ...size, left: place.left, top: place.top })
        }
      }

      frame = requestAnimationFrame(step)
    }

    frame = requestAnimationFrame(step)

    return () => {
      cancelAnimationFrame(frame)
    }
  }, [bubbles, forget, spoken])
}

/** Level with the shell's corner and beside it: the header, before the question. */
const besideCorner = ({
  bounds,
  corner,
  size
}: {
  bounds: Box
  corner: Box | null
  size: Size
}): Point => {
  const y = bounds.top + size.height / 2

  if (corner === null) {
    return { x: bounds.left + bounds.width, y }
  }

  const isAtStart = corner.left + corner.width / 2 < bounds.width / 2
  const reach = EDGE + size.width / 2

  return {
    x: isAtStart ? corner.left + corner.width + reach : corner.left - reach,
    y
  }
}

/** Kept by element, so a message arriving restarts the loop and no flight. */
const FLIGHTS = new WeakMap<HTMLElement, Flight>()

const flightOf = ({
  element,
  now
}: {
  element: HTMLElement
  now: number
}): Flight => {
  const known = FLIGHTS.get(element)

  if (known !== undefined) {
    return known
  }

  const flight: Flight = {
    anchor: null,
    arrivedAt: now,
    glide: { x: 0, y: 0 },
    lookedAt: Number.NEGATIVE_INFINITY,
    offset: { x: 0, y: 0 },
    shownAt: now,
    size: { height: 0, width: 0 },
    spot: { x: 0, y: 0 },
    state: 'waiting'
  }

  FLIGHTS.set(element, flight)

  return flight
}

/** A bubble up on its own keeps its corner: only what hangs on a seat follows one. */
const lookForSeat = ({
  flight,
  message,
  now
}: {
  flight: Flight
  message: SpokenMessage
  now: number
}): void => {
  const isUpAlone = flight.state === 'shown' && flight.anchor === null

  if (
    isUpAlone ||
    (now - flight.lookedAt < LOOKED_FOR_EVERY_MS &&
      flight.anchor?.isConnected !== false)
  ) {
    return
  }

  flight.lookedAt = now

  const seat = seatAnchorOf(message.playerId)

  if (flight.state === 'shown' && seat !== null && seat !== flight.anchor) {
    const box = seat.getBoundingClientRect()

    flight.glide = {
      x: flight.spot.x - box.left - flight.offset.x,
      y: flight.spot.y - box.top - flight.offset.y
    }
  }

  if (flight.state === 'waiting' || seat !== null) {
    flight.anchor = seat
  }
}

const show = ({
  anchor,
  element,
  flight,
  now,
  place,
  size
}: {
  anchor: Box | null
  element: HTMLElement
  flight: Flight
  now: number
  place: BubblePlace
  size: Size
}): void => {
  flight.offset = {
    x: place.left - (anchor?.left ?? 0),
    y: place.top - (anchor?.top ?? 0)
  }
  flight.anchor = anchor === null ? null : flight.anchor
  flight.shownAt = now
  flight.size = size
  flight.spot = { x: place.left, y: place.top }
  flight.state = 'shown'
  draw({ element, flight })

  if (place.side !== null && anchor !== null) {
    const isAcross = place.side === 'above' || place.side === 'below'
    const along = isAcross
      ? anchor.left + anchor.width / 2 - place.left
      : anchor.top + anchor.height / 2 - place.top

    element.style.setProperty('--tail-at', `${Math.round(along)}px`)
    element.dataset['side'] = place.side
  }

  element.dataset['state'] = 'shown'
}

const follow = ({
  element,
  flight
}: {
  element: HTMLElement
  flight: Flight
}): void => {
  if (flight.anchor === null) {
    return
  }

  const box = flight.anchor.getBoundingClientRect()
  const left = prefersReducedMotion() ? 0 : GLIDE_LEFT

  flight.glide = { x: flight.glide.x * left, y: flight.glide.y * left }
  flight.spot = {
    x: box.left + flight.offset.x + flight.glide.x,
    y: box.top + flight.offset.y + flight.glide.y
  }
  draw({ element, flight })
}

const leave = ({
  element,
  flight
}: {
  element: HTMLElement
  flight: Flight
}): void => {
  flight.state = 'leaving'
  element.dataset['state'] = 'leaving'
}

const draw = ({
  element,
  flight
}: {
  element: HTMLElement
  flight: Flight
}): void => {
  element.style.translate = `${Math.round(flight.spot.x)}px ${Math.round(flight.spot.y)}px`
}

const isStillPlaying = (element: HTMLElement): boolean =>
  element
    .getAnimations({ subtree: true })
    .some(({ playState }) => playState === 'running')
