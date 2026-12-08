import { DEFAULT_PUZZLES_ROUND_MS } from '@melee/protocol/puzzles'

/** What Casse-tête opened on during its trial, before the 05/12 table found it too long. */
const LENGTH_THE_TRIAL_OPENED_ON = 180_000

/**
 * Stored JSON with every Casse-tête kept at the trial's three minutes read on
 * today's minute: a host who played it then filed the old opening length, and
 * a ready-made evening would deal it back on every round. A length anybody
 * picked since is anything else, and kept.
 */
export const withPuzzlesOnTheMinute = (stored: unknown): unknown => {
  if (Array.isArray(stored)) {
    return stored.map(withPuzzlesOnTheMinute)
  }

  if (typeof stored !== 'object' || stored === null) {
    return stored
  }

  const record: Record<string, unknown> = Object.fromEntries(
    Object.entries(stored)
  )

  if (
    record.kind === 'puzzles' &&
    record.roundDurationMs === LENGTH_THE_TRIAL_OPENED_ON
  ) {
    return { ...record, roundDurationMs: DEFAULT_PUZZLES_ROUND_MS }
  }

  return Object.fromEntries(
    Object.entries(record).map(([key, value]) => [
      key,
      withPuzzlesOnTheMinute(value)
    ])
  )
}
