import type { GameKind, GameSettings } from '@melee/protocol/game'
import type { Locale } from '@melee/protocol/locale'
import {
  DEFAULT_ROOM_SETTINGS,
  LINE_UP_MAX_ENTRIES,
  type LineUpDeal,
  type RoomSettings
} from '@melee/protocol/room'
import type { TrackSource } from '@melee/protocol/track'

import { joiningAtEveningDifficulty } from './evening-difficulty'
import { isPlayableAloud } from './game-capabilities'
import { dealsHold, dealsOf, defaultDealOf } from './line-up-deals'
import { modesHold, modesOf } from './line-up-modes'
import { toursHold, toursOf } from './line-up-tours'
import {
  type GameSetup,
  movedToEntry,
  movedToGame,
  openedSetup
} from './room-settings'
import { orderHolds, orderWithEntryAdded, remappedOrder } from './running-order'

/**
 * Whether `game` was opened from the entry `lineUpAt` points at — always, once
 * there is a game, and nothing ticked before there is. The schema cannot say
 * it across three fields, so the server asks here before it accepts a settings
 * frame. Nor can it say that a table answering aloud ticks only games played
 * without a screen.
 *
 * The kind is what has to agree, not the settings: the entry follows `game`
 * once the frame is accepted, which is `followedByLineUp`. A running order
 * points at entries of the line-up and nowhere else.
 */
export const lineUpHolds = (settings: RoomSettings): boolean => {
  const {
    game,
    lineUp,
    lineUpAt,
    lineUpDeals,
    lineUpModes,
    lineUpTours,
    runningOrder,
    teams
  } = settings

  if (game === null) {
    return (
      lineUp.length === 0 &&
      lineUpAt === null &&
      lineUpDeals.length === 0 &&
      lineUpModes.length === 0 &&
      lineUpTours.length === 0 &&
      runningOrder.length === 0
    )
  }

  return (
    lineUpAt !== null &&
    orderHolds({ lineUp, order: runningOrder }) &&
    dealsHold({ deals: lineUpDeals, lineUp }) &&
    modesHold({ lineUp, modes: lineUpModes }) &&
    toursHold({ lineUp, tours: lineUpTours }) &&
    lineUp[lineUpAt]?.kind === game.kind &&
    lineUp.every((entry) => isPlayableAloud({ game: entry.kind, teams }))
  )
}

/**
 * The settings with nothing planned, the table's own kept: what a game
 * answers goes back to the shell's placeholders, as in a room just opened.
 */
export const withNothingPlanned = (settings: RoomSettings): RoomSettings => ({
  ...settings,
  autoAdvanceMs: DEFAULT_ROOM_SETTINGS.autoAdvanceMs,
  game: null,
  lineUp: [],
  lineUpAt: null,
  lineUpDeals: [],
  lineUpModes: [],
  lineUpName: null,
  lineUpTours: [],
  mode: DEFAULT_ROOM_SETTINGS.mode,
  roundCount: DEFAULT_ROOM_SETTINGS.roundCount,
  runningOrder: []
})

/**
 * The settings with `game` and `mode` written back into the entry they were
 * opened from, so a blind test moved to film scores in the fold is the
 * film-score entry from then on, and comes back on them, answered the same
 * way, when it is drawn again.
 */
export const followedByLineUp = (settings: RoomSettings): RoomSettings => {
  const { game, lineUp, lineUpAt } = settings

  if (game === null || lineUpAt === null || lineUpAt >= lineUp.length) {
    return settings
  }

  return {
    ...settings,
    lineUp: lineUp.with(lineUpAt, game),
    lineUpModes: modesOf({ lineUp, modes: settings.lineUpModes }).with(
      lineUpAt,
      settings.mode
    )
  }
}

/**
 * The settings with the blind test at `at` drawing from `source`. The next
 * round's entry is written through `game`, because the server copies `game`
 * over that entry on every frame and an edit made to the entry alone would be
 * undone by it. An entry that is not a blind test is left as it was.
 */
export const withEntrySource = ({
  at,
  settings,
  source
}: {
  at: number
  settings: RoomSettings
  source: TrackSource
}): RoomSettings => {
  const isNext = at === settings.lineUpAt
  const entry = isNext ? settings.game : settings.lineUp[at]

  if (entry?.kind !== 'blindtest') {
    return settings
  }

  const changed = { ...entry, source }

  return isNext
    ? { ...settings, game: changed }
    : { ...settings, lineUp: settings.lineUp.with(at, changed) }
}

