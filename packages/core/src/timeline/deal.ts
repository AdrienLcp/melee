import type { Difficulty } from '@melee/protocol/difficulty'

import { shuffled } from '../helpers/random'

/**
 * The fewest years between any two events of one round. Closer than this and
 * ordering them is knowing two dates by heart rather than placing them on a
 * timeline, which is not the game a family table sat down to.
 */
export const MIN_YEARS_APART = 5

/**
 * The fewest years between two events of an `easy` round: a child orders
 * generations, not decades, and knows the Moon landing came after the
 * Titanic without knowing either year.
 */
export const EASY_MIN_YEARS_APART = 30

type Dated = { id: string; year: number }

const isFarEnoughFrom =
  ({
    chosen,
    minYearsApart
  }: {
    chosen: readonly Dated[]
    minYearsApart: number
  }) =>
  (candidate: Dated): boolean =>
    chosen.every(({ year }) => Math.abs(year - candidate.year) >= minYearsApart)

/**
 * `count` events nobody in the room has been dealt, each at least
 * `minYearsApart` from the others, in a shuffled order that says nothing of
 * the answer. `null` once the bank cannot deal that many any more.
 *
 * Greedy over a shuffle rather than a search: a bank spread over centuries
 * leaves plenty of room, and the draw stays as varied as the shuffle is.
 */
export const dealEvents = <TEvent extends Dated>({
  count,
  events,
  minYearsApart = MIN_YEARS_APART,
  playedIds
}: {
  count: number
  events: readonly TEvent[]
  minYearsApart?: number
  playedIds: ReadonlySet<string>
}): TEvent[] | null => {
  const chosen: TEvent[] = []

  for (const candidate of shuffled(
    events.filter(({ id }) => !playedIds.has(id))
  )) {
    if (chosen.length === count) {
      break
    }

    if (isFarEnoughFrom({ chosen, minYearsApart })(candidate)) {
      chosen.push(candidate)
    }
  }

  return chosen.length === count ? chosen : null
}

/** How many greedy draws a sparing deal weighs before keeping one. */
export const SPARING_DRAWS = 30

/**
 * A round like `dealEvents`', drawn `SPARING_DRAWS` times and kept where its
 * events sit in the busiest stretches of the bank. Thirty years apart, five
 * events span more than a century, so a child's round always reaches back to
 * the few dates a child knows before 1900; a greedy draw spends two or three
 * of them where one would have done, and the evening ends a dozen rounds
 * early with the recent decades barely touched. Each event costs one over the
 * number of unplayed events within `minYearsApart` of it, so a rare date is
 * dear and a crowded decade nearly free, and every draw is still a shuffle.
 */
export const dealEventsSparingly = <TEvent extends Dated>({
  count,
  events,
  minYearsApart,
  playedIds
}: {
  count: number
  events: readonly TEvent[]
  minYearsApart: number
  playedIds: ReadonlySet<string>
}): TEvent[] | null => {
  const unplayed = events.filter(({ id }) => !playedIds.has(id))
  const rarityOf = ({ year }: Dated): number =>
    1 /
    unplayed.filter((other) => Math.abs(other.year - year) < minYearsApart)
      .length
  let kept: { cost: number; events: TEvent[] } | null = null

  for (let draw = 0; draw < SPARING_DRAWS; draw += 1) {
    const dealt = dealEvents({
      count,
      events: unplayed,
      minYearsApart,
      playedIds: new Set()
    })

    if (dealt === null) {
      continue
    }

    const cost = dealt.reduce((total, event) => total + rarityOf(event), 0)

    if (kept === null || cost < kept.cost) {
      kept = { cost, events: dealt }
    }
  }

  return kept?.events ?? null
}

/**
 * The most years a `hard` round may span, first event to last. Five events
 * at least `MIN_YEARS_APART` inside one lifetime are ordered by knowing
 * them, where a round across five centuries is ordered by knowing which
 * century each belongs to.
 */
