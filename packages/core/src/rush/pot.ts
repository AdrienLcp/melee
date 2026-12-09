import { MOST_A_ROUND_PAYS, POINT } from '@melee/protocol/scoring'

import { randomIntBetween } from '../helpers/random'

/**
 * How long the pot takes to climb from nothing to the whole round. Twenty-five
 * seconds: long enough that the table watches it and talks, short enough that
 * nobody looks away before it bursts.
 */
export const RUSH_CLIMB_MS = 25_000

/**
 * How the pot climbs: its share of the round is the share of the climb run,
 * raised to this. Two is slow, then faster — the first seconds pay so little
 * that taking there is giving up, and the last ones race.
 */
export const RUSH_CURVE_EXPONENT = 2

/**
 * The lowest the burst is drawn at, in `POINT`s. Ten printed points, so a
 * round always runs the eight seconds a table needs to see the pot move before
 * it can burst.
 */
export const RUSH_BURST_FLOOR = 10 * POINT

/**
 * What the pot holds `climbedMs` into the climb, in `POINT`s: nothing before
 * it starts, the whole round once it has run. Rounded once, on a board
 * counted in `POINT`s, so two takes a few milliseconds apart are paid apart.
 * Every screen draws the pot from this and the server pays a take from it:
 * one curve, so the number a seat saw is the number it is paid.
 */
export const potAt = ({
  climbMs,
  climbedMs
}: {
  climbMs: number
  climbedMs: number
}): number => {
  const share = Math.min(Math.max(climbedMs / climbMs, 0), 1)

  return Math.round(MOST_A_ROUND_PAYS * share ** RUSH_CURVE_EXPONENT)
}

/**
 * How far into the climb the pot bursts: the first millisecond it holds the
 * burst or more. A take stamped there or later is a seat still in.
 */
export const burstsAfterMs = ({
  burst,
  climbMs
}: {
  burst: number
  climbMs: number
}): number => {
  const share = (burst / MOST_A_ROUND_PAYS) ** (1 / RUSH_CURVE_EXPONENT)
  const estimate = Math.ceil(climbMs * share)

  // The root is a float: step back while the millisecond before it already
  // holds the burst, so `potAt` and this agree to the millisecond.
  let afterMs = estimate

  while (afterMs > 0 && potAt({ climbedMs: afterMs - 1, climbMs }) >= burst) {
    afterMs -= 1
  }

  while (potAt({ climbedMs: afterMs, climbMs }) < burst) {
    afterMs += 1
  }

  return afterMs
}

/**
 * Where the pot bursts, in `POINT`s, drawn as the round opens: uniform between
 * the floor and the whole round, so no stretch of the climb is safe. It is the
 * round's answer, and leaves the server only with the reveal.
 */
export const drawBurst = (): number =>
  randomIntBetween(RUSH_BURST_FLOOR, MOST_A_ROUND_PAYS)

/**
 * The fewest seats a round waits for before the last one in is left with
 * nothing. Below it the survivor rides the pot on to a take or the burst: at
 * two seats the rule would leave the second no decision at all, the game being
 * who presses first.
 */
export const RUSH_MIN_SEATS_FOR_LAST_IN = 3

/**
 * The one seat still in once every other seat the round waits for has taken,
 * and `null` while two or more are still in, or for a round of fewer than
 * `RUSH_MIN_SEATS_FOR_LAST_IN` seats, whose survivor plays against the burst.
 * That seat gets nothing, and the round ends on it rather than waiting for the
 * burst.
 */
export const lastSeatIn = <TSeat>({
  expected,
  taken
}: {
  expected: readonly TSeat[]
  taken: ReadonlySet<TSeat>
}): TSeat | null => {
  if (expected.length < RUSH_MIN_SEATS_FOR_LAST_IN) {
    return null
  }

  const stillIn = expected.filter((seat) => !taken.has(seat))

  return stillIn.length === 1 ? (stillIn[0] ?? null) : null
}
