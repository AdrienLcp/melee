import { z } from 'zod'

import {
  type BlackSquareDomain,
  blackSquareDomains
} from '@melee/protocol/black-square'
import {
  type CountryCode,
  countryCodeSchema
} from '@melee/protocol/country-code'
import type { Difficulty } from '@melee/protocol/difficulty'
import { type HomeContent, isDealtHome } from '@melee/protocol/home-content'
import { localizedSchema } from '@melee/protocol/locale'

import {
  contentTiers,
  drawByDifficulty
} from '@melee/core/round/difficulty-draw'

import culture from './black-square-authored-culture.json' with { type: 'json' }
import everyday from './black-square-authored-everyday.json' with { type: 'json' }
import food from './black-square-authored-food.json' with { type: 'json' }
import home from './black-square-authored-home.json' with { type: 'json' }
import leisure from './black-square-authored-leisure.json' with { type: 'json' }
import nature from './black-square-authored-nature.json' with { type: 'json' }
import pilots from './black-square-authored-pilots.json' with { type: 'json' }
import table from './black-square-authored-table.json' with { type: 'json' }
import world from './black-square-authored-world.json' with { type: 'json' }
import bank from './black-square-bank.json' with { type: 'json' }
import { domainOfBlackSquareTheme } from './black-square-domains'

const bilingualSchema = localizedSchema(z.string())

const tierSchema = z.enum(contentTiers)

const namedEntitySchema = z.object({
  /** Every other name Wikidata holds for it, per language. */
  aliases: localizedSchema(z.array(z.string())),
  /** Its Wikidata identifier, unique within a theme. */
  id: z.string(),
  labels: bilingualSchema
})

const blackSquareAnswerSchema = namedEntitySchema.extend({
  /**
   * The series or franchise it stands for, `null` when it stands alone. A
   * theme banks one answer per franchise, so no two of its answers share one.
   */
  series: z.string().nullable(),
  /** How obvious it is: the theme's pool split in thirds by traffic, the most read third `easy`. */
  tier: tierSchema,
  /** Its French Wikipedia article's typical month of the last year, times twelve, which ranks the pool. */
  views: z.number().int().nonnegative()
})

/**
 * The one country whose table can name its answers — the kings of France, its
 * regions — `null` for a theme any table can, wherever its answers come from.
 * On every theme, so whoever adds one has to decide.
 */
const homeCountrySchema = countryCodeSchema.nullable()

/** How many of a theme's best-known answers its reach is read on: the same nine whatever the depth of its pool. */
const BEST_KNOWN_COUNT = 9

const blackSquareThemeSchema = z.object({
  /**
   * Every true answer a table still names, nine to twenty-four, one per
   * franchise, most read first — so the rare third is rare.
   */
  answers: z.array(blackSquareAnswerSchema).min(BEST_KNOWN_COUNT).max(24),
  /** An answer that sounds right and is not; landing on it voids the round. */
  blackWord: namedEntitySchema.extend({
    /** Why it is wrong, one line for the reveal. */
    why: bilingualSchema
  }),
  homeCountry: homeCountrySchema,
  /** `template:subject[:neighbour]`, as the build script declared it. */
  id: z.string(),
  /** The theme as the wall shows it. */
  labels: bilingualSchema
})

const authoredBilingualSchema = localizedSchema(z.string().min(1))

const aliasesSchema = localizedSchema(z.array(z.string().min(1)))

/**
 * A theme written by hand: broad, so a table says plenty before it lands on the
 * cells dealt, and pooled wide enough that a theme dealt again hides other
 * answers.
 */
const authoredThemeSchema = z.object({
  answers: z
    .array(
      z.object({
        /** Every other name a table may type for it, per language. */
        aliases: aliasesSchema,
        labels: authoredBilingualSchema,
        tier: tierSchema
      })
    )
    .min(12)
    .max(20),
  blackWord: z.object({
    aliases: aliasesSchema,
    labels: authoredBilingualSchema,
    why: authoredBilingualSchema
  }),
  homeCountry: homeCountrySchema,
  /** Kebab-case, unique across both banks: a Wikidata id always holds a colon. */
  id: z.string().regex(/^[a-z]+(-[a-z]+)*$/),
  labels: authoredBilingualSchema,
  tier: tierSchema
})

export type BlackSquareAnswer = z.infer<typeof blackSquareAnswerSchema>

export type BlackSquareTheme = z.infer<typeof blackSquareThemeSchema>

