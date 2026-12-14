import { describe, expect, it } from 'vite-plus/test'

import { DEFAULT_TRACK_SETTINGS } from '@melee/protocol/board'
import {
  DEFAULT_BLINDTEST_SETTINGS,
  DEFAULT_GAME_SETTINGS,
  DEFAULT_TIMELINE_SETTINGS,
  type GameKind
} from '@melee/protocol/game'
import { catalogueOf } from '@melee/protocol/track'

import { lineUpHolds } from './line-up'
import { type GameSetup, openedSetup, roomSettingsFor } from './room-settings'
import {
  SAVED_EVENINGS_MAX,
  type SavedEvening,
  savedEveningOf,
  withEveningSaved,
  withEveningsImported,
  withoutEvening,
  withSavedEvening
} from './saved-evening'

const neverPlayed = (_game: GameKind): GameSetup | null => null

const onNothing = roomSettingsFor({ games: [], locale: 'fr' })

const FILM_SCORES = {
  ...DEFAULT_BLINDTEST_SETTINGS,
  source: catalogueOf({ hasFilmScores: true })
} as const

const gameNight: SavedEvening = {
  decks: [],
  flow: null,
  lineUp: [
    DEFAULT_GAME_SETTINGS.quiz,
    FILM_SCORES,
    DEFAULT_GAME_SETTINGS.timeline
  ],
  lineUpDeals: ['chance', 'both', 'both'],
  name: 'Game night',
  roundCount: 20,
  runningOrder: [1, 0, 2, 0]
}

const load = (evening: SavedEvening) =>
  withSavedEvening({
    evening,
    locale: 'fr',
    rememberedFor: neverPlayed,
    settings: onNothing
  })

describe('withSavedEvening', () => {
  it('[saved-evening] runs the evening on its own entries, count and order', () => {
    const loaded = load(gameNight)

    expect(loaded.lineUp).toEqual(gameNight.lineUp)
    expect(loaded.roundCount).toBe(20)
    expect(loaded.runningOrder).toEqual([1, 0, 2, 0])
    expect(loaded.lineUpAt).toBe(1)
    expect(loaded.game).toEqual(FILM_SCORES)
    expect(lineUpHolds(loaded)).toBe(true)
  })

  it('[saved-evening] titles the partie with the name it was kept under', () => {
    expect(load(gameNight).lineUpName).toBe('Game night')
  })

  it('[saved-evening] races a counted evening to the finish on a room that races to it', () => {
    const loaded = withSavedEvening({
      evening: gameNight,
      locale: 'fr',
      rememberedFor: neverPlayed,
      settings: {
        ...onNothing,
        board: DEFAULT_TRACK_SETTINGS,
        endsAtFinish: true
      }
    })

    expect(loaded.roundCount).toBeNull()
  })

  it('[saved-evening] opens an entry whose settings were lost on what its game was last left at', () => {
    const remembered = {
      ...openedSetup({ game: 'timeline', locale: 'fr' }),
      game: {
        ...DEFAULT_TIMELINE_SETTINGS,
        homeCountry: 'FRA',
        roundDurationMs: 60_000
      }
    } satisfies GameSetup
    const loaded = withSavedEvening({
      evening: { ...gameNight, lineUp: ['quiz', FILM_SCORES, 'timeline'] },
      locale: 'fr',
      rememberedFor: (game) => (game === 'timeline' ? remembered : null),
      settings: onNothing
    })

    expect(loaded.lineUp[0]).toEqual(
      openedSetup({ game: 'quiz', locale: 'fr' }).game
    )
    expect(loaded.lineUp[2]).toEqual(remembered.game)
  })

  it('[saved-evening] has the room deal again when the order no longer points into the line-up', () => {
    const loaded = load({ ...gameNight, runningOrder: [0, 5] })

    expect(loaded.runningOrder).toEqual([])
    expect(loaded.lineUpAt).toBe(0)
    expect(lineUpHolds(loaded)).toBe(true)
  })

  it('[chance-pool] runs the evening on what each entry was dealt to', () => {
    expect(load(gameNight).lineUpDeals).toEqual(['chance', 'both', 'both'])
  })

  it('[chance-pool] deals every entry its default when the deals no longer hold', () => {
    const loaded = load({
      ...gameNight,
      lineUpDeals: ['row', 'row', 'row', 'row']
    })

    expect(loaded.lineUpDeals).toEqual([])
    expect(lineUpHolds(loaded)).toBe(true)
  })

  it('[saved-evening] runs the evening the way it was kept', () => {
    const loaded = load({
      ...gameNight,
      flow: {
        autoAdvanceMs: 12_000,
        countdownMs: 0,
        hostOpensNextRound: true
      }
    })

    expect(loaded.hostOpensNextRound).toBe(true)
    expect(loaded.autoAdvanceMs).toBe(12_000)
    expect(loaded.countdownMs).toBe(0)
  })

  it('[saved-evening] runs an evening kept with no flow the way the room was left', () => {
    const left = {
      ...onNothing,
      countdownMs: 7_000,
      hostOpensNextRound: true
    }
    const loaded = withSavedEvening({
      evening: gameNight,
      locale: 'fr',
      rememberedFor: neverPlayed,
      settings: left
    })

    expect(loaded.hostOpensNextRound).toBe(true)
    expect(loaded.countdownMs).toBe(7_000)
  })

  it('[saved-evening] leaves the room as it was for an evening with nothing in it', () => {
    expect(load({ ...gameNight, lineUp: [] })).toBe(onNothing)
  })
})

