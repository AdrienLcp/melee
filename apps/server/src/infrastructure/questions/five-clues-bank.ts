import { z } from 'zod'

import type { GeoPoint } from '@melee/protocol/atlas'
import {
  type CountryCode,
  countryCodeSchema
} from '@melee/protocol/country-code'
import type { Difficulty } from '@melee/protocol/difficulty'
import {
  type FiveCluesLadder,
  type FiveCluesSubject,
  MOST_CLUE_CITIES
} from '@melee/protocol/five-clues'
import type { HomeContent } from '@melee/protocol/home-content'
import { type LocalizedText, localizedTextSchema } from '@melee/protocol/locale'
import {
  type FlagFile,
  questionLanguages,
  type SilhouetteFile
} from '@melee/protocol/question'

import { greatCircleKm } from '@melee/core/atlas/distance'
import { shuffled } from '@melee/core/helpers/random'
import type { LocalizedQuestionAnswer } from '@melee/core/quiz/question-answer'
import { normalizeAnswer } from '@melee/core/round/answer-matching'
import { drawByDifficulty } from '@melee/core/round/difficulty-draw'

import { bankedCapitals, type CapitalRow } from './capital-bank'
import {
  acceptedCountryNames,
  acceptedCountryNamesInEveryLanguage,
  COUNTRY_NAMES_BY_LANGUAGE,
  localizedCountryName,
  localizedCountryNames
} from './country-answers'
import { BANKED_COUNTRIES } from './country-bank'
import {
  type AuthoredSubject,
  authoredLadderOf,
  drawAuthoredRow,
  playedAuthoredId
} from './five-clues-authored'
import writtenFacts from './five-clues-country.json' with { type: 'json' }
import { countryTierOf, flagFileOf } from './flag-questions'
import { bankedQuantities } from './quantity-bank'
import { silhouetteFileOf } from './silhouette-questions'

/** A country with every composed rung's data. */
export type MeasuredCountry = {
  areaSquareKilometres: number
  capital: LocalizedText
  capitalPoint: GeoPoint
  /** Up to three, never one whose name carries the country's in any language. */
  cities: readonly LocalizedText[]
  code: CountryCode
  flag: FlagFile
  /** Its M49 continent and the group beneath it, which the decoys are drawn from. */
  groups: readonly [string, string]
  population: number
  silhouette: SilhouetteFile
}

type Decoys = readonly [CountryCode, CountryCode, CountryCode]

/** One country a round may hide: its composed rungs, the fact written for its first, and `choice`'s three decoys. */
export type FiveCluesCountry = MeasuredCountry & {
  decoys: Decoys
  fact: LocalizedText
}

/**
 * What one round hides, whatever its subject, in every language a screen
 * reads: the ladder in climbing order, what a typed line is graded against —
 * `decoys` being the three names `choice` shows — and the id the room's
 * no-repeat set keeps.
 */
export type FiveCluesCard = {
  answer: LocalizedQuestionAnswer
  ladder: FiveCluesLadder
  playedId: string
  subject: FiveCluesSubject
}

/**
 * The countries whose size names them on the second clue: China's people
 * beside anyone's, Russia's land. A round every seat wins there is not
 * played: the three largest by population and by area are left out.
 */
const SIZE_RANKS_THAT_GIVE_IT_AWAY = 3

/**
 * The countries a size is measured against, ones every table places: the
 * nearest in land to the hidden one is named, so a small country is held
 * beside Belgium and a vast one beside Brazil.
 */
export const COMPARISON_REFERENCES: readonly CountryCode[] = [
  'ARG',
  'AUS',
  'BEL',
  'BRA',
  'CAN',
  'CHE',
  'CHN',
  'DEU',
  'EGY',
  'ESP',
  'FRA',
  'GBR',
  'IND',
  'ITA',
  'JPN',
  'MEX',
  'PRT',
  'RUS',
  'USA',
  'ZAF'
]

const writtenFactsSchema = z.array(
  z.object({ code: countryCodeSchema, fact: localizedTextSchema })
)

let facts: ReadonlyMap<CountryCode, LocalizedText> | null = null

/** The first rung of every country that has one, written by hand: a country without one is not dealt. */
export const countryFacts = (): ReadonlyMap<CountryCode, LocalizedText> => {
  facts ??= new Map(
    writtenFactsSchema.parse(writtenFacts).map(({ code, fact }) => [code, fact])
  )

  return facts
}

const countryValuesOf = (
  family: 'area.country' | 'population.country'
): ReadonlyMap<CountryCode, number> => {
  const values = new Map<CountryCode, number>()

  for (const row of bankedQuantities()) {
    if (row.family === family && row.countryCode !== null) {
      values.set(row.countryCode, row.value)
    }
  }

  return values
}