/** A theme as a round deals from it, whichever bank it came from. */
export type PooledBlackSquareTheme = z.infer<typeof authoredThemeSchema>

/** Parsed on the first draw, like the other banks, rather than on every cold start. */
let parsed: readonly BlackSquareTheme[] | null = null
let parsedAuthored: readonly PooledBlackSquareTheme[] | null = null
let pooled: readonly PooledBlackSquareTheme[] | null = null

export const bankedBlackSquareThemes = (): readonly BlackSquareTheme[] => {
  parsed ??= z.array(blackSquareThemeSchema).parse(bank)

  return parsed
}

/** The hand-written themes, one file a domain so each can be authored and checked alone. */
export const authoredBlackSquareSources = {
  culture,
  everyday,
  food,
  home,
  leisure,
  nature,
  pilots,
  table,
  world
} as const satisfies Record<string, readonly unknown[]>

export const parseAuthoredBlackSquareThemes = (
  source: readonly unknown[]
): PooledBlackSquareTheme[] => z.array(authoredThemeSchema).parse(source)

export const authoredBlackSquareThemes =
  (): readonly PooledBlackSquareTheme[] => {
    parsedAuthored ??= Object.values(authoredBlackSquareSources).flatMap(
      parseAuthoredBlackSquareThemes
    )

    return parsedAuthored
  }

const reachOf = ({ answers }: BlackSquareTheme): number =>
  answers
    .slice(0, BEST_KNOWN_COUNT)
    .reduce((total, { views }) => total + views, 0)

const medianOf = (values: readonly number[]): number =>
  values.toSorted((left, right) => left - right)[
    Math.floor(values.length / 2)
  ] ?? 0

/**
 * A Wikidata theme is never `easy`: a list of works or office holders is a
 * closed set a table has to know, which a hand-written theme is not. The
 * half whose nine best known are better read is `medium`, the rest `hard`.
 */
const pooledFromWikidata = (
  themes: readonly BlackSquareTheme[]
): PooledBlackSquareTheme[] => {
  const medianReach = medianOf(themes.map(reachOf))

  return themes.map((theme) => ({
    answers: theme.answers.map(({ aliases, labels, tier }) => ({
      aliases,
      labels,
      tier
    })),
    blackWord: {
      aliases: theme.blackWord.aliases,
      labels: theme.blackWord.labels,
      why: theme.blackWord.why
    },
    homeCountry: theme.homeCountry,
    id: theme.id,
    labels: theme.labels,
    tier: reachOf(theme) >= medianReach ? 'medium' : 'hard'
  }))
}

/** Every theme a round may be dealt, each answer and each theme tiered. */
export const blackSquareThemePool = (): readonly PooledBlackSquareTheme[] => {
  pooled ??= [
    ...authoredBlackSquareThemes(),
    ...pooledFromWikidata(bankedBlackSquareThemes())
  ]

  return pooled
}

export const playedBlackSquareThemeId = (id: string): string =>
  `blacksquare:${id}`

/**
 * A theme at the room's level, in the domains and of the country the host
 * chose, the room has not been dealt, or `null` once the bank is spent. A
 * narrow choice runs out first — a table's own themes alone, then the
 * domains — and the evening goes on beside everyone's, then on every domain.
 */
export const drawBlackSquareTheme = ({
  difficulty,
  domains = blackSquareDomains,
  homeContent = 'beside',
  homeCountry,
  playedIds
}: {
  difficulty: Difficulty
  domains?: readonly BlackSquareDomain[]
  homeContent?: HomeContent
  homeCountry: CountryCode | null
  playedIds: ReadonlySet<string>
}): PooledBlackSquareTheme | null => {
  const drawn = drawByDifficulty({
    difficulty,
    pool: blackSquareThemePool().filter(
      (theme) =>
        isDealtHome({
          homeContent,
          homeCountry,
          rowCountry: theme.homeCountry
        }) &&
        domains.some(
          (domain) => domain === domainOfBlackSquareTheme(theme.id)
        ) &&
        !playedIds.has(playedBlackSquareThemeId(theme.id))
    ),
    tierOf: ({ tier }) => tier
  })

  if (drawn !== null) {
    return drawn
  }

  if (homeContent === 'only') {
    return drawBlackSquareTheme({
      difficulty,
      domains,
      homeContent: 'beside',
      homeCountry,
      playedIds
    })
  }

  return domains.length < blackSquareDomains.length
    ? drawBlackSquareTheme({ difficulty, homeContent, homeCountry, playedIds })
    : null
}
