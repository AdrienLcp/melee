import { describe, expect, it } from 'vite-plus/test'

import type { CountryCode } from '@melee/protocol/country-code'
import { QUANTITY_TOPICS } from '@melee/protocol/estimate'
import { timelineEras, timelineThemes } from '@melee/protocol/timeline'

import { blackSquareThemePool, drawBlackSquareTheme } from './black-square-bank'
import { drawAuthoredRow } from './five-clues-authored'
import { drawPairs, drawQuantity } from './quantity-bank'
import { drawQuestion } from './question-bank'
import { bankedTimelineEvents, drawTimelineEvents } from './timeline-bank'

/** Ten draws at a French table, each row's country kept: enough to meet both kinds. */
const countriesDrawn = (
  draw: () => readonly (CountryCode | null)[]
): Set<CountryCode | null> => new Set(Array.from({ length: 10 }, draw).flat())

const timelineCountryOf = new Map(
  bankedTimelineEvents().map(({ homeCountry, id }) => [id, homeCountry])
)
const blackSquareCountryOf = new Map(
  blackSquareThemePool().map(({ homeCountry, id }) => [id, homeCountry])
)

const drawsAt = {
  blacksquare: (homeContent: 'none' | 'only') => () => {
    const theme = drawBlackSquareTheme({
      difficulty: 'mixed',
      homeContent,
      homeCountry: 'FRA',
      playedIds: new Set()
    })

    return theme === null ? [] : [blackSquareCountryOf.get(theme.id) ?? null]
  },
  estimate: (homeContent: 'none' | 'only') => () => {
    const row = drawQuantity({
      difficulty: 'mixed',
      homeContent,
      homeCountry: 'FRA',
      playedIds: new Set(),
      topics: QUANTITY_TOPICS
    })

    return row === null ? [] : [row.homeCountry]
  },
  fiveclues: (homeContent: 'none' | 'only') => () => {
    const row = drawAuthoredRow({
      difficulty: 'mixed',
      homeContent,
      homeCountry: 'FRA',
      playedIds: new Set(),
      subject: 'person'
    })

    return row === null ? [] : [row.homeCountry]
  },
  higherlower: (homeContent: 'none' | 'only') => () =>
    (
      drawPairs({
        difficulty: 'mixed',
        homeContent,
        homeCountry: 'FRA',
        playedIds: new Set()
      }) ?? []
    ).flatMap(({ left, right }) => [left.homeCountry, right.homeCountry]),
  quiz: (homeContent: 'none' | 'only') => () => {
    const question = drawQuestion({
      homeContent,
      homeCountry: 'FRA',
      isFamilyFriendly: false,
      isUsable: () => true,
      playedIds: new Set(),
      settings: { categories: [], difficulty: 'mixed', language: 'fr' }
    })

    return question === null ? [] : [question.homeCountry]
  },
  timeline: (homeContent: 'none' | 'only') => () =>
    (
      drawTimelineEvents({
        difficulty: 'mixed',
        eras: timelineEras,
        homeContent,
        homeCountry: 'FRA',
        playedIds: new Set(),
        themes: timelineThemes
      }) ?? []
    ).map(({ id }) => timelineCountryOf.get(id) ?? null)
}

describe('a table’s own content', () => {
  it.each(Object.entries(drawsAt))(
    '[home-content] deals a French table of %s France’s alone, or none of it',
    (_game, drawAt) => {
      expect(countriesDrawn(drawAt('only'))).toEqual(new Set(['FRA']))
      expect(countriesDrawn(drawAt('none'))).toEqual(new Set([null]))
    }
  )
})
