/**
 * A silent beat before a count's first second. The snapshot opening a count
 * crosses a server alarm, the network and a busy wall's main thread before the
 * speaker schedules its tones, and one landing after the "3" had begun dropped
 * it or crowded it into the "2". A count under a second strikes no "3, 2, 1"
 * to protect, so it takes none.
 */
export const COUNT_IN_LEAD_MS = 600

/** The shortest count a game opens on the first time a table plays it: its rule is on screen and has to be read. */
export const RULE_COUNTDOWN_MS = 8_000

/**
 * The seconds a round's count strikes: the room's, or long enough to read the
 * rule of a game this table has not played yet. A count under a second strikes
 * nothing, and is left alone.
 */
export const countdownMsOf = ({
  countdownMs,
  isFirstOfItsGame
}: {
  countdownMs: number
  isFirstOfItsGame: boolean
}): number =>
  isFirstOfItsGame && countdownMs >= 1_000
    ? Math.max(countdownMs, RULE_COUNTDOWN_MS)
    : countdownMs

/** How long the countdown phase lasts: the room's count, and its lead. */
export const countInMs = (countdownMs: number): number =>
  countdownMs >= 1_000 ? countdownMs + COUNT_IN_LEAD_MS : countdownMs
