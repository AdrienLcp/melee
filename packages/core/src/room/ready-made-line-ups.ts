import type { AtlasCityPlaces } from '@melee/protocol/atlas'
import { DEFAULT_TRACK_SETTINGS, MAX_BOARD_LENGTH } from '@melee/protocol/board'
import type { CountryCode } from '@melee/protocol/country-code'
import type { Difficulty } from '@melee/protocol/difficulty'
import { fiveCluesSubjects } from '@melee/protocol/five-clues'
import {
  type AtlasSettings,
  type BlindtestSettings,
  DEFAULT_ATLAS_SETTINGS,
  DEFAULT_BLACK_SQUARE_SETTINGS,
  DEFAULT_BLINDTEST_SETTINGS,
  DEFAULT_ESTIMATE_SETTINGS,
  DEFAULT_FIVE_CLUES_SETTINGS,
  DEFAULT_HIGHER_LOWER_SETTINGS,
  DEFAULT_LONGEST_WORD_SETTINGS,
  DEFAULT_MATCHSTICKS_SETTINGS,
  DEFAULT_MOST_LIKELY_SETTINGS,
  DEFAULT_MYSTERY_WORD_SETTINGS,
  DEFAULT_PETIT_BAC_SETTINGS,
  DEFAULT_PUZZLES_SETTINGS,
  DEFAULT_QUIZ_SETTINGS,
  DEFAULT_SWATCH_SETTINGS,
  DEFAULT_THINK_ALIKE_SETTINGS,
  DEFAULT_TIMELINE_SETTINGS,
  type GameKind,
  type OpenableGame,
  type ShelvedGame,
  shelvedGames,
  trialGames
} from '@melee/protocol/game'
import { LOCALES, type Locale } from '@melee/protocol/locale'
import { puzzleKinds } from '@melee/protocol/puzzles'
import {
  everyLanguageCategories,
  type QuestionCategory,
  questionCategories
} from '@melee/protocol/question'
import {
  DEFAULT_MODE_SETTINGS,
  DEFAULT_ROOM_SETTINGS,
  type ModeSettings,
  type RoomSettings
} from '@melee/protocol/room'
import { SWATCH_SHOW_MS } from '@melee/protocol/swatch'
import { catalogueOf, type GenreId, trackDecades } from '@melee/protocol/track'

import { questionLanguageFor } from '../quiz/question-language'
import { isJudgedInEveryMode } from './game-modes'
import { homeCountryFor } from './home-country'
import { type HostPreferences, rememberedSetupFor } from './host-preferences'
import { type GameSetup, openedSetup } from './room-settings'
import type { SavedEntry, SavedEvening } from './saved-evening'
import { hasGamesOnTrial, isOpenableGame } from './trial-games'

export const readyMadeLineUpIds = [
  'bestOf',
  'grandMix',
  'international',
  'firstGame',
  'family',
  'calm',
  'music',
  'generalKnowledge',
  'quick',
  'trial'
] as const

export type ReadyMadeLineUpId = (typeof readyMadeLineUpIds)[number]

/** The room settings a ready-made line-up may answer beside its entries. */
export type ReadyMadeRoom = Partial<
  Pick<
    RoomSettings,
    'board' | 'countdownMs' | 'isFamilyFriendly' | 'paysForSpeed'
  >
> & {
  /**
   * The catch-up switch laid on whatever track the table plays, off where the
   * line-up says nothing: only the family evening lifts the last pawn.
   */
  catchUp?: boolean
}

/**
 * A line-up the app ships, for a host who has never made one: a saved line-up
 * with no name of its own, because its name and caption are the dictionaries'.
 * `room` is laid over the room as it loads, and the console then remembers it
 * like anything else the host set — a saved evening carries none of it, since
 * what a host keeps under a name is the games, their order and how they run.
 */
export type ReadyMadeLineUp = Omit<SavedEvening, 'decks' | 'flow' | 'name'> & {
  id: ReadyMadeLineUpId
  /** The mode a game is answered in here when it is not the one it opens on. */
  modes?: Partial<Record<GameKind, ModeSettings>>
  room?: ReadyMadeRoom
}

const FRENCH_CHANSON_GENRE_ID: GenreId = 52