/** The games ticked, each once, in the order they were first ticked. */
export const kindsInLineUp = (lineUp: readonly GameSettings[]): GameKind[] => [
  ...new Set(lineUp.map((entry) => entry.kind))
]

/**
 * The settings with every entry of `game` ticked into the line-up or taken out
 * of it.
 *
 * The first tick of a room still deciding picks its game. A game joins on what
 * this host last left it set to. Taking out the game the next round is on
 * moves the room to the first entry left. The last game cannot be taken out: a
 * room that has picked a game does not go back to deciding.
 */
export const toggledInLineUp = ({
  game,
  locale,
  rememberedFor,
  settings
}: {
  game: GameKind
  locale: Locale
  /** What this host last left a game set to, or `null` if they never have. */
  rememberedFor: (game: GameKind) => GameSetup | null
  settings: RoomSettings
}): RoomSettings => {
  const { lineUp } = settings

  if (!lineUp.some((entry) => entry.kind === game)) {
    return withEntryAdded({
      game,
      locale,
      remembered: rememberedFor(game),
      settings
    })
  }

  return withoutEntries({
    isTakenOut: (entry) => entry.kind === game,
    locale,
    rememberedFor,
    settings
  })
}

/**
 * The settings with one more entry of `game` at the end of the line-up, on
 * what this host last left the game set to — a second entry of a game already
 * there is a variant the host then sets apart. The next round stays where it
 * was: adding a round to the evening is not choosing it, and the evening
 * plays it last. A room still deciding picks the game instead, and a
 * full line-up is left as it is.
 *
 * An entry dealt to the draw alone gets no row; one whose game may not be
 * drawn is dealt its row whatever `deal` says.
 */
export const withEntryAdded = ({
  deal,
  game,
  locale,
  remembered,
  settings
}: {
  /** What the entry is dealt to; its game's default (`defaultDealOf`) when absent. */
  deal?: LineUpDeal
  game: GameKind
  locale: Locale
  /** What this host last left `game` set to, or `null` if they never have. */
  remembered: GameSetup | null
  settings: RoomSettings
}): RoomSettings => {
  if (settings.game === null) {
    return movedToGame({ game, locale, remembered, settings })
  }

  if (settings.lineUp.length >= LINE_UP_MAX_ENTRIES) {
    return settings
  }

  const joining = joiningAtEveningDifficulty({
    joining: (remembered ?? openedSetup({ game, locale })).game,
    lineUp: followedByLineUp(settings).lineUp
  })
  const lineUp = [...settings.lineUp, joining]
  const askedDeals = [
    ...dealsOf({ deals: settings.lineUpDeals, lineUp: settings.lineUp }),
    deal ?? defaultDealOf(joining)
  ]
  const lineUpDeals = dealsHold({ deals: askedDeals, lineUp })
    ? askedDeals
    : askedDeals.with(-1, 'row')

  return {
    ...settings,
    lineUp,
    lineUpDeals,
    runningOrder:
      lineUpDeals.at(-1) === 'chance'
        ? settings.runningOrder
        : orderWithEntryAdded({
            at: settings.lineUp.length,
            order: settings.runningOrder
          })
  }
}

/**
 * The settings with a copy of the line-up's entry `at`, set and dealt exactly
 * as it is, planned on the row after its own still to come, or last when it has none.
 * Copying the entry is what adding its game cannot do: the host's setup is
 * remembered once per game, so a second quiz added from the shelf joins on
 * whichever quiz was set last rather than the one being copied. A full
 * line-up is left as it is.
 */
export const withEntryDuplicated = ({
  at,
  settings,
  upcoming
}: {
  at: number
  settings: RoomSettings
  /** The round about to open, counted from 0. */
  upcoming: number
}): RoomSettings => {
  const followed = followedByLineUp(settings)
  const entry = followed.lineUp[at]

  if (entry === undefined || followed.lineUp.length >= LINE_UP_MAX_ENTRIES) {
    return settings
  }

  const copyAt = followed.lineUp.length
  const ownRow = followed.runningOrder.findIndex(
    (row, index) => index >= upcoming && row === at
  )
  const deals = dealsOf({
    deals: followed.lineUpDeals,
    lineUp: followed.lineUp
  })
  const modes = modesOf({
    lineUp: followed.lineUp,
    modes: followed.lineUpModes
  })
  const tours = toursOf({
    lineUp: followed.lineUp,
    tours: followed.lineUpTours
  })

  return {
    ...followed,
    lineUp: [...followed.lineUp, entry],
    lineUpDeals: [...deals, deals[at] ?? defaultDealOf(entry)],
    lineUpModes: [...modes, modes[at] ?? null],
    lineUpTours: [...tours, tours[at] ?? 1],
    runningOrder:
      ownRow === -1
        ? orderWithEntryAdded({ at: copyAt, order: followed.runningOrder })
        : followed.runningOrder.toSpliced(ownRow + 1, 0, copyAt)
  }
}

