import type { AdminTable } from '@melee/protocol/admin'

/** Tables of one console a break shorter than this apart are one session. */
export const SESSION_BREAK_MS = 3_600_000

/** One device's tables played one after another, oldest first. */
export type AdminSession = {
  closedAt: number
  console: AdminTable['console']
  openedAt: number
  tables: AdminTable[]
}

/**
 * The tables grouped by the device that opened them, a break of an hour
 * starting a new session; a table with no device is a session of its own.
 * Newest session first.
 */
export const sessionsOf = (tables: readonly AdminTable[]): AdminSession[] => {
  const sessions: AdminSession[] = []
  const lastByConsole = new Map<string, AdminSession>()

  for (const table of tables.toSorted(
    (left, right) => left.openedAt - right.openedAt
  )) {
    const id = table.console?.id
    const last = id === undefined ? undefined : lastByConsole.get(id)

    if (
      last !== undefined &&
      table.openedAt - last.closedAt < SESSION_BREAK_MS
    ) {
      last.tables.push(table)
      last.closedAt = Math.max(last.closedAt, table.closedAt)
      continue
    }

    const session: AdminSession = {
      closedAt: table.closedAt,
      console: table.console,
      openedAt: table.openedAt,
      tables: [table]
    }

    sessions.push(session)

    if (id !== undefined) {
      lastByConsole.set(id, session)
    }
  }

  return sessions.toReversed()
}

/** The tables' highest seat count, where a session is read as how many played. */
export const peakSeatsOf = (tables: readonly AdminTable[]): number =>
  Math.max(0, ...tables.map(({ peakSeats }) => peakSeats))

/** How many rounds each game played, most first. */
export const gameCountsOf = (
  tables: readonly AdminTable[]
): { count: number; game: string }[] => {
  const counts = new Map<string, number>()

  for (const { game } of tables.flatMap(({ rounds }) => rounds)) {
    counts.set(game, (counts.get(game) ?? 0) + 1)
  }

  return [...counts]
    .map(([game, count]) => ({ count, game }))
    .toSorted((left, right) => right.count - left.count)
}