/**
 * French song from its six decades, the lists Deezer's French editors keep,
 * and never the genre's chart: a chart is the country's that asks for it, and
 * the server asks from wherever it runs.
 */
const FRENCH_CHANSON = catalogueOf({
  decades: [],
  genres: [FRENCH_CHANSON_GENRE_ID]
})
const RAP_GENRE_ID: GenreId = 116

const quizOn = ({
  categories,
  locale,
  difficulty = DEFAULT_QUIZ_SETTINGS.difficulty,
  homeCountry = homeCountryFor(locale)
}: {
  categories: typeof DEFAULT_QUIZ_SETTINGS.categories
  locale: Locale
  difficulty?: Difficulty
  homeCountry?: CountryCode | null
}): SavedEntry => ({
  ...DEFAULT_QUIZ_SETTINGS,
  categories,
  difficulty,
  homeCountry,
  language: questionLanguageFor(locale)
})

const blindtestOn = ({
  locale,
  source
}: {
  locale: Locale
  source: BlindtestSettings['source']
}): SavedEntry => ({
  ...DEFAULT_BLINDTEST_SETTINGS,
  homeCountry: homeCountryFor(locale),
  source
})

/**
 * A second of a song the whole table knows, then the answer time in silence:
 * the classics alone, because a flash of anything less famous is a guess. A
 * shorter round than the blind test's own, since nothing more is coming.
 */
const FLASH_WINDOW_MS = 1_000
const FLASH_ROUND_MS = 15_000

const flashOn = (homeCountry: CountryCode | null): BlindtestSettings => ({
  ...DEFAULT_BLINDTEST_SETTINGS,
  clipWindowMs: FLASH_WINDOW_MS,
  homeCountry,
  roundDurationMs: FLASH_ROUND_MS,
  source: catalogueOf({ hasClassics: true })
})

/** The cities a table places in the grand mix: its own country's, France's for a table with none. */
const CITIES_OF_LOCALE = {
  en: 'frenchCities',
  fr: 'frenchCities',
  pt: 'portugueseCities'
} as const satisfies Record<Locale, AtlasCityPlaces>

/**
 * The music special's three blind tests. A French table opens on French
 * song; Deezer has no Portuguese one, so a Portuguese table hears its own
 * eighties and nineties, which its decades deal beside the world's.
 */
const MUSIC_SPECIAL_OF_LOCALE = {
  en: [
    FRENCH_CHANSON,
    catalogueOf({ decades: ['1980s'] }),
    catalogueOf({ hasFilmScores: true })
  ],
  fr: [
    FRENCH_CHANSON,
    catalogueOf({ decades: ['1980s'] }),
    catalogueOf({ hasFilmScores: true })
  ],
  pt: [
    catalogueOf({ decades: ['1980s'] }),
    catalogueOf({ decades: ['1990s'] }),
    catalogueOf({ hasFilmScores: true })
  ]
} as const satisfies Record<Locale, readonly BlindtestSettings['source'][]>

const atlasOn = ({
  direction,
  places
}: Pick<AtlasSettings, 'direction' | 'places'>): SavedEntry => ({
  ...DEFAULT_ATLAS_SETTINGS,
  direction,
  places
})

const fiveCluesIn = (locale: Locale): SavedEntry => ({
  ...DEFAULT_FIVE_CLUES_SETTINGS,
  homeCountry: homeCountryFor(locale)
})

const GENERAL_QUIZ_CATEGORIES = [
  'history',
  'geography',
  'science',
  'arts',
  'cinema',
  'sport',
  'everyday',
  'logic'
] as const satisfies typeof DEFAULT_QUIZ_SETTINGS.categories

/**
 * The level each quiz subject plays at in the grand mix: an easy question
 * where the bank has enough of them, every level where an easy deck runs thin.
 */
const GRAND_MIX_QUIZ_DIFFICULTY: Record<QuestionCategory, Difficulty> = {
  arts: 'easy',
  capitals: 'mixed',
  celebrities: 'mixed',
  cinema: 'mixed',
  everyday: 'easy',
  flags: 'mixed',
  geography: 'easy',
  history: 'easy',
  kids: 'easy',
  logic: 'mixed',
  quotes: 'easy',
  rebus: 'mixed',
  science: 'easy',
  silhouettes: 'mixed',
  sport: 'easy',
  videogames: 'mixed'
}