/**
 * The settings with the line-up's entry `at` taken out. When it was the one
 * the next round is on, the room moves to the entry after it, or to the one
 * before it at the end; the last entry cannot be taken out.
 */
export const withoutEntry = ({
  at,
  locale,
  rememberedFor,
  settings
}: {
  at: number
  locale: Locale
  rememberedFor: (game: GameKind) => GameSetup | null
  settings: RoomSettings
}): RoomSettings =>
  withoutEntries({
    isTakenOut: (_entry, index) => index === at,
    locale,
    rememberedFor,
    settings
  })

const withoutEntries = ({
  isTakenOut,
  locale,
  rememberedFor,
  settings
}: {
  isTakenOut: (entry: GameSettings, index: number) => boolean
  locale: Locale
  rememberedFor: (game: GameKind) => GameSetup | null
  settings: RoomSettings
}): RoomSettings => {
  const { lineUp, lineUpAt } = settings
  const kept = lineUp.flatMap((entry, index) =>
    isTakenOut(entry, index) ? [] : [{ entry, index }]
  )

  if (kept.length === 0 || kept.length === lineUp.length) {
    return settings
  }

  const rest = kept.map(({ entry }) => entry)
  const deals = dealsOf({ deals: settings.lineUpDeals, lineUp })
  const lineUpDeals = kept.map(({ index }) => deals[index] ?? 'row')
  const lineUpModes = kept.map(
    ({ index }) => settings.lineUpModes[index] ?? null
  )
  const lineUpTours = kept.map(({ index }) => settings.lineUpTours[index] ?? 1)
  const indexAfter = (index: number) => {
    const at = kept.findIndex((candidate) => candidate.index === index)

    return at === -1 ? null : at
  }
  const runningOrder = remappedOrder({
    indexAfter,
    order: settings.runningOrder
  })
  const stillAt = lineUpAt === null ? null : indexAfter(lineUpAt)

  if (stillAt !== null) {
    return {
      ...settings,
      lineUp: rest,
      lineUpAt: stillAt,
      lineUpDeals,
      lineUpModes,
      lineUpTours,
      runningOrder
    }
  }

  const after = kept.findIndex(
    ({ index }) => lineUpAt === null || index > lineUpAt
  )
  const at = after === -1 ? rest.length - 1 : after
  const landing = rest[at]

  return landing === undefined
    ? settings
    : movedToEntry({
        at,
        locale,
        remembered: rememberedFor(landing.kind),
        settings: {
          ...settings,
          lineUp: rest,
          lineUpDeals,
          lineUpModes,
          lineUpTours,
          runningOrder
        }
      })
}

/** What an evening falls back to when none of its games can be played aloud. */
const FIRST_GAME_ALOUD: GameKind = 'quiz'

/**
 * The settings with every game a table answering aloud cannot play taken out
 * of the line-up, so the press that turns it on is the whole change. A room
 * still deciding has nothing to take out; an evening of only such games gets
 * the quiz, because the last tick never goes on its own.
 */
export const fittedToAloud = ({
  locale,
  rememberedFor,
  settings
}: {
  locale: Locale
  rememberedFor: (game: GameKind) => GameSetup | null
  settings: RoomSettings
}): RoomSettings => {
  const playsAloud = (game: GameKind) =>
    isPlayableAloud({ game, teams: settings.teams })
  const kinds = kindsInLineUp(settings.lineUp)

  if (kinds.every(playsAloud)) {
    return settings
  }

  const toggle = (from: RoomSettings, game: GameKind) =>
    toggledInLineUp({ game, locale, rememberedFor, settings: from })

  const withOne = kinds.some(playsAloud)
    ? settings
    : toggle(settings, FIRST_GAME_ALOUD)

  return kindsInLineUp(withOne.lineUp)
    .filter((game) => !playsAloud(game))
    .reduce(toggle, withOne)
}
