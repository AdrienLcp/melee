import type { GameSettings } from '@melee/protocol/game'

/** How many rows each entry of `lineUp` is owed, 1 where `tours` is short. */
export const toursOf = ({
  lineUp,
  tours
}: {
  lineUp: readonly GameSettings[]
  tours: readonly number[]
}): number[] => lineUp.map((_entry, at) => tours[at] ?? 1)

/** Whether there are no more counts than entries. */
export const toursHold = ({
  lineUp,
  tours
}: {
  lineUp: readonly GameSettings[]
  tours: readonly number[]
}): boolean => tours.length <= lineUp.length

/**
 * The rows with every entry's past its count dropped, counted from the first:
 * what the host planned, without the rounds drawn after it.
 */
export const rowsWithinTours = ({
  rows,
  tours
}: {
  rows: readonly number[]
  tours: readonly number[]
}): number[] => {
  const seen = new Map<number, number>()

  return rows.filter((row) => {
    const count = (seen.get(row) ?? 0) + 1

    seen.set(row, count)

    return count <= (tours[row] ?? 1)
  })
}

/**
 * The passes a composer's entries play in: every entry top to bottom, then
 * every entry on two passes or more, and so on — which spaces a game's rounds
 * with no draw.
 */
export const passesOf = (tours: readonly number[]): number[] =>
  Array.from({ length: Math.max(0, ...tours) }, (_, pass) =>
    tours.flatMap((count, at) => (count > pass ? [at] : []))
  ).flat()
