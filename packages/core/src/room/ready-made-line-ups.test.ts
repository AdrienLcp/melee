import { describe, expect, it } from 'vite-plus/test'

import { DEFAULT_TRACK_SETTINGS } from '@melee/protocol/board'
import { fiveCluesSubjects } from '@melee/protocol/five-clues'
import {
  gameSettingsSchema,
  shelvedGames,
  trialGames
} from '@melee/protocol/game'
import { LOCALES, type Locale } from '@melee/protocol/locale'
import {
  type AnswerMode,
  DEFAULT_MODE_SETTINGS,
  DEFAULT_ROOM_SETTINGS,
  LINE_UP_MAX_ENTRIES
} from '@melee/protocol/room'
import { catalogueOf } from '@melee/protocol/track'

import { questionLanguageFor } from '../quiz/question-language'
import {
  isJudgedByHost,
  isJudgedInEveryMode,
  modeOfferedBy
} from './game-modes'
import { homeCountryFor } from './home-country'
import {
  type HostPreferences,
  rememberedSetupFor,
  rememberSettings
} from './host-preferences'
import { lineUpHolds, withNothingPlanned } from './line-up'
import {
  gameOfEntry,
  gamesOfLineUp,
  isOnReadyMade,
  type ReadyMadeLineUp,
  readyMadeLineUpIds,
  readyMadeLineUpsFor,
  readyMadeOfSettings,
  rememberedOnReadyMade,
  savedEveningOfReadyMade,
  withReadyMadeFiled,
  withReadyMadeRoom
} from './ready-made-line-ups'
import {
  movedToEntry,
  openedSetup,
  ROUND_COUNT_STEPS,
  roomSettingsFor
} from './room-settings'
import { dealtOrder } from './running-order'
import { withSavedEvening } from './saved-evening'

const leftEveryGameOn = ({
  locale,
  mode
}: {
  locale: Locale
  mode: AnswerMode
}): HostPreferences => {
  const { room } = rememberSettings({
    preferences: null,
    settings: DEFAULT_ROOM_SETTINGS
  })
  const games: HostPreferences['games'] = {}

  for (const game of shelvedGames) {
    games[game] = {
      ...openedSetup({ game, locale }),
      mode: DEFAULT_MODE_SETTINGS[mode]
    }
  }

  return { games, room }
}

/**
 * Every entry of `lineUp` as the room plays it once the line-up has loaded,
 * the way the console does: the load's frame filed, then the line-up's own
 * modes filed over it, then each draw reading them back.
 */
const playedEntries = ({
  lineUp,
  locale,
  preferences
}: {
  lineUp: ReadyMadeLineUp
  locale: Locale
  preferences: HostPreferences
}) => {
  const loaded = withSavedEvening({
    evening: savedEveningOfReadyMade({ lineUp, name: lineUp.id }),
    locale,
    rememberedFor: (game) =>
      rememberedOnReadyMade({ game, lineUp, locale, preferences }),
    settings: DEFAULT_ROOM_SETTINGS
  })
  const filed = withReadyMadeFiled({
    lineUp,
    locale,
    preferences: rememberSettings({ preferences, settings: loaded })
  })

  return loaded.lineUp.map((entry, at) =>
    movedToEntry({
      at,
      locale,
      remembered: rememberedSetupFor({ game: entry.kind, preferences: filed }),
      settings: loaded
    })
  )
}

