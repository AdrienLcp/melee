import { useState } from 'react'

import type { Deck } from '@melee/protocol/deck'
import type { GameKind, ShelvedGame } from '@melee/protocol/game'
import type { ModeSettings, RoomSettings } from '@melee/protocol/room'
import { DEFAULT_ROOM_SETTINGS } from '@melee/protocol/room'
import type { TrackSource } from '@melee/protocol/track'

import { randomUnit } from '@melee/core/helpers/random'
import {
  type HostPreferences,
  rememberedSetupFor,
  rememberSettings
} from '@melee/core/room/host-preferences'
import {
  withEntryAdded,
  withEntryDuplicated,
  withEntrySource,
  withNothingPlanned,
  withoutEntry
} from '@melee/core/room/line-up'
import { withEntryMode } from '@melee/core/room/line-up-modes'
import { cardsOfOrder, composedOrder } from '@melee/core/room/line-up-tours'
import { movedToEntry } from '@melee/core/room/room-settings'
import { dealtOrder } from '@melee/core/room/running-order'
import {
  type LineUpColour,
  type SavedEvening,
  savedEveningOf,
  withSavedEvening
} from '@melee/core/room/saved-evening'
import { cardOf } from '@melee/core/room/shelf-cards'

import {
  readStoredHostPreferences,
  writeStoredHostPreferences
} from '@/infrastructure/storage/preferences-storage'
import { useI18n } from '@/presentation/i18n/i18n-provider'

/** One card of the ticket: the entry it stands for, and a key that follows it through a move. */
export type ComposedCard = {
  /** The entry's index in the line-up. */
  at: number
  id: string
}

type Composition = {
  cards: ComposedCard[]
  colour: LineUpColour | null
  /**
   * The content a loaded evening brought, by the id of the card it was
   * written for, so it follows its card through a move or a removal.
   */
  decksByCard: Readonly<Partial<Record<string, Deck>>>
  name: string
  settings: RoomSettings
}

const storedPreferences = (): HostPreferences | null => {
  const stored = readStoredHostPreferences()

  return stored.status === 'success' ? stored.data : null
}

let lastCardId = 0

const newCardId = (): string => {
  lastCardId += 1

  return `card-${lastCardId}`
}

/** The settings with the running order the cards play: every pass, in the cards' order. */
const withComposedOrder = ({
  cards,
  settings
}: Pick<Composition, 'cards' | 'settings'>): RoomSettings => ({
  ...settings,
  // An evening composed here plays until its board's finish or its host:
  // what comes after its order is the table's own choice.
  roundCount: null,
  runningOrder: composedOrder({
    cards: cards.map((card) => card.at),
    tours: settings.lineUpTours
  })
})

/**
 * An evening composed before any room exists: the cards of a paper ticket,
 * each a line-up entry, whose order is the running order and whose passes
 * (`lineUpTours`) repeat it — held as the settings a room would play it on,
 * so every change goes through the rules the lobby's own changes do.
 *
 * The table's own settings — teams, board, what comes after the order, speed
 * — are the host's, laid over every table: each change is filed in the host's
 * preferences as it is made, as the console files its own.
 */