/**
 * Every quiz subject but the one written for a child, which the family
 * evening plays and an evening of adults leaves out.
 */
const isForEveryTable = (category: QuestionCategory): boolean =>
  category !== 'kids'

/**
 * The genres the grand mix plays beside its decades: the ones a table names
 * that the decades do not already deal. Pop and dance are what every decade's
 * chart is made of, and metal, reggae or jazz are one corner of the room.
 * Rock gave its entry to the flash: the seventies to the nineties deal it
 * already, and an eleventh blind test left the dealer no order spacing it
 * its share of the evening. French song is France's, which a
 * Portuguese table leaves out.
 */
const RAP_CHART = catalogueOf({ genres: [RAP_GENRE_ID], hasCharts: true })

const GRAND_MIX_GENRES_OF_LOCALE = {
  en: [RAP_CHART, FRENCH_CHANSON],
  fr: [RAP_CHART, FRENCH_CHANSON],
  pt: [RAP_CHART]
} as const satisfies Record<Locale, readonly BlindtestSettings['source'][]>

/**
 * A short word and a long one, rather than every length: the word sheets are
 * one family to the dealer, and four lengths beside black square's three and
 * Petit Bac's two held the other games under their share of the evening.
 */
const GRAND_MIX_WORD_LENGTHS = [5, 7] as const

/**
 * One entry per value of a game's main content axis — each decade, each
 * subject, each map — and never their cross product, which would hand one
 * game most of the evening. Never the whole axis either: a blind test on every
 * decade at once added nothing the decades do not deal, and was the twentieth
 * blind test of sixty entries, a third of the evening exactly, which leaves no
 * order spacing every game its share. A game named nowhere here joins bare.
 */
const grandMixVarietiesOf = (
  locale: Locale
): Partial<Record<ShelvedGame, readonly SavedEntry[]>> => ({
  atlas: (['place', 'name'] as const).flatMap((direction) =>
    (['countries', CITIES_OF_LOCALE[locale], 'worldCapitals'] as const).map(
      (place) => atlasOn({ direction, places: [place] })
    )
  ),
  blacksquare: [3, 6, 9].map((answerCount) => ({
    ...DEFAULT_BLACK_SQUARE_SETTINGS,
    answerCount,
    homeCountry: homeCountryFor(locale)
  })),
  blindtest: [
    ...trackDecades.map((decade) =>
      blindtestOn({ locale, source: catalogueOf({ decades: [decade] }) })
    ),
    blindtestOn({ locale, source: catalogueOf({ hasFilmScores: true }) }),
    ...GRAND_MIX_GENRES_OF_LOCALE[locale].map((source) =>
      blindtestOn({ locale, source })
    ),
    flashOn(homeCountryFor(locale))
  ],
  fiveclues: fiveCluesSubjects.map((subject) => ({
    ...DEFAULT_FIVE_CLUES_SETTINGS,
    homeCountry: homeCountryFor(locale),
    subjects: [subject]
  })),
  longestword: [
    { ...DEFAULT_LONGEST_WORD_SETTINGS, language: questionLanguageFor(locale) }
  ],
  matchsticks: DEFAULT_MATCHSTICKS_SETTINGS.goals.map((goal) => ({
    ...DEFAULT_MATCHSTICKS_SETTINGS,
    goals: [goal]
  })),
  mysteryword: GRAND_MIX_WORD_LENGTHS.map((wordLength) => ({
    ...DEFAULT_MYSTERY_WORD_SETTINGS,
    language: questionLanguageFor(locale),
    wordLengths: [wordLength]
  })),
  petitbac: [
    {
      ...DEFAULT_PETIT_BAC_SETTINGS,
      categoryCount: 4,
      roundDurationMs: 60_000
    },
    { ...DEFAULT_PETIT_BAC_SETTINGS, categoryCount: 6 }
  ],
  puzzles: puzzleKinds.map((puzzle) => ({
    ...DEFAULT_PUZZLES_SETTINGS,
    puzzles: [puzzle]
  })),
  quiz: questionCategories.filter(isForEveryTable).map((category) =>
    quizOn({
      categories: [category],
      difficulty: GRAND_MIX_QUIZ_DIFFICULTY[category],
      locale
    })
  ),
  swatch: SWATCH_SHOW_MS.map((showMs) => ({
    ...DEFAULT_SWATCH_SETTINGS,
    showMs
  })),
  thinkalike: [
    { ...DEFAULT_THINK_ALIKE_SETTINGS, language: questionLanguageFor(locale) }
  ]
})