describe.each(LOCALES)('ready-made line-ups in %s', (locale) => {
  const lineUps = readyMadeLineUpsFor(locale)

  it('[ready-made] spells out every game of the first evening at its easiest, whatever the host left it at', () => {
    const firstGame = lineUps.find(({ id }) => id === 'firstGame')

    expect(firstGame?.lineUp.map(gameOfEntry)).toEqual([
      'blindtest',
      'quiz',
      'higherlower',
      'reflex',
      'atlas'
    ])
    expect(
      firstGame?.lineUp.flatMap((entry) =>
        typeof entry !== 'string' && 'difficulty' in entry
          ? [entry.difficulty]
          : []
      )
    ).toEqual(['easy', 'easy', 'easy', 'easy'])
  })

  it('[ready-made] ships one of each id, in the order they are listed', () => {
    expect(lineUps.map(({ id }) => id)).toEqual(
      readyMadeLineUpIds.filter((id) => id !== 'trial' || trialGames.length > 0)
    )
  })

  it.each(lineUps)(
    '[ready-made] $id spells every variant in a shape the wire accepts',
    ({ lineUp }) => {
      for (const entry of lineUp) {
        if (typeof entry !== 'string') {
          expect(gameSettingsSchema.safeParse(entry).success).toBe(true)
        }
      }
    }
  )

  it.each(lineUps)(
    '[ready-made] $id opens on games a room may be opened for, at a round count the strip offers or none',
    (lineUp) => {
      expect(gamesOfLineUp(lineUp).length).toBeGreaterThan(0)
      expect([...ROUND_COUNT_STEPS, null]).toContain(lineUp.roundCount)
    }
  )

  it.each(lineUps)(
    '[ready-made] $id loads every entry and its length into a room',
    (lineUp) => {
      const settings = withSavedEvening({
        evening: savedEveningOfReadyMade({ lineUp, name: lineUp.id }),
        locale,
        rememberedFor: () => null,
        settings: DEFAULT_ROOM_SETTINGS
      })

      expect(settings.lineUp).toHaveLength(lineUp.lineUp.length)
      expect(settings.roundCount).toBe(lineUp.roundCount)
      expect(settings.game).not.toBeNull()
    }
  )

  it.each(lineUps)(
    '[ready-made] $id answers every game the way it opens or it plays it, whatever this host left it on',
    (lineUp) => {
      const played = playedEntries({
        lineUp,
        locale,
        preferences: leftEveryGameOn({ locale, mode: 'typed' })
      })

      for (const { game, mode } of played) {
        if (game === null) {
          throw new Error('every entry is a game')
        }

        expect(mode).toEqual(
          modeOfferedBy({
            game,
            preferred:
              lineUp.modes?.[game.kind] ??
              openedSetup({ game: game.kind, locale }).mode
          })
        )
      }
    }
  )

  it('[ready-made] files only the mode, keeping what this host left each game at', () => {
    const preferences = leftEveryGameOn({ locale, mode: 'typed' })
    const quick = lineUps.find(({ id }) => id === 'quick')

    if (quick === undefined) {
      throw new Error('the quick line-up ships')
    }

    const filed = withReadyMadeFiled({ lineUp: quick, locale, preferences })

    expect(filed.games.innerclock).toEqual({
      ...preferences.games.innerclock,
      mode: DEFAULT_MODE_SETTINGS.buzzer
    })
    expect(filed.games.blindtest).toEqual(preferences.games.blindtest)
    expect(filed.room).toEqual(preferences.room)
  })
})