export const useComposition = ({ placeholder }: { placeholder: string }) => {
  const { locale } = useI18n()
  const [preferences, setPreferences] = useState(storedPreferences)
  const rememberedFor = (game: GameKind) =>
    rememberedSetupFor({ game, preferences })
  const emptySettings = (): RoomSettings => ({
    ...DEFAULT_ROOM_SETTINGS,
    ...preferences?.room
  })
  const [composition, setComposition] = useState<Composition>(() => ({
    cards: [],
    colour: null,
    decksByCard: {},
    name: '',
    settings: emptySettings()
  }))
  const { cards, colour, name, settings } = composition

  const eveningOf = (of: Composition): SavedEvening => {
    const decks = of.settings.lineUp.map(
      (_, at) =>
        of.decksByCard[of.cards.find((card) => card.at === at)?.id ?? ''] ??
        null
    )

    return {
      ...savedEveningOf({
        decks: decks.some((deck) => deck !== null) ? decks : [],
        name: of.name.trim() === '' ? placeholder : of.name,
        settings: of.settings
      }),
      colour: of.colour
    }
  }
  const evening = (): SavedEvening => eveningOf(composition)
  const [savedAs, setSavedAs] = useState<string | null>(null)
  // The name the evening on the ticket is kept under, so a rename replaces it.
  const [keptAs, setKeptAs] = useState<string | null>(null)

  const compose = (next: Pick<Composition, 'cards' | 'settings'>) => {
    setComposition({
      ...composition,
      cards: next.cards,
      settings: withComposedOrder(next)
    })
  }

  const remember = (changed: RoomSettings) => {
    const filed = rememberSettings({
      preferences: storedPreferences(),
      settings: changed
    })

    writeStoredHostPreferences(filed)
    setPreferences(filed)
  }

  const indexOf = (id: string) => cards.findIndex((card) => card.id === id)

  const remove = (id: string) => {
    const card = cards[indexOf(id)]

    if (card === undefined) {
      return
    }

    const rest = cards.filter((other) => other.id !== id)

    if (rest.length === 0) {
      compose({ cards: [], settings: withNothingPlanned(settings) })

      return
    }

    compose({
      cards: rest.map((other) => ({
        ...other,
        at: other.at > card.at ? other.at - 1 : other.at
      })),
      settings: withoutEntry({
        at: card.at,
        locale,
        rememberedFor,
        settings
      })
    })
  }

  return {
    add: (game: GameKind) => {
      // A card opens on its game's own defaults, every subject ticked: the
      // setup a past table left the game on is not what a new one asked for.
      const added = withEntryAdded({ game, locale, remembered: null, settings })

      if (added.lineUp.length === settings.lineUp.length) {
        return
      }

      compose({
        cards: [...cards, { at: added.lineUp.length - 1, id: newCardId() }],
        settings: added
      })
    },
    cards,
    /** The settings the entry at `at` is set on, as the lobby's page of that entry reads them. */
    entrySettingsAt: (at: number): RoomSettings =>
      at === settings.lineUpAt
        ? settings
        : movedToEntry({
            at,
            locale,
            remembered: rememberedFor(settings.lineUp[at]?.kind ?? 'quiz'),
            settings
          }),
    evening,
    isSaved: savedAs !== null && savedAs === JSON.stringify(evening()),
    /** The name the evening on the ticket is kept under, `null` before it is. */
    keptAs,
    /**
     * Fills the ticket from `evening`, named `name`: a saved one starts as
     * saved, a ready-made one as a ticket of the host's own to keep.
     */
    load: ({
      evening: loaded,
      isSaved,
      name: loadedName
    }: {
      evening: SavedEvening
      isSaved: boolean
      name: string
    }) => {
      const played = withSavedEvening({
        evening: loaded,
        locale,
        rememberedFor,
        settings: withNothingPlanned(emptySettings())
      })
      // A ready-made evening names no order: deal it as the lobby would, or
      // the cards would lay its varieties side by side, one game after another.
      const order =
        played.runningOrder.length > 0
          ? played.runningOrder
          : dealtOrder({
              deals: [],
              drawnAt: played.lineUpAt,
              lineUp: played.lineUp,
              order: [],
              played: played.lineUp.map(() => 0),
              random: randomUnit,
              tours: played.lineUpTours,
              upcoming: 0
            })
      const next = {
        cards: cardsOfOrder({
          entries: played.lineUp.length,
          order
        }).map((at) => ({ at, id: newCardId() })),
        // Every card of a ticket holds its rows, whatever the evening drew.
        settings: { ...played, lineUpDeals: [] }
      }
      const loadedComposition: Composition = {
        cards: next.cards,
        colour: loaded.colour ?? null,
        decksByCard: Object.fromEntries(
          next.cards.flatMap((card) => {
            const deck = loaded.decks[card.at]

            return deck === null || deck === undefined ? [] : [[card.id, deck]]
          })
        ),
        name: loadedName,
        settings: withComposedOrder(next)
      }

      setComposition(loadedComposition)
      setSavedAs(isSaved ? JSON.stringify(eveningOf(loadedComposition)) : null)
      setKeptAs(isSaved ? eveningOf(loadedComposition).name : null)
    },
    markSaved: () => {
      setSavedAs(JSON.stringify(evening()))
      setKeptAs(evening().name)
    },
    move: ({ id, to }: { id: string; to: number }) => {
      const from = indexOf(id)
      const card = cards[from]

      if (card === undefined || to === from) {
        return
      }

      compose({
        cards: cards.toSpliced(from, 1).toSpliced(to, 0, card),
        settings
      })
    },
    name,
    preferences,
    remove,
    /** Takes out the last card of `game`'s shelf card, the one a press on it last added. */
    removeLastOf: (game: ShelvedGame) => {
      const last = cards.findLast((card) => {
        const entry = settings.lineUp[card.at]

        return entry !== undefined && cardOf(entry.kind) === game
      })

      if (last !== undefined) {
        remove(last.id)
      }
    },
    colour,
    recolour: (recoloured: LineUpColour | null) => {
      setComposition({ ...composition, colour: recoloured })
    },
    rename: (renamed: string) => {
      setComposition({ ...composition, name: renamed })
    },
    setEntry: ({ at, changed }: { at: number; changed: RoomSettings }) => {
      const entry = settings.lineUp[at]

      if (entry === undefined) {
        return
      }

      // The entry the room is on is set through `game` and `mode`, which the
      // server writes back into the line-up on every frame: here nothing
      // would, and the ticket kept the entry as it was loaded.
      if (at === settings.lineUpAt) {
        const written = {
          ...changed,
          lineUp: changed.lineUp.with(at, changed.game ?? entry)
        }

        compose({
          cards,
          settings:
            changed.mode === settings.mode
              ? written
              : withEntryMode({ at, mode: changed.mode, settings: written })
        })

        return
      }

      const withGame = {
        ...settings,
        lineUp: settings.lineUp.with(at, changed.game ?? entry)
      }
      const before: ModeSettings = movedToEntry({
        at,
        locale,
        remembered: rememberedFor(entry.kind),
        settings
      }).mode

      // Only a press on the mode pins it, as on the lobby's page of an entry.
      compose({
        cards,
        settings:
          changed.mode === before
            ? withGame
            : withEntryMode({ at, mode: changed.mode, settings: withGame })
      })
    },
    setSource: ({ at, source }: { at: number; source: TrackSource }) => {
      compose({ cards, settings: withEntrySource({ at, settings, source }) })
    },
    setTable: (changed: RoomSettings) => {
      remember(changed)
      // Teams answering aloud take out the games they cannot play, which
      // shifts every entry after them: the cards are laid again.
      // shortcut: cards laid again lose the content a loaded evening brought;
      // follow each deck by its game if an evening with one ever meets this.
      compose({
        cards:
          changed.lineUp.length === settings.lineUp.length
            ? cards
            : cardsOfOrder({
                entries: changed.lineUp.length,
                order: changed.runningOrder
              }).map((at) => ({ at, id: newCardId() })),
        settings: changed
      })
    },
    settings,
    duplicate: (id: string) => {
      const from = indexOf(id)
      const card = cards[from]

      if (card === undefined) {
        return
      }

      const copied = withEntryDuplicated({ at: card.at, settings, upcoming: 0 })

      if (copied.lineUp.length === settings.lineUp.length) {
        return
      }

      compose({
        cards: cards.toSpliced(from + 1, 0, {
          at: copied.lineUp.length - 1,
          id: newCardId()
        }),
        settings: copied
      })
    }
  }
}