/**
 * A bit of every game nobody has to judge, so one evening shows the table the
 * whole shelf without any one game taking it over. A game shelved later joins on its own, bare until it
 * names its varieties. The order is the dealer's (`spacedCycle`), which keeps
 * each game — and each family of near cousins — its share of the evening apart.
 */
const grandMixFor = (locale: Locale): SavedEntry[] => {
  const varieties = grandMixVarietiesOf(locale)

  return shelvedGames
    .filter((game) => !isJudgedInEveryMode(game))
    .flatMap((game) => varieties[game] ?? [game])
}

/**
 * The games the best-of leaves out: the ones a table has to be shown before it
 * plays them, the count in silence, which a late, loud table sits through, and
 * Petit Bac, whose minute of writing and vote stall a quick evening.
 */
const LEFT_OUT_OF_THE_BEST_OF = new Set<ShelvedGame>([
  'innerclock',
  'pairsbrawl',
  'petitbac',
  'puzzles',
  'rush'
])

/**
 * The longest track, to the finish: an evening for two on it lasted
 * about three quarters of an hour (20/12/2026), the evening the grand mix is.
 */
const GRAND_MIX_TRACK = {
  ...DEFAULT_TRACK_SETTINGS,
  length: MAX_BOARD_LENGTH
} as const satisfies ReadyMadeRoom['board']

/**
 * The grand mix's varieties a table that never played would not get: video
 * games, a corner of the room like jazz is the blind test's; a capital placed
 * on the world map, where nobody but a geographer lands near Ouagadougou; nine
 * answers behind the black square, a grid that reads as noise the first time;
 * a colour shown three seconds, gone before a newcomer knew to look.
 */
const isLostOnNewcomers = (entry: SavedEntry): boolean => {
  if (typeof entry === 'string') {
    return false
  }

  switch (entry.kind) {
    case 'quiz':
      return entry.categories.includes('videogames')
    case 'atlas':
      return entry.places.includes('worldCapitals')
    case 'blacksquare':
      return entry.answerCount === 9
    case 'swatch':
      return entry.showMs === Math.min(...SWATCH_SHOW_MS)
    default:
      return false
  }
}

/**
 * An entry at its easiest content. A thin easy deck is no reason to keep a
 * game harder: every deal falls back to the next tier once a tier runs out
 * (`difficulty-draw`), so an easy evening only ever starts on the easy rows.
 */
const atEasiest = (entry: SavedEntry): SavedEntry =>
  typeof entry !== 'string' && 'difficulty' in entry
    ? { ...entry, difficulty: 'easy' }
    : entry

/**
 * The grand mix short of the games that need showing and the varieties lost
 * on a new table, every game at its easiest, in an order dealt as the grand
 * mix's is — each game as far from its last round as the entries allow — and
 * the evening ended by the first pawn home rather than a round count.
 */
const bestOfLineUp = (locale: Locale): ReadyMadeLineUp => {
  const lineUp = grandMixFor(locale)
    .filter(
      (entry) =>
        !LEFT_OUT_OF_THE_BEST_OF.has(gameOfEntry(entry)) &&
        !isLostOnNewcomers(entry)
    )
    .map(atEasiest)

  return {
    id: 'bestOf',
    lineUp,
    lineUpDeals: [],
    modes: { quiz: DEFAULT_MODE_SETTINGS.staked },
    room: { board: DEFAULT_TRACK_SETTINGS },
    roundCount: null,
    runningOrder: []
  }
}

/**
 * The games a table split between two languages cannot play fairly: a word
 * matched between two dictionaries never matches, and Petit Bac would pay a
 * word in the other language double as nobody else's.
 */
