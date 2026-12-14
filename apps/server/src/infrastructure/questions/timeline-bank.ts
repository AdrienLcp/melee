import { z } from 'zod'

import {
  type CountryCode,
  countryCodeSchema
} from '@melee/protocol/country-code'
import type { Difficulty } from '@melee/protocol/difficulty'
import {
  type DatedTimelineEvent,
  datedTimelineEventSchema,
  TIMELINE_EVENTS_PER_ROUND,
  type TimelineEra,
  timelineEraOf,
  type TimelineTheme,
  timelineThemeSchema
} from '@melee/protocol/timeline'

import { dealEventsAt } from '@melee/core/timeline/deal'

import bank from './timeline-bank.json' with { type: 'json' }

/**
 * Written by hand for this game, in both languages at once: an event a family
 * table has heard of, dated to a year nobody argues about — a release by its
 * first anywhere. An event whose year is disputed, a game public one year and
 * finished the next, is left out rather than dated by a coin toss.
 */
const bankedEventSchema = datedTimelineEventSchema.extend({
  /**
   * The one country whose table knows or cares about it — the Veil law,
   * Mitterrand's election — `null` for an event any table has heard of,
   * wherever it happened. On every row, so whoever adds an event has to decide.
   */
  homeCountry: countryCodeSchema.nullable(),
  /**
   * Whether a child at the table has heard of it — Columbus, the Titanic, the
   * first Harry Potter — which is all an `easy` round deals. On every row, so
   * whoever adds an event has to decide.
   */
  knownToChildren: z.boolean(),
  /** What the event is about, which a host may narrow an evening to. */
  theme: timelineThemeSchema
})

type BankedTimelineEvent = DatedTimelineEvent & {
  homeCountry: CountryCode | null
  knownToChildren: boolean
  theme: TimelineTheme
}

/** Parsed on the first draw, like the quiz's bank, rather than on every cold start. */
let parsed: readonly BankedTimelineEvent[] | null = null

export const bankedTimelineEvents = (): readonly BankedTimelineEvent[] => {
  parsed ??= z
    .array(bankedEventSchema)
    .parse(bank)
    .map(({ homeCountry, id, knownToChildren, labels, theme, year }) => ({
      homeCountry,
      id,
      knownToChildren,
      labels,
      theme,
      year
    }))

  return parsed
}

export const playedTimelineEventId = (id: string): string => `timeline:${id}`

/**
 * A round's events, everyone's and the table's own country's, none the room
 * has been dealt, on the themes and in the eras the host chose; `null` once
 * the bank cannot deal a round.
 *
 * Once the themes and eras chosen are spent, the round is dealt from the
 * whole bank rather than refused: a narrow evening that runs long goes on, as
 * a level runs on past its own events.
 */
export const drawTimelineEvents = ({
  difficulty,
  eras,
  homeCountry,
  playedIds,
  themes
}: {
  difficulty: Difficulty
  eras: readonly TimelineEra[]
  homeCountry: CountryCode | null
  playedIds: ReadonlySet<string>
  themes: readonly TimelineTheme[]
}): DatedTimelineEvent[] | null => {
  const events = bankedTimelineEvents().filter(
    (event) => event.homeCountry === null || event.homeCountry === homeCountry
  )
  const playedEventIds = new Set(
    events
      .filter(({ id }) => playedIds.has(playedTimelineEventId(id)))
      .map(({ id }) => id)
  )
  const dealtFrom = (pool: readonly BankedTimelineEvent[]) =>
    dealEventsAt({
      count: TIMELINE_EVENTS_PER_ROUND,
      difficulty,
      events: pool,
      playedIds: playedEventIds
    })
  const chosen = events.filter(
    ({ theme, year }) =>
      themes.includes(theme) && eras.includes(timelineEraOf(year))
  )

  return (
    (dealtFrom(chosen) ?? dealtFrom(events))?.map(({ id, labels, year }) => ({
      id,
      labels,
      year
    })) ?? null
  )
}
