// cspell:words Catmandu
import { describe, expect, it } from 'vite-plus/test'

import { countryCodeSchema } from '@melee/protocol/country-code'
import { fiveCluesLadderSchema } from '@melee/protocol/five-clues'
import { questionLanguages } from '@melee/protocol/question'

import {
  answerInEveryLanguage,
  gradeQuizGuess
} from '@melee/core/quiz/question-answer'
import { normalizeAnswer } from '@melee/core/round/answer-matching'

import {
  acceptedCountryNamesInEveryLanguage,
  localizedCountryName
} from './country-answers'
import {
  COMPARISON_REFERENCES,
  comparisonReferenceOf,
  countryFacts,
  drawFiveCluesCard,
  drawFiveCluesCountry,
  type FiveCluesCountry,
  fiveCluesAnswerOf,
  fiveCluesCountries,
  fiveCluesLadderOf,
  measuredCountries,
  playedFiveCluesId,
  sizeGiveawaysOf
} from './five-clues-bank'

const countryOf = (code: string): FiveCluesCountry => {
  const country = fiveCluesCountries().find(
    (candidate) => candidate.code === countryCodeSchema.parse(code)
  )

  if (country === undefined) {
    throw new Error(`${code} is not dealt`)
  }

  return country
}

describe('the five-clues bank', () => {
  it('[fiveclues] climbs a whole ladder for every country it deals, in every language', () => {
    const countries = fiveCluesCountries()

    expect(countries.length).toBeGreaterThanOrEqual(140)

    for (const country of countries) {
      expect(() =>
        fiveCluesLadderSchema.parse(fiveCluesLadderOf(country))
      ).not.toThrow()
    }
  })

  it('[fiveclues] deals no country whose size names it', () => {
    const dealt = new Set(fiveCluesCountries().map(({ code }) => code))

    for (const code of ['CHN', 'IND', 'RUS', 'USA', 'CAN']) {
      expect(dealt.has(countryCodeSchema.parse(code))).toBe(false)
    }

    expect(dealt.has(countryCodeSchema.parse('BRA'))).toBe(true)
  })

  it('[fiveclues] writes a first clue for every country it could deal, naming none of its own names, its capital or its cities', () => {
    const giveaways = sizeGiveawaysOf(measuredCountries())
    const facts = countryFacts()
    const unwritten = measuredCountries()
      .filter(({ code }) => !giveaways.has(code) && !facts.has(code))
      .map(({ code }) => code)
    const leaks = fiveCluesCountries().flatMap((country) => {
      const names = [
        ...Object.values(localizedCountryName(country.code)),
        ...acceptedCountryNamesInEveryLanguage(country.code),
        ...Object.values(country.capital),
        ...country.cities.flatMap((city) => Object.values(city))
      ].map(normalizeAnswer)

      return questionLanguages.flatMap((language) => {
        const fact = normalizeAnswer(country.fact[language])

        return names
          .filter((name) => fact.includes(name))
          .map((name) => `${country.code} (${language}): ${name}`)
      })
    })

    expect(unwritten).toEqual([])
    expect(leaks).toEqual([])
  })

  it('[fiveclues] holds every size beside the known country nearest in land, never itself', () => {
    for (const country of fiveCluesCountries()) {
      const reference = comparisonReferenceOf(country)

      expect(reference.code).not.toBe(country.code)
      expect(COMPARISON_REFERENCES).toContain(reference.code)
    }

    expect(comparisonReferenceOf(countryOf('LUX')).code).toBe('BEL')
    expect(comparisonReferenceOf(countryOf('ESP')).code).toBe('FRA')
  })

  it('[fiveclues] never names the capital, nor a city carrying the country name, among its cities', () => {
    for (const country of fiveCluesCountries()) {
      for (const language of questionLanguages) {
        expect(country.cities.map((names) => names[language])).not.toContain(
          country.capital[language]
        )
      }
    }

    expect(fiveCluesLadderOf(countryOf('CUB'))[3]).not.toEqual(
      expect.objectContaining({
        cities: expect.arrayContaining([
          expect.objectContaining({ fr: 'Santiago de Cuba' })
        ])
      })
    )
  })

  it('[fiveclues] puts the nearest capitals of its own group beside it, then of its continent', () => {
    const byCode = new Map(
      measuredCountries().map((country) => [country.code, country])
    )

    for (const country of fiveCluesCountries()) {
      expect(new Set([country.code, ...country.decoys]).size).toBe(4)

      for (const decoy of country.decoys) {
        expect(byCode.get(decoy)?.groups[0]).toBe(country.groups[0])
      }
    }

    expect(countryOf('PER').decoys).toEqual(['ECU', 'BOL', 'COL'])
  })

  it('[fiveclues] climbs a written fact, then rungs composed from the banks, the names in every language', () => {
    const peru = countryOf('PER')
    const [fact, comparison, outline, cities, flag] = fiveCluesLadderOf(peru)
    const everywhere = (name: string) => ({ en: name, fr: name, pt: name })
    const reference = comparisonReferenceOf(peru)

    expect(fact).toEqual({ kind: 'text', text: peru.fact })
    expect(comparison).toEqual({
      areaRatio: peru.areaSquareKilometres / reference.areaSquareKilometres,
      kind: 'comparison',
      populationRatio: peru.population / reference.population,
      reference: localizedCountryName(reference.code)
    })
    expect(outline).toEqual({
      kind: 'outline',
      silhouette: expect.stringMatching(/^[0-9a-f]{12}\.svg$/)
    })
    expect(cities).toEqual({
      cities: [
        { en: 'Cusco', fr: 'Cuzco', pt: 'Cusco' },
        everywhere('Arequipa'),
        everywhere('Trujillo')
      ],
      kind: 'cities'
    })
    expect(flag).toEqual(
      expect.objectContaining({ capital: everywhere('Lima') })
    )
    expect(fiveCluesLadderOf(countryOf('NPL'))[4]).toEqual(
      expect.objectContaining({
        capital: { en: 'Kathmandu', fr: 'Katmandou', pt: 'Catmandu' }
      })
    )
  })

  it('[fiveclues] names every choice in all three languages, each the same country in each', () => {
    const { answer, decoys } = fiveCluesAnswerOf(countryOf('PER'))

    expect([answer, ...decoys]).toEqual([
      { en: 'Peru', fr: 'Pérou', pt: 'Peru' },
      { en: 'Ecuador', fr: 'Équateur', pt: 'Equador' },
      { en: 'Bolivia', fr: 'Bolivie', pt: 'Bolívia' },
      { en: 'Colombia', fr: 'Colombie', pt: 'Colômbia' }
    ])
  })

  it('[fiveclues] grades a typed line as the flags rubric does, in any language, never paying a decoy named in any', () => {
    const answerOfPeru = answerInEveryLanguage(
      fiveCluesAnswerOf(countryOf('PER'))
    )
    const answerOfGermany = answerInEveryLanguage(
      fiveCluesAnswerOf(countryOf('DEU'))
    )
    const graded = (guess: string, question: typeof answerOfPeru) =>
      gradeQuizGuess({ guess, question }).isCorrect

    expect(graded('le Pérou', answerOfPeru)).toBe(true)
    expect(graded('Alemanha', answerOfGermany)).toBe(true)
    expect(graded('Germany', answerOfGermany)).toBe(true)
    expect(graded('Chili', answerOfPeru)).toBe(false)
    expect(graded('Equador', answerOfPeru)).toBe(false)
  })

  it('[fiveclues] deals a country the room has not climbed, and any once it has climbed them all', () => {
    const countries = fiveCluesCountries()
    const [kept, ...rest] = countries

    if (kept === undefined) {
      throw new Error('the bank is empty')
    }

    const allButOne = new Set(rest.map(({ code }) => playedFiveCluesId(code)))

    expect(
      drawFiveCluesCountry({ difficulty: 'mixed', playedIds: allButOne })
    ).toEqual(kept)
    expect(
      drawFiveCluesCard({
        difficulty: 'mixed',
        homeCountry: null,
        playedIds: allButOne,
        subjects: ['country']
      })
    ).toEqual({
      answer: fiveCluesAnswerOf(kept),
      ladder: fiveCluesLadderOf(kept),
      playedId: playedFiveCluesId(kept.code),
      subject: 'country'
    })

    const all = new Set(countries.map(({ code }) => playedFiveCluesId(code)))

    expect(
      drawFiveCluesCountry({ difficulty: 'easy', playedIds: all })
    ).not.toBeNull()
  })
})