describe.each(LOCALES)('the grand mix in %s', (locale) => {
  const grandMix = readyMadeLineUpsFor(locale).find(
    ({ id }) => id === 'grandMix'
  )

  if (grandMix === undefined) {
    throw new Error('the grand mix ships')
  }

  it('[ready-made] plays every quiz round on the staked mode, whatever mode the quiz was left on', () => {
    const played = playedEntries({
      lineUp: grandMix,
      locale,
      preferences: leftEveryGameOn({ locale, mode: 'typed' })
    })
    const quizModes = played
      .filter(({ game }) => game?.kind === 'quiz')
      .map(({ mode }) => mode)

    expect(quizModes.length).toBeGreaterThan(0)
    expect(new Set(quizModes)).toEqual(new Set([DEFAULT_MODE_SETTINGS.staked]))
  })

  it('[ready-made] plays no entry a host has to judge, even with every game left on the buzzer', () => {
    const played = playedEntries({
      lineUp: grandMix,
      locale,
      preferences: leftEveryGameOn({ locale, mode: 'buzzer' })
    })

    expect(played).toHaveLength(grandMix.lineUp.length)

    for (const { game, mode } of played) {
      expect(
        isJudgedByHost({ game: game?.kind ?? null, mode: mode.kind })
      ).toBe(false)
    }
  })

  it('[ready-made] answers every blind test on its own staked mode, even left on typing', () => {
    const played = playedEntries({
      lineUp: grandMix,
      locale,
      preferences: leftEveryGameOn({ locale, mode: 'typed' })
    }).filter(({ game }) => game?.kind === 'blindtest')

    expect(played.length).toBeGreaterThan(0)
    expect(new Set(played.map(({ mode }) => mode.kind))).toEqual(
      new Set(['staked'])
    )
  })

  it('[ready-made] ends the evening at the end of a hundred cases, its order left to the dealer', () => {
    const settings = withReadyMadeRoom({
      lineUp: grandMix,
      settings: DEFAULT_ROOM_SETTINGS
    })

    expect(grandMix.roundCount).toBeNull()
    expect(settings.board).toEqual({
      catchUp: false,
      kind: 'track',
      length: 100,
      strategy: 'onePointOneCase'
    })
    expect(grandMix.runningOrder).toEqual([])
    expect(grandMix.lineUp.length).toBeLessThanOrEqual(LINE_UP_MAX_ENTRIES)
  })

  it('[ready-made] plays every game no host judges, never twice on one setting', () => {
    const judgeFree = shelvedGames.filter((game) => !isJudgedInEveryMode(game))
    const settings = grandMix.lineUp.map((entry) => JSON.stringify(entry))

    expect(new Set(grandMix.lineUp.map(gameOfEntry))).toEqual(
      new Set(judgeFree)
    )
    expect(new Set(settings).size).toBe(settings.length)
  })

  it('[ready-made] plays every decade, subject and map on an entry of its own, and only the charts a table names', () => {
    const countOf = (game: string) =>
      grandMix.lineUp.filter((entry) => gameOfEntry(entry) === game).length

    expect(countOf('blindtest')).toBe(locale === 'pt' ? 9 : 10)
    expect(
      grandMix.lineUp.filter(
        (entry) =>
          typeof entry !== 'string' &&
          entry.kind === 'blindtest' &&
          entry.clipWindowMs !== null
      )
    ).toEqual([
      expect.objectContaining({
        clipWindowMs: 1_000,
        source: expect.objectContaining({ hasCharts: false, hasClassics: true })
      })
    ])
    expect(countOf('quiz')).toBe(15)
    expect(countOf('atlas')).toBe(6)
    expect(countOf('fiveclues')).toBe(fiveCluesSubjects.length)
  })
})

it.each(['quiz', 'mysteryword', 'longestword', 'thinkalike'] as const)(
  '[ready-made] deals %s in the language the table speaks',
  (game) => {
    const languagesOf = (locale: Locale) =>
      readyMadeLineUpsFor(locale)
        .flatMap(({ lineUp }) => lineUp)
        .flatMap((entry) =>
          typeof entry !== 'string' && entry.kind === game
            ? [entry.language]
            : []
        )

    for (const locale of LOCALES) {
      expect(new Set(languagesOf(locale))).toEqual(
        new Set([questionLanguageFor(locale)])
      )
    }
  }
)

it('[ready-made] deals French song from its decades, never from a chart another country may answer', () => {
  const chanson = LOCALES.flatMap((locale) => readyMadeLineUpsFor(locale))
    .flatMap(({ lineUp }) => lineUp)
    .flatMap((entry) =>
      typeof entry !== 'string' &&
      entry.kind === 'blindtest' &&
      entry.source.kind === 'catalogue' &&
      entry.source.genres.includes(52)
        ? [entry.source]
        : []
    )

  expect(chanson.length).toBeGreaterThan(0)
  expect(
    chanson.every(({ decades, hasCharts }) => decades !== null && !hasCharts)
  ).toBe(true)
})