export const HARD_SPAN_YEARS = 50

/**
 * A round like `dealEvents`', every event inside `HARD_SPAN_YEARS` of the
 * earliest: each unplayed event in turn, in a shuffled order, opens a window
 * the round is dealt from, so a sparse era is tried and passed over rather
 * than stalling the deal. `null` once no window holds that many apart.
 */
export const dealEventsClose = <TEvent extends Dated>({
  count,
  events,
  playedIds
}: {
  count: number
  events: readonly TEvent[]
  playedIds: ReadonlySet<string>
}): TEvent[] | null => {
  const unplayed = events.filter(({ id }) => !playedIds.has(id))

  for (const first of shuffled(unplayed)) {
    const dealt = dealEvents({
      count,
      events: unplayed.filter(
        ({ year }) => year >= first.year && year - first.year <= HARD_SPAN_YEARS
      ),
      playedIds: new Set()
    })

    if (dealt !== null) {
      return dealt
    }
  }

  return null
}

/**
 * A round at the room's level, which never stalls a deal the bank could
 * serve: each level falls back to the next looser draw once its own runs out.
 *
 * - `easy` deals the events a child has heard of, thirty years apart and
 *   sparingly; then any event thirty years apart; then the usual spacing.
 * - `mixed` deals the whole bank at the usual spacing, as the game always has.
 * - `hard` deals the events a child has not heard of, inside one lifetime;
 *   then any event inside one; then the usual spacing. Until 14 December 2026
 *   it dealt what `mixed` does, and the level the host chose changed nothing.
 */
export const dealEventsAt = <
  TEvent extends Dated & { knownToChildren: boolean }
>({
  count,
  difficulty,
  events,
  playedIds
}: {
  count: number
  difficulty: Difficulty
  events: readonly TEvent[]
  playedIds: ReadonlySet<string>
}): TEvent[] | null => {
  switch (difficulty) {
    case 'easy':
      return (
        dealEventsSparingly({
          count,
          events: events.filter(({ knownToChildren }) => knownToChildren),
          minYearsApart: EASY_MIN_YEARS_APART,
          playedIds
        }) ??
        dealEvents({
          count,
          events,
          minYearsApart: EASY_MIN_YEARS_APART,
          playedIds
        }) ??
        dealEvents({ count, events, playedIds })
      )
    case 'hard':
      return (
        dealEventsClose({
          count,
          events: events.filter(({ knownToChildren }) => !knownToChildren),
          playedIds
        }) ??
        dealEventsClose({ count, events, playedIds }) ??
        dealEvents({ count, events, playedIds })
      )
    case 'mixed':
      return dealEvents({ count, events, playedIds })
  }
}

export const earliestFirst = <TEvent extends Dated>(
  events: readonly TEvent[]
): TEvent[] => events.toSorted((one, other) => one.year - other.year)

/**
 * A round of a deck the table wrote: `count` of its events by distinct years
 * alone — the table knows its own dates, and two births two years apart are
 * the deck. Once fewer than `count` are left unplayed, the round deals them
 * all and fills up with events the room already ordered, so every date the
 * table brought plays and the bank's never mix with it. `null` once every
 * event has been dealt, when the bank takes over.
 */
export const dealDeckEvents = <TEvent extends Dated>({
  count,
  events,
  playedIds
}: {
  count: number
  events: readonly TEvent[]
  playedIds: ReadonlySet<string>
}): TEvent[] | null => {
  const unplayed = events.filter(({ id }) => !playedIds.has(id))

  if (unplayed.length === 0) {
    return null
  }

  if (unplayed.length >= count) {
    return dealEvents({ count, events: unplayed, minYearsApart: 1, playedIds })
  }

  const filler = dealEvents({
    count: count - unplayed.length,
    events: events.filter(({ id }) => playedIds.has(id)),
    minYearsApart: 1,
    playedIds: new Set()
  })

  return filler === null ? null : [...unplayed, ...filler]
}
