import {
  HOST_SETUP_KEY,
  NICKNAME_KEY,
  OWN_LINE_UPS_HEIGHT_KEY,
  RECENT_TABLES_KEY,
  SAVED_EVENINGS_KEY
} from './preferences-storage'
import { HOST_TOKENS_KEY, SEATS_KEY } from './session-storage'

type StoredShelf = {
  /** Set on the root element when any of `keys` holds a non-empty list. */
  attribute: string
  keys: readonly string[]
}

const STORED_SHELVES: readonly StoredShelf[] = [
  {
    attribute: 'data-holds-line-ups',
    keys: [RECENT_TABLES_KEY, SAVED_EVENINGS_KEY]
  },
  { attribute: 'data-holds-table', keys: [HOST_TOKENS_KEY] }
]

type VisitTraces = {
  /** Set on the root element when any of `keys` is on the device. */
  attribute: string
  keys: readonly string[]
}

/**
 * What a device that has been at a table carries: a seat, named or not, a name
 * a room accepted, a table it opened, a console setting, a line-up it ran or
 * kept. The key being there is the test, an emptied list included: each of
 * these stores is written back when it is pruned and never removed, so a seat
 * that aged out still says the device sat down once.
 *
 * One of them says more: the recent tables are written when a table this
 * device hosts reaches its first reveal, so that key alone says the device
 * has run a table, which is what the home's door opens the best-of on.
 */
const VISIT_TRACES: readonly VisitTraces[] = [
  {
    attribute: 'data-returning',
    keys: [
      SEATS_KEY,
      NICKNAME_KEY,
      HOST_TOKENS_KEY,
      HOST_SETUP_KEY,
      RECENT_TABLES_KEY,
      SAVED_EVENINGS_KEY
    ]
  },
  { attribute: 'data-ran-table', keys: [RECENT_TABLES_KEY] }
]

type StoredHeight = {
  key: string
  /** Set on the root element to the height stored under `key`, in pixels. */
  property: string
}

/** The custom property the own line-ups' held list reads its height from. */
export const HELD_OWN_LINE_UPS_PROPERTY = '--held-own-line-ups'

const STORED_HEIGHT: StoredHeight = {
  key: OWN_LINE_UPS_HEIGHT_KEY,
  property: HELD_OWN_LINE_UPS_PROPERTY
}

const markStoredShelves = (shelves: readonly StoredShelf[]): void => {
  try {
    for (const { attribute, keys } of shelves) {
      for (const key of keys) {
        const stored: unknown = JSON.parse(localStorage.getItem(key) ?? '[]')

        if (Array.isArray(stored) && stored.length > 0) {
          document.documentElement.setAttribute(attribute, '')
        }
      }
    }
  } catch {
    // Storage refused or a blob unreadable: the page holds no room, as for a
    // first visit.
  }
}

const markVisitTraces = (traces: readonly VisitTraces[]): void => {
  try {
    for (const { attribute, keys } of traces) {
      if (keys.some((key) => localStorage.getItem(key) !== null)) {
        document.documentElement.setAttribute(attribute, '')
      }
    }
  } catch {
    // Storage refused: the page is a first visit's.
  }
}

/**
 * Marks the root of a device that has been at a table, so the home page drops
 * what it says to a first visit, and of one that has run a table, so its door
 * opens the best-of. The served page runs it ahead of its first paint; the
 * home page runs it again as it mounts, for a device that sat down or ran a
 * table since the document loaded.
 */
export const markReturningVisit = (): void => {
  markVisitTraces(VISIT_TRACES)
}

// A height drawn at another width says nothing about this one, where the
// tickets wrap differently: the held row then keeps its floor. How many boxes
// and tickets were drawn holds at any width, as `data-held-boxes` and
// `data-held-tickets`, capped at the bones the served page draws: a box and a
// ticket are drawn at one size, which the bones take.
const holdStoredHeight = ({ key, property }: StoredHeight): void => {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(key) ?? 'null')

    if (typeof stored !== 'object' || stored === null) {
      return
    }

    const root = document.documentElement

    // A list of sizes is what the build before counts wrote.
    const holdCount = (count: unknown, list: string, most: number): void => {
      const held = Array.isArray(count) ? count.length : count

      if (typeof held === 'number') {
        root.setAttribute(`data-held-${list}`, String(Math.min(held, most)))
      }
    }

    holdCount('boxes' in stored ? stored.boxes : null, 'boxes', 3)
    holdCount('tickets' in stored ? stored.tickets : null, 'tickets', 4)

    if (
      'height' in stored &&
      'width' in stored &&
      typeof stored.height === 'number' &&
      stored.width === window.innerWidth
    ) {
      root.style.setProperty(property, `${stored.height}px`)
    }
  } catch {
    // Storage refused or a blob unreadable: the floor holds.
  }
}

/**
 * Run inline in the head of every prerendered document, before anything is
 * painted, so the page holds room for what this device stored — its own
 * line-ups, as tall as they were last drawn at this width, a table it may
 * resume — instead of the app pushing them in a second later, and a device
 * that has been at a table never paints a first visit's words. Presence and a
 * height only: the app still reads each list through its schema. Written from
 * the functions' own source, which is why they close over nothing and are
 * handed their keys.
 */
export const STORED_SHELVES_SCRIPT = `(${markStoredShelves.toString()})(${JSON.stringify(STORED_SHELVES)});(${holdStoredHeight.toString()})(${JSON.stringify(STORED_HEIGHT)});(${markVisitTraces.toString()})(${JSON.stringify(VISIT_TRACES)})`
