import { describe, expect, it } from 'vite-plus/test'
import { z } from 'zod'

import { BLACK_SQUARE_DEFAULT_ANSWER_COUNT } from '@melee/protocol/black-square'
import { LOCALES } from '@melee/protocol/locale'

import { franchiseStemOf } from '@melee/core/blacksquare/franchise-stem'
import { lineGraderFor } from '@melee/core/blacksquare/line-match'
import {
  blackWordCollisionsOf,
  misgradedNamesOf as misgradedThemeNamesOf,
  repeatedFirstWordsOf,
  thinTiersOf
} from '@melee/core/blacksquare/theme-checks'
import { contentTiers } from '@melee/core/round/difficulty-draw'

import {
  BLACK_SQUARE_THEMES,
  themeIdOf
} from '../../../scripts/black-square-themes'
import {
  authoredBlackSquareSources,
  authoredBlackSquareThemes,
  bankedBlackSquareThemes,
  blackSquareThemePool,
  drawBlackSquareTheme,
  type PooledBlackSquareTheme,
  parseAuthoredBlackSquareThemes,
  playedBlackSquareThemeId
} from './black-square-bank'
import bank from './black-square-bank.json' with { type: 'json' }

/**
 * The templates whose answers are works. Elsewhere two answers sharing their
 * first words is no franchise: North and South Korea in French, Henri II and
 * Henri IV.
 */
const WORK_TEMPLATES: ReadonlySet<string> = new Set([
  'albums-by-band',
  'award-winning-films',
  'books-by-author',
  'films-directed-by',
  'films-of-studio'
])

type Named = {
  aliases: Readonly<Record<string, readonly string[]>>
  labels: Readonly<Record<string, string>>
}

/** Every name in every language a row holds, as a round grades them once its locales ship. */
const namesOf = ({ aliases, labels }: Named): string[] => [
  ...Object.values(labels),
  ...Object.values(aliases).flat()
]

const inEveryLanguage = <Value extends z.ZodType>(value: Value) =>
  z.object({ en: value, fr: value, pt: value })

const namedInEveryLanguageSchema = z.object({
  aliases: inEveryLanguage(z.array(z.string().min(1))),
  labels: inEveryLanguage(z.string().trim().min(1))
})

/**
 * A theme as its file holds it, Portuguese included: the bank's schema strips
 * a language until it ships, and a row missing one would fail only then.
 */
const themesInEveryLanguageSchema = z.array(
  z.object({
    answers: z.array(namedInEveryLanguageSchema),
    blackWord: namedInEveryLanguageSchema.extend({
      why: inEveryLanguage(z.string().trim().min(1))
    }),
    id: z.string(),
    labels: inEveryLanguage(z.string().trim().min(1))
  })
)

const unwrittenPathsOf = (source: unknown): string[] =>
  themesInEveryLanguageSchema
    .safeParse(source)
    .error?.issues.map(({ path }) => path.join('.')) ?? []

const themesInEveryLanguage = (source: unknown) =>
  themesInEveryLanguageSchema.parse(source)

/** Every name of a theme, the black word's included, against every other answer: thousands of gradings a theme. */
const EVERY_NAME_GRADED = { timeout: 60_000 }

type GradedTheme = {
  answers: readonly Named[]
  blackWord: Named
  id: string
}

/** Every name of a theme a round grades otherwise than it should, the answer dealt alone named. */
const misgradedNamesOf = ({ answers, blackWord, id }: GradedTheme): string[] =>
  misgradedThemeNamesOf({
    answers: answers.map(namesOf),
    blackWord: namesOf(blackWord)
  }).map(
    ({ dealt, line }) =>
      `${id}: ${line} beside ${answers[dealt]?.labels.en ?? ''}`
  )