const WORD_GAMES = new Set<ShelvedGame>([
  'longestword',
  'mysteryword',
  'petitbac',
  'thinkalike'
])

/**
 * The grand mix with nothing tied to one country: no table's own content
 * (`homeCountry` `null` wherever a game deals one), no city set, no chart, and
 * of the quiz only the subjects each screen names in its own language.
 */
const internationalVarietiesOf = (
  locale: Locale
): Partial<Record<ShelvedGame, readonly SavedEntry[]>> => {
  const varieties = grandMixVarietiesOf(locale)

  return {
    ...varieties,
    atlas: (['place', 'name'] as const).flatMap((direction) =>
      (['countries', 'worldCapitals'] as const).map((place) =>
        atlasOn({ direction, places: [place] })
      )
    ),
    blacksquare: [3, 6, 9].map((answerCount) => ({
      ...DEFAULT_BLACK_SQUARE_SETTINGS,
      answerCount
    })),
    blindtest: [
      ...trackDecades.map((decade) => ({
        ...DEFAULT_BLINDTEST_SETTINGS,
        homeCountry: null,
        source: catalogueOf({ decades: [decade] })
      })),
      {
        ...DEFAULT_BLINDTEST_SETTINGS,
        homeCountry: null,
        source: catalogueOf({ hasFilmScores: true })
      },
      flashOn(null)
    ],
    estimate: [{ ...DEFAULT_ESTIMATE_SETTINGS, homeCountry: null }],
    fiveclues: fiveCluesSubjects.map((subject) => ({
      ...DEFAULT_FIVE_CLUES_SETTINGS,
      homeCountry: null,
      subjects: [subject]
    })),
    higherlower: [{ ...DEFAULT_HIGHER_LOWER_SETTINGS, homeCountry: null }],
    quiz: everyLanguageCategories.filter(isForEveryTable).map((category) =>
      quizOn({
        categories: [category],
        difficulty: GRAND_MIX_QUIZ_DIFFICULTY[category],
        homeCountry: null,
        locale
      })
    ),
    timeline: [DEFAULT_TIMELINE_SETTINGS]
  }
}

/**
 * A table where nobody shares one culture — a French grandmother beside a
 * Portuguese one — each screen reading every round in its own language.
 */
const internationalFor = (locale: Locale): SavedEntry[] => {
  const varieties = internationalVarietiesOf(locale)

  return shelvedGames
    .filter((game) => !isJudgedInEveryMode(game) && !WORD_GAMES.has(game))
    .flatMap((game) => varieties[game] ?? [game])
}

/** The room a child plays in beside adults: right is what pays. */
const FAMILY_ROOM = {
  catchUp: true,
  isFamilyFriendly: true,
  paysForSpeed: false
} as const satisfies ReadyMadeRoom

/** The longest look at a colour the game offers, for the youngest eye. */
const FAMILY_SWATCH_SHOW_MS = Math.max(...SWATCH_SHOW_MS)

/**
 * A ten-year-old beside the adults, at one table: the games where a reflex,
 * an eye or a guess matters as much as knowing, the knowledge games at their
 * easiest — the quiz on the rubric written for a child, the emoji rebus and
 * the flags — and the children's songs on the blind test. Nothing a host
 * judges, no spelling or mental arithmetic raced against an adult, no city
 * map. Speed is not paid (`FAMILY_ROOM`): being right is the game.
 */
