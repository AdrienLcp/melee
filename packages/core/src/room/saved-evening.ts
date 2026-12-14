import type { Deck } from '@melee/protocol/deck'
import {
  EVENING_NAME_MAX_LENGTH,
  type EveningFlow
} from '@melee/protocol/evening'
import type { GameKind, GameSettings } from '@melee/protocol/game'
import type { Locale } from '@melee/protocol/locale'
import {
  LINE_UP_MAX_ENTRIES,
  type RoomSettings,
  RUNNING_ORDER_MAX_ROWS
} from '@melee/protocol/room'

import { lengthOnTrack } from '../board/track-finish'
import { fittedToAloud } from './line-up'
import { dealsHold } from './line-up-deals'
import { modesHold } from './line-up-modes'
import { toursHold } from './line-up-tours'
import { type GameSetup, movedToEntry, openedSetup } from './room-settings'
import { orderHolds } from './running-order'

/** How many evenings one host keeps at most. */
export const SAVED_EVENINGS_MAX = 20

/**
 * The colours a host may give an evening they kept, to find it at a glance:
 * the ready-made lids' own family, so an evening of theirs sits beside the
 * app's at the same weight and reads under the same ink in both palettes.
 */
export const LINE_UP_COLOURS = [
  'coral',
  'apricot',
  'sun',
  'lime',
  'mint',
  'sky',
  'blue',
  'lilac',
  'rose'
] as const

export type LineUpColour = (typeof LINE_UP_COLOURS)[number]

/**
 * An entry as it was saved, or only its game when what it was set to no longer
 * reads — a setting changed shape, a source went away. The game is the part
 * worth keeping: the evening still plays it, on what the host last left it at.
 */
export type SavedEntry = GameSettings | GameKind

/**
 * An evening a host kept under a name, to run again on another night: its
 * entries with what each is set to, how many rounds it plays and the order it
 * plays them in, how it runs and the content it brings. The teams, the board
 * and the judge are not part of it — those are the host's, laid over every
 * table already.
 */
export type SavedEvening = {
  /**
   * The colour the host gave it, `null` for none. Absent says nothing: an
   * evening kept again without one keeps the colour it already had.
   */
  colour?: LineUpColour | null
  /**
   * The evening's own content, one deck per entry by index and `null` where an
   * entry brings none — see `decksSchema`. Empty for none at all.
   */
  decks: (Deck | null)[]
  /**
   * How it runs, or `null` to run on whatever the host last left the room
   * at — an evening kept before it carried one, a ready-made line-up, a table
   * run again from history.
   */
  flow: EveningFlow | null
  lineUp: SavedEntry[]
  /** What each entry is dealt to; empty for every entry's default. */
  lineUpDeals: RoomSettings['lineUpDeals']
  /** How each entry is answered; absent or short for each to open on its game's. */
  lineUpModes?: RoomSettings['lineUpModes']
  /** How many passes each entry plays; absent or short for one each. */
  lineUpTours?: RoomSettings['lineUpTours']
  name: string
  roundCount: RoomSettings['roundCount']
  /** The order as the host left it; empty to have the room deal one. */
  runningOrder: RoomSettings['runningOrder']
}

/**
 * The evening `settings` is running, kept under `name`, with `decks` — the
 * console never holds the room's, so it passes those of the evening it keeps
 * again (`decksKeptOver`), or none.
 */
export const savedEveningOf = ({
  decks,
  name,
  settings
}: {
  decks: (Deck | null)[]
  name: string
  settings: RoomSettings
}): SavedEvening => ({
  decks,
  flow: {
    autoAdvanceMs: settings.autoAdvanceMs,
    countdownMs: settings.countdownMs,
    hostOpensNextRound: settings.hostOpensNextRound
  },
  lineUp: settings.lineUp,
  lineUpDeals: settings.lineUpDeals,
  lineUpModes: settings.lineUpModes,
  lineUpTours: settings.lineUpTours,
  name: name.trim().slice(0, EVENING_NAME_MAX_LENGTH),
  roundCount: settings.roundCount,
  runningOrder: settings.runningOrder
})

/**
 * The evenings with `evening` kept among them: in place of the one kept as
 * `replacing` — its own name unless it was renamed — or else of one of the
 * same name, which is how a host updates a saved evening, keeping its colour
 * when `evening` says none; first otherwise. Another of the new name goes, so
 * a rename onto it leaves one. The oldest falls off past `SAVED_EVENINGS_MAX`.
 */