describe.each(LOCALES)('the best-of in %s', (locale) => {
  const lineUps = readyMadeLineUpsFor(locale)
  const bestOf = lineUps.find(({ id }) => id === 'bestOf')
  const grandMix = lineUps.find(({ id }) => id === 'grandMix')

  if (bestOf === undefined || grandMix === undefined) {
    throw new Error('the best-of and the grand mix ship')
  }

  it('[ready-made] plays the grand mix but the games that need showing', () => {
    const left = new Set([
      'innerclock',
      'pairsbrawl',
      'petitbac',
      'puzzles',
      'rush'
    ])

    expect(new Set(bestOf.lineUp.map(gameOfEntry))).toEqual(
      new Set(
        grandMix.lineUp.map(gameOfEntry).filter((game) => !left.has(game))
      )
    )
    expect(bestOf.lineUp.some((entry) => left.has(gameOfEntry(entry)))).toBe(
      false
    )
  })

  it('[ready-made] deals every game at its easiest, short of what a new table would not get', () => {
    const entries = bestOf.lineUp.filter((entry) => typeof entry !== 'string')

    expect(
      entries.filter(
        (entry) => 'difficulty' in entry && entry.difficulty !== 'easy'
      )
    ).toEqual([])
    expect(
      entries.flatMap((entry) =>
        entry.kind === 'quiz' ? entry.categories : []
      )
    ).not.toContain('videogames')
    expect(
      entries.flatMap((entry) => (entry.kind === 'atlas' ? entry.places : []))
    ).not.toContain('worldCapitals')
    expect(
      entries.flatMap((entry) =>
        entry.kind === 'blacksquare' ? [entry.answerCount] : []
      )
    ).toEqual([3, 6])
    expect(
      entries.flatMap((entry) =>
        entry.kind === 'swatch' ? [entry.showMs] : []
      )
    ).toEqual([5_000, 8_000])
  })

  it('[ready-made] spaces its games as the grand mix does, and ends when the first pawn reaches the end of forty cases', () => {
    const settings = withReadyMadeRoom({
      lineUp: bestOf,
      settings: withSavedEvening({
        evening: savedEveningOfReadyMade({ lineUp: bestOf, name: 'bestOf' }),
        locale,
        rememberedFor: () => null,
        settings: DEFAULT_ROOM_SETTINGS
      })
    })

    const order = dealtOrder({
      deals: settings.lineUpDeals,
      drawnAt: null,
      lineUp: settings.lineUp,
      order: [],
      played: settings.lineUp.map(() => 0),
      random: Math.random,
      tours: [],
      upcoming: 0
    }).filter((row) => row !== null)
    const games = order.map((at) => settings.lineUp[at]?.kind)

    expect(order.toSorted((a, b) => a - b)).toEqual(
      settings.lineUp.map((_entry, at) => at)
    )
    expect(games.some((game, at) => game === games[at + 1])).toBe(false)
    expect(settings.roundCount).toBeNull()
    expect(settings.board).toEqual({
      catchUp: false,
      kind: 'track',
      length: 40,
      strategy: 'onePointOneCase'
    })
    expect(lineUpHolds(settings)).toBe(true)
  })
})

describe('a Portuguese table', () => {
  const lineUps = readyMadeLineUpsFor('pt')
  const entriesOf = (game: string) =>
    lineUps
      .flatMap(({ lineUp }) => lineUp)
      .flatMap((entry) =>
        typeof entry !== 'string' && entry.kind === game ? [entry] : []
      )

  it('[ready-made] places the cities of Portugal, never those of France', () => {
    const places = entriesOf('atlas').flatMap((entry) =>
      entry.kind === 'atlas' ? entry.places : []
    )

    expect(places).toContain('portugueseCities')
    expect(places).not.toContain('frenchCities')
  })

  it('[ready-made] deals every blind test from Portugal but the borderless one’s, and the music special its own decades', () => {
    const blindTests = lineUps
      .filter(({ id }) => id !== 'international')
      .flatMap(({ lineUp }) => lineUp)
      .flatMap((entry) =>
        typeof entry !== 'string' && entry.kind === 'blindtest' ? [entry] : []
      )
    const music = lineUps.find(({ id }) => id === 'music')

    expect(
      blindTests.every(
        (entry) => entry.kind === 'blindtest' && entry.homeCountry === 'PRT'
      )
    ).toBe(true)
    expect(music?.lineUp).toEqual([
      expect.objectContaining({ source: catalogueOf({ decades: ['1980s'] }) }),
      expect.objectContaining({ source: catalogueOf({ decades: ['1990s'] }) }),
      expect.objectContaining({ source: catalogueOf({ hasFilmScores: true }) })
    ])
  })
})