const familyFor = (locale: Locale): SavedEntry[] => {
  const homeCountry = homeCountryFor(locale)

  return [
    {
      ...DEFAULT_BLINDTEST_SETTINGS,
      difficulty: 'easy',
      homeCountry,
      source: catalogueOf({ hasChildrenSongs: true })
    },
    quizOn({ categories: ['kids'], difficulty: 'easy', locale }),
    quizOn({ categories: ['rebus'], difficulty: 'easy', locale }),
    quizOn({ categories: ['flags'], difficulty: 'easy', locale }),
    {
      ...DEFAULT_FIVE_CLUES_SETTINGS,
      difficulty: 'easy',
      homeCountry,
      subjects: ['animal', 'character', 'film']
    },
    { ...DEFAULT_TIMELINE_SETTINGS, difficulty: 'easy', homeCountry },
    { ...DEFAULT_HIGHER_LOWER_SETTINGS, difficulty: 'easy', homeCountry },
    { ...DEFAULT_ATLAS_SETTINGS, difficulty: 'easy', places: ['countries'] },
    { ...DEFAULT_PETIT_BAC_SETTINGS, categoryCount: 4, difficulty: 'easy' },
    { ...DEFAULT_BLACK_SQUARE_SETTINGS, difficulty: 'easy', homeCountry },
    {
      ...DEFAULT_THINK_ALIKE_SETTINGS,
      difficulty: 'easy',
      language: questionLanguageFor(locale)
    },
    'mostlikely',
    'reflex',
    'lights',
    { ...DEFAULT_SWATCH_SETTINGS, showMs: FAMILY_SWATCH_SHOW_MS },
    'innerclock'
  ]
}

/** The count a calm evening opens every round on, the longest the setup offers. */
const CALM_COUNTDOWN_MS = 10_000

/** Nobody hurried: time to read before a round, and nothing paid for being quick. */
const CALM_ROOM = {
  countdownMs: CALM_COUNTDOWN_MS,
  paysForSpeed: false
} as const satisfies ReadyMadeRoom

/**
 * The songs a calm evening plays: the music special's own country's, then the
 * two decades its oldest players danced to. A Portuguese table, which has no
 * French song, hears its nineties.
 */
const CALM_SOURCES_OF_LOCALE = {
  en: [
    FRENCH_CHANSON,
    catalogueOf({ decades: ['1970s'] }),
    catalogueOf({ decades: ['1980s'] })
  ],
  fr: [
    FRENCH_CHANSON,
    catalogueOf({ decades: ['1970s'] }),
    catalogueOf({ decades: ['1980s'] })
  ],
  pt: [
    catalogueOf({ decades: ['1970s'] }),
    catalogueOf({ decades: ['1980s'] }),
    catalogueOf({ decades: ['1990s'] })
  ]
} as const satisfies Record<Locale, readonly BlindtestSettings['source'][]>

/**
 * A table with somebody no screen comes easily to: the games answered by
 * choosing one thing among a few, nothing written, dragged or raced, on the
 * longest times each setup offers short of a wait for everybody else.
 */
const calmFor = (locale: Locale): SavedEntry[] => {
  const homeCountry = homeCountryFor(locale)
  const quizzes = [
    ['history', 'geography', 'everyday'],
    ['arts', 'cinema', 'science']
  ] as const satisfies QuestionCategory[][]

  return [
    ...quizzes.map((categories) => ({
      ...DEFAULT_QUIZ_SETTINGS,
      categories: [...categories],
      difficulty: 'easy' as const,
      homeCountry,
      language: questionLanguageFor(locale),
      roundDurationMs: 60_000
    })),
    ...CALM_SOURCES_OF_LOCALE[locale].map((source) => ({
      ...DEFAULT_BLINDTEST_SETTINGS,
      difficulty: 'easy' as const,
      homeCountry,
      roundDurationMs: 30_000,
      source
    })),
    {
      ...DEFAULT_HIGHER_LOWER_SETTINGS,
      difficulty: 'easy',
      homeCountry,
      roundDurationMs: 20_000
    },
    {
      ...DEFAULT_FIVE_CLUES_SETTINGS,
      clueDurationMs: 20_000,
      difficulty: 'easy',
      homeCountry
    },
    { ...DEFAULT_MOST_LIKELY_SETTINGS, roundDurationMs: 60_000 }
  ]
}

/**
 * A table's first evening, every game spelled out at its easiest rather than
 * named bare: a bare game takes what this host last left it at, and a blind
 * test left on jazz or a quiz left on video games is not a first evening.
 */
const firstGameFor = (locale: Locale): SavedEntry[] => [
  blindtestOn({ locale, source: DEFAULT_BLINDTEST_SETTINGS.source }),
  quizOn({
    categories: [...GENERAL_QUIZ_CATEGORIES],
    difficulty: 'easy',
    locale
  }),
  {
    ...DEFAULT_HIGHER_LOWER_SETTINGS,
    difficulty: 'easy',
    homeCountry: homeCountryFor(locale)
  },
  'reflex',
  { ...DEFAULT_ATLAS_SETTINGS, difficulty: 'easy', places: ['countries'] }
]