export const withEveningSaved = ({
  evening,
  evenings,
  replacing = evening.name
}: {
  evening: SavedEvening
  evenings: readonly SavedEvening[]
  replacing?: string
}): SavedEvening[] => {
  const replaced = evenings.findIndex((saved) =>
    isSameName(saved.name, replacing)
  )
  const at =
    replaced === -1
      ? evenings.findIndex((saved) => isSameName(saved.name, evening.name))
      : replaced
  const kept = evenings[at]

  if (kept === undefined) {
    return [evening, ...evenings].slice(0, SAVED_EVENINGS_MAX)
  }

  return evenings
    .with(
      at,
      evening.colour === undefined
        ? { ...evening, colour: kept.colour }
        : evening
    )
    .filter(
      (saved, index) => index === at || !isSameName(saved.name, evening.name)
    )
}

/**
 * The evenings with `imported` folded in from another machine: one of the
 * same name is replaced in place, as keeping it again would, and the rest are
 * added after the ones already here — up to `SAVED_EVENINGS_MAX`, so a file
 * never pushes out an evening this host kept here.
 */
export const withEveningsImported = ({
  evenings,
  imported
}: {
  evenings: readonly SavedEvening[]
  imported: readonly SavedEvening[]
}): SavedEvening[] => {
  const kept = [...evenings]

  for (const evening of imported) {
    const at = kept.findIndex((saved) => isSameName(saved.name, evening.name))

    if (at !== -1) {
      kept[at] = evening
    } else if (kept.length < SAVED_EVENINGS_MAX) {
      kept.push(evening)
    }
  }

  return kept
}

export const withoutEvening = ({
  evenings,
  name
}: {
  evenings: readonly SavedEvening[]
  name: string
}): SavedEvening[] => evenings.filter((saved) => !isSameName(saved.name, name))

/** Whether two names are the same evening's: case and edges aside. */
export const isSameName = (left: string, right: string): boolean =>
  left.trim().toLocaleLowerCase() === right.trim().toLocaleLowerCase()

/**
 * The room's settings running `evening` from its first round: each entry on
 * what it was saved at, an entry whose settings were lost on what this host
 * last left its game at, the order as it was saved when it still points into
 * the line-up — the room deals one otherwise — the room on the entry that
 * order opens with, and run the way it was kept. A table answering aloud takes out what it cannot play,
 * the way ticking it would.
 */
export const withSavedEvening = ({
  evening,
  locale,
  rememberedFor,
  settings
}: {
  evening: SavedEvening
  locale: Locale
  /** What this host last left a game set to, or `null` if they never have. */
  rememberedFor: (game: GameKind) => GameSetup | null
  settings: RoomSettings
}): RoomSettings => {
  const lineUp = evening.lineUp
    .slice(0, LINE_UP_MAX_ENTRIES)
    .map((entry) =>
      typeof entry === 'string'
        ? (rememberedFor(entry) ?? openedSetup({ game: entry, locale })).game
        : entry
    )

  if (lineUp.length === 0) {
    return settings
  }

  const roundCount = lengthOnTrack({ roundCount: evening.roundCount, settings })
  const runningOrder = orderHolds({ lineUp, order: evening.runningOrder })
    ? evening.runningOrder.slice(0, RUNNING_ORDER_MAX_ROWS)
    : []
  const lineUpDeals = dealsHold({ deals: evening.lineUpDeals, lineUp })
    ? evening.lineUpDeals
    : []
  const savedModes = evening.lineUpModes ?? []
  const lineUpModes = modesHold({ lineUp, modes: savedModes }) ? savedModes : []
  const savedTours = evening.lineUpTours ?? []
  const lineUpTours = toursHold({ lineUp, tours: savedTours }) ? savedTours : []
  const first =
    lineUp.length > 1 ? (runningOrder.find((row) => row !== null) ?? 0) : 0
  const firstEntry = lineUp[first]

  if (firstEntry === undefined) {
    return settings
  }

  const moved = movedToEntry({
    at: first,
    locale,
    remembered: rememberedFor(firstEntry.kind),
    settings: {
      ...settings,
      lineUp,
      lineUpDeals,
      lineUpModes,
      lineUpName: evening.name,
      lineUpTours,
      roundCount,
      runningOrder
    }
  })

  return fittedToAloud({
    locale,
    rememberedFor,
    settings: { ...moved, ...evening.flow, roundCount }
  })
}
