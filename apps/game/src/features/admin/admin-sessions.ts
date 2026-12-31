import { type PlayedTable, playedSpanOf } from '@melee/core/ledger/tables'

/** Tables of one console a break shorter than this apart are one session. */
export const SESSION_BREAK_MS = 3_600_000

/** One device's tables played one after another, oldest first. */
export type AdminSession = {
  console: PlayedTable['console']
  openedAt: number
  /** When its last results went up: a table outlives its last screen by an hour, so its closing says nothing of the play. */
  playedUntil: number
  tables: PlayedTable[]
}

/** Each device numbered from 1 in the order it first opened a table of the period. */
export const consoleNumbersOf = (
  tables: readonly PlayedTable[]
): Map<string, number> => {
  const numbers = new Map<string, number>()

  for (const table of tables.toSorted(
    (left, right) => left.openedAt - right.openedAt
  )) {
    if (table.console !== null && !numbers.has(table.console.id)) {
      numbers.set(table.console.id, numbers.size + 1)
    }
  }

  return numbers
}

/**
 * The tables grouped by the device that opened them, a break of an hour
 * starting a new session; a table with no device is a session of its own.
 * Newest session first.
 */
export const sessionsOf = (tables: readonly PlayedTable[]): AdminSession[] => {
  const sessions: AdminSession[] = []
  const lastByConsole = new Map<string, AdminSession>()

  for (const table of tables.toSorted(
    (left, right) => left.openedAt - right.openedAt
  )) {
    const id = table.console?.id
    const last = id === undefined ? undefined : lastByConsole.get(id)

    if (
      last !== undefined &&
      table.openedAt - last.playedUntil < SESSION_BREAK_MS
    ) {
      last.tables.push(table)
      last.playedUntil = Math.max(last.playedUntil, playedSpanOf(table).to)
      continue
    }

    const session: AdminSession = {
      console: table.console,
      openedAt: table.openedAt,
      playedUntil: playedSpanOf(table).to,
      tables: [table]
    }

    sessions.push(session)

    if (id !== undefined) {
      lastByConsole.set(id, session)
    }
  }

  return sessions.toReversed()
}

/** The cities a session's tables were opened from, each once; none once they are forgotten. */
export const citiesOf = (tables: readonly PlayedTable[]): string[] => [
  ...new Set(tables.flatMap(({ city }) => (city === null ? [] : [city])))
]

/** The tables' highest seat count, where a session is read as how many played. */
export const peakSeatsOf = (tables: readonly PlayedTable[]): number =>
  Math.max(0, ...tables.map(({ peakSeats }) => peakSeats))

/** How many rounds each game played, most first. */
export const gameCountsOf = (
  tables: readonly PlayedTable[]
): { count: number; game: string }[] => {
  const counts = new Map<string, number>()

  for (const { game } of tables.flatMap(({ rounds }) => rounds)) {
    counts.set(game, (counts.get(game) ?? 0) + 1)
  }

  return [...counts]
    .map(([game, count]) => ({ count, game }))
    .toSorted((left, right) => right.count - left.count)
}