/**
 * The nine, in the order the home page and the lobby draw them, and the
 * trial line-up last while a game is on trial. A game named
 * bare takes what this host last left it at, or its opening settings; a
 * variant — a blind test on one source, a quiz on one subject — is spelled out.
 * Every game is answered the way it opens (`rememberedOnReadyMade`).
 * *First game* leaves out most likely: it falls flat with two players.
 * *Free-for-all* is a bit of every game nobody has to judge, played to the
 * end of the longest track, *Best-of* the same short of the games that need
 * showing on a track of forty, and *Without borders* the grand mix with
 * nothing from one country, on the grand mix's track.
 */
export const readyMadeLineUpsFor = (
  locale: Locale
): readonly ReadyMadeLineUp[] => [
  bestOfLineUp(locale),
  {
    id: 'grandMix',
    lineUp: grandMixFor(locale),
    lineUpDeals: [],
    modes: { quiz: DEFAULT_MODE_SETTINGS.staked },
    room: { board: GRAND_MIX_TRACK },
    roundCount: null,
    runningOrder: []
  },
  {
    id: 'international',
    lineUp: internationalFor(locale),
    lineUpDeals: [],
    room: { board: GRAND_MIX_TRACK },
    roundCount: null,
    runningOrder: []
  },
  {
    id: 'firstGame',
    lineUp: firstGameFor(locale),
    lineUpDeals: [],
    roundCount: 20,
    runningOrder: []
  },
  {
    id: 'family',
    lineUp: familyFor(locale),
    lineUpDeals: [],
    room: FAMILY_ROOM,
    roundCount: 20,
    runningOrder: []
  },
  {
    id: 'calm',
    lineUp: calmFor(locale),
    lineUpDeals: [],
    modes: { blindtest: DEFAULT_MODE_SETTINGS.choice },
    room: CALM_ROOM,
    roundCount: 20,
    runningOrder: []
  },
  {
    id: 'music',
    lineUp: MUSIC_SPECIAL_OF_LOCALE[locale].map((source) =>
      blindtestOn({ locale, source })
    ),
    lineUpDeals: [],
    roundCount: 20,
    runningOrder: []
  },
  {
    id: 'generalKnowledge',
    lineUp: [
      quizOn({
        categories: [...GENERAL_QUIZ_CATEGORIES],
        locale
      }),
      quizOn({ categories: ['flags'], locale }),
      'atlas',
      fiveCluesIn(locale),
      'timeline',
      'estimate'
    ],
    lineUpDeals: [],
    roundCount: 20,
    runningOrder: []
  },
  {
    id: 'quick',
    lineUp: ['reflex', 'lights', 'swatch', 'innerclock', 'matchsticks'],
    lineUpDeals: [],
    roundCount: 10,
    runningOrder: []
  },
  ...[trialLineUp()].filter((lineUp) => lineUp !== null)
]

/**
 * Every game on trial and nothing else — the test bench — the evening a table
 * plays on staging before any of them reaches production. `null` while no game
 * is on trial.
 */
const trialLineUp = (): ReadyMadeLineUp | null =>
  hasGamesOnTrial
    ? {
        id: 'trial',
        lineUp: [...trialGames],
        lineUpDeals: [],
        roundCount: 20,
        runningOrder: []
      }
    : null

/**
 * The line-ups a page lists: every one, the trial line-up only where the
 * server says it plays the games on trial (`offersTrialGames` on its health).
 */
export const offeredReadyMadeLineUps = ({
  locale,
  offersTrialGames
}: {
  locale: Locale
  offersTrialGames: boolean
}): readonly ReadyMadeLineUp[] =>
  readyMadeLineUpsFor(locale).filter(
    ({ id }) => id !== 'trial' || offersTrialGames
  )

export const gameOfEntry = (entry: SavedEntry): GameKind =>
  typeof entry === 'string' ? entry : entry.kind

/** The games a ready-made line-up plays, once each, in its order. */
export const gamesOfLineUp = (
  lineUp: ReadyMadeLineUp
): readonly OpenableGame[] => [
  ...new Set(lineUp.lineUp.map(gameOfEntry).filter(isOpenableGame))
]