const namesTheCountry = ({
  city,
  code
}: {
  city: CapitalRow['largestCities'][number]
  code: CountryCode
}): boolean =>
  questionLanguages.some((language) => {
    const cityName = normalizeAnswer(city.names[language])

    return [
      COUNTRY_NAMES_BY_LANGUAGE[language][code].name,
      ...acceptedCountryNames({ code, language })
    ].some((countryName) => cityName.includes(normalizeAnswer(countryName)))
  })

let measured: readonly MeasuredCountry[] | null = null

/**
 * Every country with every composed rung's data, the size giveaways and the
 * references included: those may be a decoy or a yardstick, never dealt.
 */
export const measuredCountries = (): readonly MeasuredCountry[] => {
  if (measured !== null) {
    return measured
  }

  const capitals = new Map(bankedCapitals().map((row) => [row.code, row]))
  const populations = countryValuesOf('population.country')
  const areas = countryValuesOf('area.country')

  measured = BANKED_COUNTRIES.flatMap((code) => {
    const capitalRow = capitals.get(code)
    const population = populations.get(code)
    const areaSquareKilometres = areas.get(code)
    const flag = flagFileOf(code)
    const silhouette = silhouetteFileOf(code)
    const cities =
      capitalRow?.largestCities
        .filter((city) => !namesTheCountry({ city, code }))
        .slice(0, MOST_CLUE_CITIES)
        .map(({ names }) => names) ?? []

    if (
      capitalRow === undefined ||
      population === undefined ||
      areaSquareKilometres === undefined ||
      flag === null ||
      silhouette === null ||
      cities.length === 0
    ) {
      return []
    }

    return [
      {
        areaSquareKilometres,
        capital: capitalRow.capital.names,
        capitalPoint: capitalRow.capital.point,
        cities,
        code,
        flag,
        groups: [capitalRow.region, capitalRow.subregion] as const,
        population,
        silhouette
      }
    ]
  })

  return measured
}

const largestBy = ({
  countries,
  measure
}: {
  countries: readonly MeasuredCountry[]
  measure: (country: MeasuredCountry) => number
}): CountryCode[] =>
  countries
    .toSorted((one, other) => measure(other) - measure(one))
    .slice(0, SIZE_RANKS_THAT_GIVE_IT_AWAY)
    .map(({ code }) => code)

/** The countries whose size alone names them, never dealt. */
export const sizeGiveawaysOf = (
  countries: readonly MeasuredCountry[]
): ReadonlySet<CountryCode> =>
  new Set([
    ...largestBy({ countries, measure: ({ population }) => population }),
    ...largestBy({
      countries,
      measure: ({ areaSquareKilometres }) => areaSquareKilometres
    })
  ])

/**
 * Choice's three decoys: the nearest capitals of the same group, then of the
 * same continent, then anywhere — countries a table hesitates over on the
 * fact and the size, which the outline and the cities tell apart.
 */
const decoysOf = ({
  candidates,
  country
}: {
  candidates: readonly MeasuredCountry[]
  country: MeasuredCountry
}): Decoys => {
  const [continent, group] = country.groups
  const closeness = ({ groups }: MeasuredCountry): number => {
    if (groups[1] === group) {
      return 0
    }

    return groups[0] === continent ? 1 : 2
  }
  const [first, second, third] = candidates
    .filter(({ code }) => code !== country.code)
    .toSorted(
      (one, other) =>
        closeness(one) - closeness(other) ||
        greatCircleKm(country.capitalPoint, one.capitalPoint) -
          greatCircleKm(country.capitalPoint, other.capitalPoint)
    )
    .map(({ code }) => code)

  if (first === undefined || second === undefined || third === undefined) {
    throw new Error(`${country.code} found fewer than three decoys`)
  }

  return [first, second, third]
}

let pool: readonly FiveCluesCountry[] | null = null

/** Every country a five-clues round may hide, composed on the first draw. */
export const fiveCluesCountries = (): readonly FiveCluesCountry[] => {
  if (pool !== null) {
    return pool
  }

  const candidates = measuredCountries()
  const givenAway = sizeGiveawaysOf(candidates)
  const written = countryFacts()

  pool = candidates.flatMap((country) => {
    const fact = written.get(country.code)

    return fact === undefined || givenAway.has(country.code)
      ? []
      : [{ ...country, decoys: decoysOf({ candidates, country }), fact }]
  })

  return pool
}

/** The id a dealt country takes in the room's no-repeat set, apart from the map's and the quiz's. */
export const playedFiveCluesId = (code: CountryCode): string =>
  `fiveclues:${code}`

/**
 * A country at the room's level that the room has not climbed yet, or any at
 * that level once it has climbed them all.
 */
export const drawFiveCluesCountry = ({
  difficulty,
  playedIds
}: {
  difficulty: Difficulty
  playedIds: ReadonlySet<string>
}): FiveCluesCountry | null => {
  const countries = fiveCluesCountries()
  const unplayed = countries.filter(
    ({ code }) => !playedIds.has(playedFiveCluesId(code))
  )

  return drawByDifficulty({
    difficulty,
    pool: unplayed.length > 0 ? unplayed : countries,
    tierOf: ({ code }) => countryTierOf(code)
  })
}