it.each(LOCALES)(
  '[ready-made] deals the grand mix’s black squares the themes of the table’s own country in %s',
  (locale) => {
    const grandMix = readyMadeLineUpsFor(locale).find(
      ({ id }) => id === 'grandMix'
    )
    const homeCountries = (grandMix?.lineUp ?? []).flatMap((entry) =>
      typeof entry !== 'string' && entry.kind === 'blacksquare'
        ? [entry.homeCountry]
        : []
    )

    expect(new Set(homeCountries)).toEqual(new Set([homeCountryFor(locale)]))
  }
)

it.each(LOCALES)(
  '[ready-made] climbs every five clues but the borderless evening’s to the table’s own country in %s',
  (locale) => {
    const homeCountries = readyMadeLineUpsFor(locale)
      .filter(({ id }) => id !== 'international')
      .flatMap(({ lineUp }) => lineUp)
      .flatMap((entry) =>
        typeof entry !== 'string' && entry.kind === 'fiveclues'
          ? [entry.homeCountry]
          : []
      )

    expect(homeCountries.length).toBeGreaterThan(fiveCluesSubjects.length)
    expect(new Set(homeCountries)).toEqual(new Set([homeCountryFor(locale)]))
  }
)

describe.each(LOCALES)('the borderless evening in %s', (locale) => {
  const international = readyMadeLineUpsFor(locale).find(
    ({ id }) => id === 'international'
  )

  if (international === undefined) {
    throw new Error('the borderless evening ships')
  }

  const spelled = international.lineUp.flatMap((entry) =>
    typeof entry === 'string' ? [] : [entry]
  )

  it('[ready-made] plays every game no host judges but the word games, never twice on one setting', () => {
    const settings = international.lineUp.map((entry) => JSON.stringify(entry))

    expect(new Set(international.lineUp.map(gameOfEntry))).toEqual(
      new Set(
        shelvedGames.filter(
          (game) =>
            !isJudgedInEveryMode(game) &&
            !['longestword', 'mysteryword', 'petitbac', 'thinkalike'].includes(
              game
            )
        )
      )
    )
    expect(new Set(settings).size).toBe(settings.length)
    expect(international.lineUp.length).toBeLessThanOrEqual(LINE_UP_MAX_ENTRIES)
  })

  it('[ready-made] ends the evening at the end of a hundred cases, as the grand mix does', () => {
    const settings = withReadyMadeRoom({
      lineUp: international,
      settings: DEFAULT_ROOM_SETTINGS
    })

    expect(international.roundCount).toBeNull()
    expect(settings.board).toEqual({
      catchUp: false,
      kind: 'track',
      length: 100,
      strategy: 'onePointOneCase'
    })
  })

  it('[ready-made] deals no table’s own content, whatever the host’s language', () => {
    const homeCountries = spelled.flatMap((entry) =>
      'homeCountry' in entry ? [entry.homeCountry] : []
    )
    const games = new Set(
      spelled.flatMap((entry) => ('homeCountry' in entry ? [entry.kind] : []))
    )

    expect(games).toEqual(
      new Set([
        'blacksquare',
        'blindtest',
        'estimate',
        'fiveclues',
        'higherlower',
        'quiz',
        'timeline'
      ])
    )
    expect(new Set(homeCountries)).toEqual(new Set([null]))
  })

  it('[ready-made] places countries and world capitals alone, and hears no chart', () => {
    const places = spelled.flatMap((entry) =>
      entry.kind === 'atlas' ? entry.places : []
    )
    const charts = spelled.flatMap((entry) =>
      entry.kind === 'blindtest' && entry.source.kind === 'catalogue'
        ? [entry.source.hasCharts]
        : []
    )

    expect(new Set(places)).toEqual(new Set(['countries', 'worldCapitals']))
    expect(charts).not.toContain(true)
  })

  it('[ready-made] asks only the quiz subjects each screen names in its own language', () => {
    const categories = spelled.flatMap((entry) =>
      entry.kind === 'quiz' ? entry.categories : []
    )

    expect(categories).toEqual(['flags', 'capitals', 'silhouettes', 'logic'])
  })
})

