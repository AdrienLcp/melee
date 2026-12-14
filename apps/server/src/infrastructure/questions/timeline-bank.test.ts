import { describe, expect, it } from 'vite-plus/test'

import { difficulties } from '@melee/protocol/difficulty'
import {
  TIMELINE_EVENTS_FOR_AN_ERA,
  TIMELINE_EVENTS_PER_ROUND,
  TIMELINE_THEME_ERAS,
  timelineEraOf,
  timelineEras,
  timelineThemes
} from '@melee/protocol/timeline'

import {
  EASY_MIN_YEARS_APART,
  MIN_YEARS_APART
} from '@melee/core/timeline/deal'

import {
  bankedTimelineEvents,
  drawTimelineEvents,
  playedTimelineEventId
} from './timeline-bank'
import bank from './timeline-bank.json' with { type: 'json' }

/** Every theme and every era, which is what a room opens on. */
const EVERY_PICK = { eras: timelineEras, themes: timelineThemes }

const homeCountryOf = new Map(
  bankedTimelineEvents().map(({ homeCountry, id }) => [id, homeCountry])
)

describe('the timeline bank', () => {
  it('[timeline-filters] offers each theme the eras it holds enough events of, and no other', () => {
    const counted = new Map<string, number>()

    for (const { homeCountry, theme, year } of bankedTimelineEvents()) {
      if (homeCountry === null) {
        const cell = `${theme} ${timelineEraOf(year)}`

        counted.set(cell, (counted.get(cell) ?? 0) + 1)
      }
    }

    expect(
      Object.fromEntries(
        timelineThemes.map((theme) => [
          theme,
          timelineEras.filter(
            (era) =>
              (counted.get(`${theme} ${era}`) ?? 0) >=
              TIMELINE_EVENTS_FOR_AN_ERA
          )
        ])
      )
    ).toEqual(TIMELINE_THEME_ERAS)
  })

  it('[timeline-filters] deals only the themes and the eras the host chose', () => {
    const themeOf = new Map(
      bankedTimelineEvents().map(({ id, theme }) => [id, theme])
    )

    for (let round = 0; round < 5; round += 1) {
      const events =
        drawTimelineEvents({
          difficulty: 'mixed',
          eras: ['from1950'],
          homeCountry: null,
          playedIds: new Set(),
          themes: ['film', 'music']
        }) ?? []

      expect(events).toHaveLength(TIMELINE_EVENTS_PER_ROUND)

      for (const { id, year } of events) {
        expect(['film', 'music']).toContain(themeOf.get(id))
        expect(timelineEraOf(year)).toBe('from1950')
      }
    }
  })

  it('[timeline-filters] deals from the whole bank once the themes chosen are spent', () => {
    const playedIds = new Set(
      bankedTimelineEvents()
        .filter(({ theme }) => theme === 'sport')
        .map(({ id }) => playedTimelineEventId(id))
    )

    expect(
      drawTimelineEvents({
        difficulty: 'mixed',
        eras: ['since2000'],
        homeCountry: null,
        playedIds,
        themes: ['sport']
      })
    ).toHaveLength(TIMELINE_EVENTS_PER_ROUND)
  })

  it('[timeline] parses every row, each id once', () => {
    const ids = bankedTimelineEvents().map(({ id }) => id)

    expect(ids.length).toBeGreaterThan(150)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('[timeline] writes every event in Portuguese ahead of the locale, never its year', () => {
    expect(
      bank
        .filter(
          ({ labels, year }) =>
            labels.pt.trim() === '' || labels.pt.includes(String(year))
        )
        .map(({ id }) => id)
    ).toEqual([])
  })

  it.each(difficulties)(
    '[timeline] deals a table with no country of its own an evening of %s rounds before it runs out',
    (difficulty) => {
      const playedIds = new Set<string>()
      let rounds = 0

      for (
        let events = drawTimelineEvents({
          ...EVERY_PICK,
          difficulty,
          homeCountry: null,
          playedIds
        });
        events !== null;
        events = drawTimelineEvents({
          ...EVERY_PICK,
          difficulty,
          homeCountry: null,
          playedIds
        })
      ) {
        expect(events).toHaveLength(TIMELINE_EVENTS_PER_ROUND)

        for (const { id } of events) {
          expect(playedIds.has(playedTimelineEventId(id))).toBe(false)
          playedIds.add(playedTimelineEventId(id))
        }

        const years = events.map(({ year }) => year).toSorted((a, b) => a - b)

        for (const [index, year] of years.slice(1).entries()) {
          expect(year - (years[index] ?? 0)).toBeGreaterThanOrEqual(
            MIN_YEARS_APART
          )
        }

        rounds += 1
      }

      expect(rounds).toBeGreaterThanOrEqual(20)
    }
  )

  it('[timeline] deals a table of children several rounds of events it knows', () => {
    const knownIds = new Set(
      bankedTimelineEvents()
        .filter(({ knownToChildren }) => knownToChildren)
        .map(({ id }) => id)
    )
    const playedIds = new Set<string>()

    for (let round = 0; round < 5; round += 1) {
      const events =
        drawTimelineEvents({
          ...EVERY_PICK,
          difficulty: 'easy',
          homeCountry: 'FRA',
          playedIds
        }) ?? []
      const years = events.map(({ year }) => year).toSorted((a, b) => a - b)

      expect(events.every(({ id }) => knownIds.has(id))).toBe(true)

      for (const [index, year] of years.slice(1).entries()) {
        expect(year - (years[index] ?? 0)).toBeGreaterThanOrEqual(
          EASY_MIN_YEARS_APART
        )
      }

      for (const { id } of events) {
        playedIds.add(playedTimelineEventId(id))
      }
    }
  })

  it.each([null, 'FRA', 'PRT', 'GBR'] as const)(
    '[timeline] deals a table of children from %s twenty rounds of events it knows before any other',
    (homeCountry) => {
      const knownIds = new Set(
        bankedTimelineEvents()
          .filter(({ knownToChildren }) => knownToChildren)
          .map(({ id }) => playedTimelineEventId(id))
      )

      for (let evening = 0; evening < 20; evening += 1) {
        const playedIds = new Set<string>()
        let rounds = 0

        for (;;) {
          const ids = (
            drawTimelineEvents({
              ...EVERY_PICK,
              difficulty: 'easy',
              homeCountry,
              playedIds
            }) ?? []
          ).map(({ id }) => playedTimelineEventId(id))

          if (ids.length === 0 || !ids.every((id) => knownIds.has(id))) {
            break
          }

          for (const id of ids) {
            playedIds.add(id)
          }

          rounds += 1
        }

        expect(rounds).toBeGreaterThanOrEqual(20)
      }
    }
  )

  it.each([
    { dealt: [null, 'PRT'], homeCountry: 'PRT' },
    { dealt: [null, 'FRA'], homeCountry: 'FRA' },
    { dealt: [null], homeCountry: null }
  ] as const)(
    "[timeline] deals a table of $homeCountry everyone's events and its own, never another country's",
    ({ dealt, homeCountry }) => {
      const homes = new Set(
        Array.from({ length: 200 }, () =>
          drawTimelineEvents({
            ...EVERY_PICK,
            difficulty: 'mixed',
            homeCountry,
            playedIds: new Set()
          })
        ).flatMap((events) =>
          (events ?? []).map(({ id }) => homeCountryOf.get(id))
        )
      )

      expect(homes).toEqual(new Set(dealt))
    }
  )

  it('[timeline] keeps a French date to the French table, and a date the world knows to every table', () => {
    expect(homeCountryOf.get('veil-law')).toBe('FRA')
    expect(homeCountryOf.get('mitterrand-elected')).toBe('FRA')
    expect(homeCountryOf.get('bastille')).toBeNull()
    expect(homeCountryOf.get('france-world-cup-1998')).toBeNull()
  })
})
