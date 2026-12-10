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

/**
 * The running order a composer's cards play: their passes, in the cards'
 * order, as the entries they stand for.
 */
export const composedOrder = ({
  cards,
  tours
}: {
  /** The entries, in the order the cards are laid. */
  cards: readonly number[]
  /** The settings' `lineUpTours`, by entry. */
  tours: readonly number[]
}): number[] =>
  passesOf(cards.map((at) => tours[at] ?? 1)).flatMap((card) => {
    const at = cards[card]

    return at === undefined ? [] : [at]
  })

/**
 * The cards a composer lays out for an evening: its entries in the order their
 * first rows come, then every entry holding no row.
 */
export const cardsOfOrder = ({
  entries,
  order
}: {
  /** How many entries the line-up holds. */
  entries: number
  order: readonly (number | null)[]
}): number[] => {
  const placed = [
    ...new Set(
      order.filter((row): row is number => row !== null && row < entries)
    )
  ]

  return [
    ...placed,
    ...Array.from({ length: entries }, (_, at) => at).filter(
      (at) => !placed.includes(at)
    )
  ]
}