/**
 * What this host last left `game` set to, answered the way the game opens —
 * or the way `lineUp` plays it — whatever mode they left it on. A ready-made line-up is set by the app, and
 * the promise two of them make — nothing to judge — holds on those modes
 * alone: a blind test left on the buzzer would hand the console a verdict
 * every round, one left on typing would have the table type an artist over
 * a clip.
 */
export const rememberedOnReadyMade = ({
  game,
  lineUp,
  locale,
  preferences
}: {
  game: GameKind
  lineUp?: ReadyMadeLineUp
  locale: Locale
  preferences: HostPreferences | null
}): GameSetup => {
  const opened = openedSetup({ game, locale })
  const remembered = rememberedSetupFor({ game, preferences })
  const mode = lineUp?.modes?.[game] ?? opened.mode

  return { ...(remembered ?? opened), mode }
}

/**
 * The preferences with every game `lineUp` plays filed on the mode it opens
 * on. Each draw of an evening reads the mode back from the preferences, so
 * filing it once as the line-up loads is what holds it to its last round.
 */
export const withReadyMadeFiled = ({
  lineUp,
  locale,
  preferences
}: {
  lineUp: ReadyMadeLineUp
  locale: Locale
  preferences: HostPreferences
}): HostPreferences => {
  const games = { ...preferences.games }

  for (const game of new Set(lineUp.lineUp.map(gameOfEntry))) {
    games[game] = rememberedOnReadyMade({ game, lineUp, locale, preferences })
  }

  return { ...preferences, games }
}

/**
 * `settings` with what `lineUp` answers of the room laid over them. Every
 * ready-made line-up runs on the table's ready: a console that once kept the
 * presses to itself would otherwise leave nobody able to say they are back.
 * What the family and calm evenings lay of their own — speed unpaid, the long
 * count — is taken back by the next one: the console remembers a room, and
 * they would otherwise be left on every evening after them.
 */
export const withReadyMadeRoom = ({
  lineUp,
  settings
}: {
  lineUp: ReadyMadeLineUp
  settings: RoomSettings
}): RoomSettings => {
  const { catchUp = false, ...room } = lineUp.room ?? {}
  const countdownMs =
    settings.countdownMs === CALM_COUNTDOWN_MS
      ? DEFAULT_ROOM_SETTINGS.countdownMs
      : settings.countdownMs
  const board = room.board ?? settings.board

  return {
    ...settings,
    countdownMs,
    hostOpensNextRound: false,
    lineUpName: null,
    paysForSpeed: true,
    ...room,
    board: board.kind === 'track' ? { ...board, catchUp } : board
  }
}

/** A ready-made line-up as a saved one, under the name the dictionary gives it. */
export const savedEveningOfReadyMade = ({
  lineUp,
  name
}: {
  lineUp: ReadyMadeLineUp
  name: string
}): SavedEvening => ({
  decks: [],
  flow: null,
  lineUp: lineUp.lineUp,
  lineUpDeals: lineUp.lineUpDeals,
  name,
  roundCount: lineUp.roundCount,
  runningOrder: lineUp.runningOrder
})

/**
 * Whether the room still plays `lineUp`: the same games in the same entries,
 * however the host has set each since. A game added or taken out makes it the
 * host's own line-up.
 */
export const isOnReadyMade = ({
  lineUp,
  settings
}: {
  lineUp: ReadyMadeLineUp
  settings: RoomSettings
}): boolean =>
  settings.lineUp.length === lineUp.lineUp.length &&
  settings.lineUp.every(
    (entry, at) => entry.kind === gameOfEntry(lineUp.lineUp[at] ?? entry.kind)
  )

/**
 * The ready-made evening a room still plays, read off its settings alone — the
 * server never learns which one a console loaded, nor in which language.
 */
export const readyMadeOfSettings = (
  settings: RoomSettings
): ReadyMadeLineUpId | null =>
  LOCALES.flatMap((locale) => readyMadeLineUpsFor(locale)).find((lineUp) =>
    isOnReadyMade({ lineUp, settings })
  )?.id ?? null