describe.each(LOCALES)('the family evening in %s', (locale) => {
  const family = readyMadeLineUpsFor(locale).find(({ id }) => id === 'family')

  if (family === undefined) {
    throw new Error('The family evening is missing')
  }

  const played = playedEntries({
    lineUp: family,
    locale,
    preferences: leftEveryGameOn({ locale, mode: 'buzzer' })
  })

  it('[ready-made] lifts the last pawn on the family evening alone', () => {
    const onTrack = (catchUp: boolean) => ({
      ...DEFAULT_ROOM_SETTINGS,
      board: { ...DEFAULT_TRACK_SETTINGS, catchUp }
    })

    for (const lineUp of readyMadeLineUpsFor(locale)) {
      for (const catchUp of [false, true]) {
        const { board } = withReadyMadeRoom({
          lineUp,
          settings: onTrack(catchUp)
        })

        expect(
          board.kind === 'track' && board.catchUp,
          `${lineUp.id} over ${catchUp}`
        ).toBe(lineUp.id === 'family')
      }
    }
  })

  it('[ready-made] runs on the table’s ready over a console that kept the presses', () => {
    const settings = withReadyMadeRoom({
      lineUp: family,
      settings: { ...DEFAULT_ROOM_SETTINGS, hostOpensNextRound: true }
    })

    expect(settings.hostOpensNextRound).toBe(false)
  })

  it('[ready-made] pays the answer alone, in a room that deals nothing for adults', () => {
    const settings = withReadyMadeRoom({
      lineUp: family,
      settings: {
        ...DEFAULT_ROOM_SETTINGS,
        isFamilyFriendly: false,
        paysForSpeed: true
      }
    })

    expect(settings.paysForSpeed).toBe(false)
    expect(settings.isFamilyFriendly).toBe(true)
  })

  it('[ready-made] plays nothing a host judges, even with every game left on the buzzer', () => {
    expect(played).toHaveLength(family.lineUp.length)

    for (const { game, mode } of played) {
      expect(
        isJudgedByHost({ game: game?.kind ?? null, mode: mode.kind })
      ).toBe(false)
    }
  })

  it('[ready-made] deals every game that knows a level at its easiest', () => {
    for (const { game } of played) {
      if (game !== null && 'difficulty' in game) {
        expect(game.difficulty).toBe('easy')
      }
    }
  })

  it('[ready-made] leaves out the word races, the arithmetic and the city maps', () => {
    const games = new Set(played.map(({ game }) => game?.kind))

    for (const game of [
      'mysteryword',
      'longestword',
      'makenumber',
      'matchsticks'
    ] as const) {
      expect(games.has(game)).toBe(false)
    }

    for (const { game } of played) {
      if (game?.kind === 'atlas') {
        expect(game.places).toEqual(['countries'])
      }
    }
  })

  it('[ready-made] asks the quiz written for a child, and hears the children’s songs', () => {
    const quizzes = played.flatMap(({ game }) =>
      game?.kind === 'quiz' ? game.categories : []
    )

    expect(quizzes).toContain('kids')
    expect(played).toContainEqual(
      expect.objectContaining({
        game: expect.objectContaining({
          kind: 'blindtest',
          source: catalogueOf({ hasChildrenSongs: true })
        })
      })
    )
  })

  it('[ready-made] keeps the child’s quiz out of every other evening', () => {
    for (const lineUp of readyMadeLineUpsFor(locale)) {
      if (lineUp.id !== 'family') {
        expect(
          lineUp.lineUp.some(
            (entry) =>
              typeof entry !== 'string' &&
              entry.kind === 'quiz' &&
              entry.categories.includes('kids')
          )
        ).toBe(false)
      }
    }
  })
})