describe('savedEveningOf', () => {
  it('[saved-evening] keeps how the room runs with the evening', () => {
    const kept = savedEveningOf({
      decks: [],
      name: 'Christmas',
      settings: {
        ...load(gameNight),
        autoAdvanceMs: null,
        countdownMs: 5_000,
        hostOpensNextRound: true
      }
    })

    expect(kept.flow).toEqual({
      autoAdvanceMs: null,
      countdownMs: 5_000,
      hostOpensNextRound: true
    })
  })
})

describe('withEveningSaved', () => {
  const evening = savedEveningOf({
    decks: [],
    name: '  Game night ',
    settings: load(gameNight)
  })

  it('[saved-evening] keeps a new evening first and replaces one of the same name', () => {
    const other = { ...evening, name: 'Christmas' }
    const saved = withEveningSaved({ evening: other, evenings: [evening] })

    expect(saved.map(({ name }) => name)).toEqual(['Christmas', 'Game night'])

    const updated = withEveningSaved({
      evening: { ...evening, name: 'game NIGHT', roundCount: 5 },
      evenings: saved
    })

    expect(updated.map(({ roundCount }) => roundCount)).toEqual([20, 5])
  })

  it('[saved-evening] keeps the colour of an evening kept again without one, and changes it when told', () => {
    const coloured = withEveningSaved({
      evening: { ...evening, colour: 'mint' },
      evenings: []
    })
    const keptAgain = withEveningSaved({ evening, evenings: coloured })
    const uncoloured = withEveningSaved({
      evening: { ...evening, colour: null },
      evenings: keptAgain
    })

    expect(keptAgain[0]?.colour).toBe('mint')
    expect(uncoloured[0]?.colour).toBeNull()
  })

  it('[saved-evening] renames an evening in its place, and merges it into one of its new name', () => {
    const evenings = [
      { ...evening, name: 'Christmas' },
      evening,
      { ...evening, name: 'Easter' }
    ]
    const renamed = withEveningSaved({
      evening: { ...evening, name: 'Birthday' },
      evenings,
      replacing: 'game night'
    })
    const merged = withEveningSaved({
      evening: { ...evening, name: 'easter' },
      evenings,
      replacing: 'Game night'
    })

    expect(renamed.map(({ name }) => name)).toEqual([
      'Christmas',
      'Birthday',
      'Easter'
    ])
    expect(merged.map(({ name }) => name)).toEqual(['Christmas', 'easter'])
  })

  it('[saved-evening] lets the oldest go past the most a host keeps', () => {
    const many = Array.from({ length: SAVED_EVENINGS_MAX }, (_, index) => ({
      ...evening,
      name: `Evening ${index}`
    }))
    const saved = withEveningSaved({ evening, evenings: many })

    expect(saved).toHaveLength(SAVED_EVENINGS_MAX)
    expect(saved[0]).toBe(evening)
    expect(saved.at(-1)?.name).toBe(`Evening ${SAVED_EVENINGS_MAX - 2}`)
  })

  it('[saved-evening] forgets an evening by its name', () => {
    expect(withoutEvening({ evenings: [evening], name: 'game night' })).toEqual(
      []
    )
  })
})

describe('withEveningsImported', () => {
  const named = (name: string): SavedEvening => ({ ...gameNight, name })

  it('[saved-evening] adds an imported evening after the kept ones and replaces one of the same name in place', () => {
    const imported = withEveningsImported({
      evenings: [named('Christmas'), named('Game night')],
      imported: [{ ...named('game NIGHT'), roundCount: 5 }, named('Birthday')]
    })

    expect(imported.map(({ name }) => name)).toEqual([
      'Christmas',
      'game NIGHT',
      'Birthday'
    ])
    expect(imported[1]?.roundCount).toBe(5)
  })

  it('[saved-evening] never pushes out a kept evening to make room for an imported one', () => {
    const kept = Array.from({ length: SAVED_EVENINGS_MAX }, (_, index) =>
      named(`Evening ${index}`)
    )
    const imported = withEveningsImported({
      evenings: kept,
      imported: [named('Birthday'), { ...named('evening 3'), roundCount: 5 }]
    })

    expect(imported).toHaveLength(SAVED_EVENINGS_MAX)
    expect(imported.map(({ name }) => name)).not.toContain('Birthday')
    expect(imported[3]?.roundCount).toBe(5)
  })
})
