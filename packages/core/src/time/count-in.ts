/**
 * A silent beat before a count's first second. The snapshot opening a count
 * crosses a server alarm, the network and a busy wall's main thread before the
 * speaker schedules its tones, and one landing after the "3" had begun dropped
 * it or crowded it into the "2". A count under a second strikes no "3, 2, 1"
 * to protect, so it takes none.
 */
export const COUNT_IN_LEAD_MS = 600

/** How long the countdown phase lasts: the room's count, and its lead. */
export const countInMs = (countdownMs: number): number =>
  countdownMs >= 1_000 ? countdownMs + COUNT_IN_LEAD_MS : countdownMs