describe('the black-square bank', () => {
  it('[blacksquare] parses every theme, each id once', () => {
    const ids = bankedBlackSquareThemes().map(({ id }) => id)

    expect(ids.length).toBeGreaterThanOrEqual(55)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('[blacksquare] banks every Wikidata theme under the country its spec names, so a rebuild keeps it', () => {
    const specHomes = new Map(
      BLACK_SQUARE_THEMES.map((spec) => [
        themeIdOf(spec),
        spec.homeCountry ?? null
      ])
    )

    expect(
      bankedBlackSquareThemes()
        .filter(({ homeCountry, id }) => specHomes.get(id) !== homeCountry)
        .map(({ id }) => id)
    ).toEqual([])
  })

  it('[blacksquare] pools nine to twenty-four different answers a theme, every tier at least three', () => {
    for (const { answers, id } of bankedBlackSquareThemes()) {
      expect(answers.length, id).toBeGreaterThanOrEqual(9)
      expect(answers.length, id).toBeLessThanOrEqual(24)
      expect(new Set(answers.map((answer) => answer.id)).size, id).toBe(
        answers.length
      )
      expect(thinTiersOf(answers), id).toEqual([])
    }
  })

  it('[blacksquare] ranks the pool from the most read down, obvious first and rare last', () => {
    for (const { answers, id } of bankedBlackSquareThemes()) {
      const views = answers.map((answer) => answer.views)
      const tiers = answers.map(({ tier }) => contentTiers.indexOf(tier))

      expect(views, id).toEqual(views.toSorted((a, b) => b - a))
      expect(tiers, id).toEqual(tiers.toSorted((a, b) => a - b))
    }
  })

  it('[blacksquare] pays three points for a president a table finds last, none of the nine best known', () => {
    const theme = bankedBlackSquareThemes().find(
      ({ id }) => id === 'position-holders:Q11696:Q11699'
    )
    const bestKnown = theme?.answers.slice(0, 9).map(({ id }) => id) ?? []
    const rare = theme?.answers.filter(({ tier }) => tier === 'hard') ?? []

    expect(rare.length).toBeGreaterThanOrEqual(3)
    expect(rare.filter(({ id }) => bestKnown.includes(id))).toEqual([])
  })

  it('[blacksquare] banks one answer per franchise, by its series', () => {
    const clusters = bankedBlackSquareThemes().flatMap(({ answers, id }) => {
      const series = answers.flatMap((answer) =>
        answer.series === null ? [] : [answer.series]
      )

      return series
        .filter((key, index) => series.indexOf(key) !== index)
        .map((key) => `${id}: ${key}`)
    })

    expect(clusters).toEqual([])
  })

  it('[blacksquare] banks one answer per franchise, by the shape of its title', () => {
    const clusters = bankedBlackSquareThemes()
      .filter(({ id }) => WORK_TEMPLATES.has(id.split(':')[0] ?? ''))
      .flatMap(({ answers, id }) =>
        LOCALES.flatMap((language) => {
          const stems = answers.map(({ labels }) =>
            franchiseStemOf(labels[language])
          )

          return answers
            .filter((_, index) => stems.indexOf(stems[index] ?? '') !== index)
            .map(({ labels }) => `${id}: ${labels[language]}`)
        })
      )

    expect(clusters).toEqual([])
  })

  it('[blacksquare] words every theme, answer and black word in Portuguese ahead of the locale', () => {
    expect(unwrittenPathsOf(bank)).toEqual([])
  })

  it('[blacksquare] holds one black word per theme, none of them an answer', () => {
    for (const { answers, blackWord, id } of bankedBlackSquareThemes()) {
      expect(blackWord.why.en.length, id).toBeGreaterThan(0)
      expect(blackWord.why.fr.length, id).toBeGreaterThan(0)
      expect(
        answers.map((answer) => answer.id),
        id
      ).not.toContain(blackWord.id)
    }
  })

  it(
    '[blacksquare] never grades a name of the black word as one of the answers',
    EVERY_NAME_GRADED,
    () => {
      const collisions = themesInEveryLanguage(bank).flatMap(
        ({ answers, blackWord, id }) =>
          blackWordCollisionsOf({
            answers: answers.map(namesOf),
            blackWord: namesOf(blackWord)
          }).map(
            ({ answer, guess }) =>
              `${id}: ${guess} → ${answers[answer]?.labels.fr ?? ''}`
          )
      )

      expect(collisions).toEqual([])
    }
  )
  it(
    '[blacksquare] grades every name as a round would: its own cell, the black word, or nothing once left out',
    EVERY_NAME_GRADED,
    () => {
      expect(themesInEveryLanguage(bank).flatMap(misgradedNamesOf)).toEqual([])
    }
  )

  it('[blacksquare] banks a capital under any of its names, and Geneva as the black word', () => {
    const theme = bankedBlackSquareThemes().find(
      ({ id }) => id === 'capitals-of:western-europe'
    )

    if (theme === undefined) {
      throw new Error('capitals of Western Europe are not banked')
    }

    const grade = lineGraderFor({
      answers: theme.answers.map(namesOf),
      blackWord: namesOf(theme.blackWord),
      leftOut: []
    })
    const bern = theme.answers.findIndex(({ labels }) => labels.en === 'Bern')

    expect(grade('Berne')).toEqual({ cells: [bern], kind: 'cells' })
    expect(grade('geneva')).toEqual({ kind: 'blackWord' })
  })
})

/**
 * The first words two answers of one theme may share, each read and kept: the
 * word is the theme itself (_Sauce soja_, _Sauce tomate_) or a coincidence
 * between different things (_Corée du Nord_, _Corée du Sud_). Anywhere else
 * two answers opening alike are one thing twice — seven _Haricots_ of seven
 * colours — and the theme hides one answer for it, the rest as its aliases.
 */
const FIRST_WORDS_SHARED_ON_PURPOSE: ReadonlySet<string> = new Set([
  'asian-countries:coree',
  'athletics-events:lancer',
  'athletics-events:saut',
  'bathroom-items:brosse',
  'breads:pain',
  'breakfast-pastries:pain',
  'camping-gear:sac',
  'celebrations:fete',
  'celebrations:saint',
  'chinese-food:porc',
  'citrus-fruits:citron',
  'egg-dishes:œuf',
  'egg-dishes:œufs',
  'exotic-fruits:fruit',
  'fairy-tales:belle',
  'fairy-tales:petit',
  'fairy-tales:petite',
  'famous-monuments:tour',
  'fictional-detectives:inspecteur',
  'film-genres:comedie',
  'film-genres:film',
  'grape-varieties:cabernet',
  'grape-varieties:pinot',
  'hairstyles:coupe',
  'hats:chapeau',
  'household-appliances:lave',
  'mario-characters:princesse',
  'monkeys:singe',
  'nuts:noix',
  'on-the-road:passage',
  'potato-dishes:pommes',
  'pulses:pois',
  'red-fruits:baie',
  'rooms-of-a-house:salle',
  'sauces:sauce',
  'seas-and-oceans:mer',
  'seas-and-oceans:ocean',
  'seeds:graines',
  'snakes:serpent',
  'solar-system:ceinture',
  'soups:soupe',
  'squashes:courge',
  'star-wars-characters:dark',
  'superheroes:black',
  'video-game-consoles:game',
  'video-game-consoles:nintendo',
  'wild-cats:chat',
  'wild-cats:panthere'
])

describe('the authored black-square themes', () => {
  it('[blacksquare] writes at least two hundred broad themes by hand', () => {
    expect(authoredBlackSquareThemes().length).toBeGreaterThanOrEqual(200)
  })

  it('[blacksquare] hides one answer per thing, never its varieties side by side', () => {
    const repeated = authoredBlackSquareThemes().flatMap(({ answers, id }) =>
      repeatedFirstWordsOf(answers.map(({ labels }) => labels.fr))
        .map((word) => `${id}:${word}`)
        .filter((key) => !FIRST_WORDS_SHARED_ON_PURPOSE.has(key))
    )

    expect(repeated).toEqual([])
  })

  it('[blacksquare] fills a default grid at easy from obvious answers alone, so a child meets no rare cell', () => {
    const short = authoredBlackSquareThemes()
      .filter(({ tier }) => tier === 'easy')
      .filter(
        ({ answers }) =>
          answers.filter(({ tier }) => tier === 'easy').length <
          BLACK_SQUARE_DEFAULT_ANSWER_COUNT
      )
      .map(({ id }) => id)

    expect(short).toEqual([])
  })
})

describe.each(Object.entries(authoredBlackSquareSources))(
  'the authored black-square themes of %s',
  (_, source) => {
    const themes = (): PooledBlackSquareTheme[] =>
      parseAuthoredBlackSquareThemes(source)

    it('[blacksquare] parses every theme of the file', () => {
      expect(themes().length).toBeGreaterThan(0)
    })

    it('[blacksquare] words every theme, answer and black word in Portuguese ahead of the locale', () => {
      expect(unwrittenPathsOf(source)).toEqual([])
    })

    it('[blacksquare] pools twelve to twenty answers a theme, every tier at least three', () => {
      expect(
        themes().flatMap(({ answers, id }) =>
          thinTiersOf(answers).map(({ tier }) => `${id} ${tier}`)
        )
      ).toEqual([])
    })

    it(
      '[blacksquare] grades every name as a round would: its own cell, the black word, or nothing once left out',
      EVERY_NAME_GRADED,
      () => {
        expect(themesInEveryLanguage(source).flatMap(misgradedNamesOf)).toEqual(
          []
        )
      }
    )
  }
)

describe('the black-square theme pool', () => {
  it('[blacksquare] holds every theme of both banks, each id once', () => {
    const ids = blackSquareThemePool().map(({ id }) => id)

    expect(ids.length).toBe(
      bankedBlackSquareThemes().length + authoredBlackSquareThemes().length
    )
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('[blacksquare] tiers a Wikidata theme medium or hard, never easy', () => {
    const wikidataIds = new Set(bankedBlackSquareThemes().map(({ id }) => id))
    const tiers = new Set(
      blackSquareThemePool()
        .filter(({ id }) => wikidataIds.has(id))
        .map(({ tier }) => tier)
    )

    expect([...tiers].toSorted()).toEqual(['hard', 'medium'])
  })

  it('[blacksquare] deals a Wikidata theme on the tiers the bank stores', () => {
    const wikidataTiers = new Map(
      bankedBlackSquareThemes().map(({ answers, id }) => [
        id,
        answers.map(({ tier }) => tier)
      ])
    )

    for (const { answers, id } of blackSquareThemePool()) {
      const banked = wikidataTiers.get(id)

      if (banked !== undefined) {
        expect(
          answers.map(({ tier }) => tier),
          id
        ).toEqual(banked)
      }
    }
  })

  it('[blacksquare] deals an easy room the easy themes alone, until they run out', () => {
    const easyIds = new Set(
      blackSquareThemePool()
        .filter(({ tier }) => tier === 'easy')
        .map(({ id }) => id)
    )
    const playedIds = new Set<string>()

    for (const _ of easyIds) {
      const theme = drawBlackSquareTheme({
        difficulty: 'easy',
        homeCountry: 'FRA',
        playedIds
      })

      expect(easyIds.has(theme?.id ?? '')).toBe(true)
      playedIds.add(playedBlackSquareThemeId(theme?.id ?? ''))
    }

    expect(
      drawBlackSquareTheme({
        difficulty: 'easy',
        homeCountry: 'FRA',
        playedIds
      })?.tier
    ).toBe('medium')
  })

  it('[blacksquare] never deals a hard room an easy theme while another is left', () => {
    for (const _ of Array.from({ length: 30 })) {
      expect(
        drawBlackSquareTheme({
          difficulty: 'hard',
          homeCountry: 'FRA',
          playedIds: new Set()
        })?.tier
      ).not.toBe('easy')
    }
  })

  it.each([
    { dealt: [null], homeCountry: 'PRT' },
    { dealt: [null, 'FRA'], homeCountry: 'FRA' },
    { dealt: [null], homeCountry: null }
  ] as const)(
    "[blacksquare] deals a table of $homeCountry everyone's themes and its own, never another country's",
    ({ dealt, homeCountry }) => {
      const playedIds = new Set<string>()
      const homes = new Set<string | null>()

      for (
        let theme = drawBlackSquareTheme({
          difficulty: 'mixed',
          homeCountry,
          playedIds
        });
        theme !== null;
        theme = drawBlackSquareTheme({
          difficulty: 'mixed',
          homeCountry,
          playedIds
        })
      ) {
        homes.add(theme.homeCountry)
        playedIds.add(playedBlackSquareThemeId(theme.id))
      }

      expect(homes).toEqual(new Set(dealt))
    }
  )

  it('[blacksquare] keeps a French theme to the French table, and one the world knows to every table', () => {
    const homeCountryOf = new Map(
      blackSquareThemePool().map(({ homeCountry, id }) => [id, homeCountry])
    )

    expect(homeCountryOf.get('french-dishes')).toBe('FRA')
    expect(homeCountryOf.get('position-holders:Q18384454:Q191954')).toBe('FRA')
    expect(homeCountryOf.get('cheeses')).toBeNull()
    expect(homeCountryOf.get('position-holders:Q11696:Q11699')).toBeNull()
  })
})