const logDistance = (one: number, other: number): number =>
  Math.abs(Math.log(one / other))

/** The reference nearest the country in land, never the country itself. */
export const comparisonReferenceOf = (
  country: Pick<MeasuredCountry, 'areaSquareKilometres' | 'code'>
): MeasuredCountry => {
  const [nearest] = measuredCountries()
    .filter(
      ({ code }) =>
        code !== country.code && COMPARISON_REFERENCES.includes(code)
    )
    .toSorted(
      (one, other) =>
        logDistance(country.areaSquareKilometres, one.areaSquareKilometres) -
        logDistance(country.areaSquareKilometres, other.areaSquareKilometres)
    )

  if (nearest === undefined) {
    throw new Error('No comparison reference is measured')
  }

  return nearest
}

/** The five clues in the order they open, the names in every language a screen reads. */
export const fiveCluesLadderOf = (
  country: FiveCluesCountry
): FiveCluesLadder => {
  const reference = comparisonReferenceOf(country)

  return [
    { kind: 'text', text: { ...country.fact } },
    {
      areaRatio: country.areaSquareKilometres / reference.areaSquareKilometres,
      kind: 'comparison',
      populationRatio: country.population / reference.population,
      reference: localizedCountryName(reference.code)
    },
    { kind: 'outline', silhouette: country.silhouette },
    { cities: country.cities.map((names) => ({ ...names })), kind: 'cities' },
    { capital: { ...country.capital }, flag: country.flag, kind: 'flag' }
  ]
}

/**
 * The country's name and the three `choice` puts beside it, in every
 * language, and what a table says instead in any of them: graded as the flags
 * rubric grades, never forgiving a slip as far as one of the three.
 */
export const fiveCluesAnswerOf = (
  country: FiveCluesCountry
): LocalizedQuestionAnswer => ({
  accepted: acceptedCountryNamesInEveryLanguage(country.code),
  answer: localizedCountryName(country.code),
  decoys: localizedCountryNames(country.decoys)
})

const countryCardOf = ({
  difficulty,
  playedIds
}: {
  difficulty: Difficulty
  playedIds: ReadonlySet<string>
}): FiveCluesCard | null => {
  const country = drawFiveCluesCountry({ difficulty, playedIds })

  return country === null
    ? null
    : {
        answer: fiveCluesAnswerOf(country),
        ladder: fiveCluesLadderOf(country),
        playedId: playedFiveCluesId(country.code),
        subject: 'country'
      }
}

const authoredCardOf = ({
  difficulty,
  homeContent,
  homeCountry,
  playedIds,
  subject
}: {
  difficulty: Difficulty
  homeContent: HomeContent
  homeCountry: CountryCode | null
  playedIds: ReadonlySet<string>
  subject: AuthoredSubject
}): FiveCluesCard | null => {
  const row = drawAuthoredRow({
    difficulty,
    homeContent,
    homeCountry,
    playedIds,
    subject
  })

  return row === null
    ? null
    : {
        answer: {
          accepted: [
            ...new Set(
              questionLanguages.flatMap((language) => row.accepted[language])
            )
          ],
          answer: { ...row.name },
          decoys: row.decoys.map((decoy) => ({ ...decoy }))
        },
        ladder: authoredLadderOf({ row, subject }),
        playedId: playedAuthoredId({ row, subject }),
        subject
      }
}

/**
 * The next round's card at the room's level and for its table's country: one
 * of the room's subjects drawn evenly — a hundred and forty countries must
 * not drown sixty films — then an item of it the room has not climbed yet,
 * or `null` when no subject has one at that level.
 */
export const drawFiveCluesCard = ({
  difficulty,
  homeContent = 'beside',
  homeCountry,
  playedIds,
  subjects
}: {
  difficulty: Difficulty
  homeContent?: HomeContent
  homeCountry: CountryCode | null
  playedIds: ReadonlySet<string>
  subjects: readonly FiveCluesSubject[]
}): FiveCluesCard | null => {
  // A table's own items alone are dealt from the written subjects, the
  // countries being everyone's, and go on beside everyone's once spent.
  if (homeContent === 'only' && homeCountry !== null) {
    for (const subject of shuffled(subjects)) {
      const card =
        subject === 'country'
          ? null
          : authoredCardOf({
              difficulty,
              homeContent,
              homeCountry,
              playedIds,
              subject
            })

      if (card !== null) {
        return card
      }
    }
  }

  const dealtBeside = homeContent === 'only' ? 'beside' : homeContent

  for (const subject of shuffled(subjects)) {
    const card =
      subject === 'country'
        ? countryCardOf({ difficulty, playedIds })
        : authoredCardOf({
            difficulty,
            homeContent: dealtBeside,
            homeCountry,
            playedIds,
            subject
          })

    if (card !== null) {
      return card
    }
  }

  return null
}