describe('a ready-made line-up once loaded', () => {
  const music = readyMadeLineUpsFor('fr').find(({ id }) => id === 'music')
  const quick = readyMadeLineUpsFor('fr').find(({ id }) => id === 'quick')
  const loaded = (lineUp: ReadyMadeLineUp) =>
    withSavedEvening({
      evening: savedEveningOfReadyMade({ lineUp, name: lineUp.id }),
      locale: 'fr',
      rememberedFor: () => null,
      settings: DEFAULT_ROOM_SETTINGS
    })

  if (music === undefined || quick === undefined) {
    throw new Error('the music and quick line-ups ship')
  }

  it('[ready-made] is still the one loaded while its games stand, however each is set', () => {
    const settings = loaded(music)
    const retuned = {
      ...settings,
      lineUp: settings.lineUp.map((entry) =>
        entry.kind === 'blindtest'
          ? { ...entry, source: catalogueOf({ hasFilmScores: true }) }
          : entry
      )
    }

    expect(isOnReadyMade({ lineUp: music, settings })).toBe(true)
    expect(isOnReadyMade({ lineUp: music, settings: retuned })).toBe(true)
  })

  it('[ready-made] is another line-up once a game is added or taken out, or on another', () => {
    const settings = loaded(music)

    expect(
      isOnReadyMade({
        lineUp: music,
        settings: { ...settings, lineUp: settings.lineUp.slice(1) }
      })
    ).toBe(false)
    expect(isOnReadyMade({ lineUp: quick, settings })).toBe(false)
  })

  it('[ready-made] is told apart from its settings alone, in every language, and a lone game is none', () => {
    for (const locale of LOCALES) {
      for (const lineUp of readyMadeLineUpsFor(locale)) {
        const settings = withSavedEvening({
          evening: savedEveningOfReadyMade({ lineUp, name: lineUp.id }),
          locale,
          rememberedFor: () => null,
          settings: DEFAULT_ROOM_SETTINGS
        })

        expect(readyMadeOfSettings(settings)).toBe(lineUp.id)
      }
    }

    expect(
      readyMadeOfSettings(roomSettingsFor({ games: ['quiz'], locale: 'fr' }))
    ).toBeNull()
  })

  it('[ready-made] goes back to nothing planned, in a frame the server accepts', () => {
    const cleared = withNothingPlanned(loaded(music))

    expect(cleared.game).toBeNull()
    expect(cleared.lineUp).toEqual([])
    expect(cleared.mode).toEqual(DEFAULT_ROOM_SETTINGS.mode)
    expect(lineUpHolds(cleared)).toBe(true)
  })
})

describe.each(LOCALES)('the calm evening in %s', (locale) => {
  const lineUps = readyMadeLineUpsFor(locale)
  const calm = lineUps.find(({ id }) => id === 'calm')

  if (calm === undefined) {
    throw new Error('The calm evening is missing')
  }

  const loaded = withReadyMadeRoom({
    lineUp: calm,
    settings: DEFAULT_ROOM_SETTINGS
  })

  it('[ready-made] asks every seat to choose, and never to write, drag or race', () => {
    const modes = playedEntries({
      lineUp: calm,
      locale,
      preferences: leftEveryGameOn({ locale, mode: 'typed' })
    }).map(({ mode }) => mode.kind)

    expect(new Set(modes)).toEqual(new Set(['choice', 'pairs', 'vote']))
  })

  it('[ready-made] counts ten seconds in and pays nothing for speed', () => {
    expect(loaded.countdownMs).toBe(10_000)
    expect(loaded.paysForSpeed).toBe(false)
  })

  it('[ready-made] leaves neither its count nor its unpaid speed on the next evening', () => {
    for (const lineUp of lineUps) {
      if (lineUp.id !== 'calm' && lineUp.id !== 'family') {
        const next = withReadyMadeRoom({ lineUp, settings: loaded })

        expect(next.countdownMs).toBe(DEFAULT_ROOM_SETTINGS.countdownMs)
        expect(next.paysForSpeed).toBe(true)
      }
    }
  })

  it('[ready-made] keeps a count the host chose', () => {
    for (const lineUp of lineUps) {
      if (lineUp.id !== 'calm') {
        expect(
          withReadyMadeRoom({
            lineUp,
            settings: { ...DEFAULT_ROOM_SETTINGS, countdownMs: 5_000 }
          }).countdownMs
        ).toBe(5_000)
      }
    }
  })
})
