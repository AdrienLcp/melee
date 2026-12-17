import type { OrderVerdict } from '@melee/protocol/scoring'

import { thirdsOfARound } from '../scoring/round-share'

type OrderTier = { points: number; withinSwappedPairs: number }

/**
 * What an order earns by how many pairs it puts the wrong way round. Data
 * rather than a formula, like the map's distances, because it is a table's
 * sense of "nearly": the whole order is the whole round, one
 * neighbour swapped still pays, and a shuffle that happens to get half the
 * pairs right pays nothing — five events dealt at random already average five.
 */
export const ORDER_TIERS = [
  { points: thirdsOfARound(3), withinSwappedPairs: 0 },
  { points: thirdsOfARound(2), withinSwappedPairs: 1 },
  { points: thirdsOfARound(1), withinSwappedPairs: 2 }
] satisfies readonly OrderTier[]

/** What an order this far from the true one earns, before the clock takes its share. */
export const pointsForOrder = ({
  swappedPairs
}: Pick<OrderVerdict, 'swappedPairs'>): number =>
  ORDER_TIERS.find(
    ({ withinSwappedPairs }: OrderTier) => swappedPairs <= withinSwappedPairs
  )?.points ?? 0

export const isPerfectOrder = ({
  swappedPairs
}: Pick<OrderVerdict, 'swappedPairs'>): boolean => swappedPairs === 0

/**
 * The pairs of `sent` that `trueOrder` has the other way round, each as the
 * two ids in the order `sent` put them, or `null` when `sent` is not the same
 * events once each — a frame that is not an answer to this round.
 */
export const swapsOf = <TId>({
  sent,
  trueOrder
}: {
  sent: readonly TId[]
  trueOrder: readonly TId[]
}): (readonly [TId, TId])[] | null => {
  const rankOf = new Map(trueOrder.map((id, rank) => [id, rank]))

  if (
    sent.length !== trueOrder.length ||
    new Set(sent).size !== sent.length ||
    sent.some((id) => !rankOf.has(id))
  ) {
    return null
  }

  return sent.flatMap((id, index) =>
    sent
      .slice(index + 1)
      .filter((later) => (rankOf.get(id) ?? 0) > (rankOf.get(later) ?? 0))
      .map((later) => [id, later] as const)
  )
}

/** How many pairs of `sent` are the wrong way round: what an order is paid on, and what its reveal draws. */
export const swappedPairsOf = <TId>(order: {
  sent: readonly TId[]
  trueOrder: readonly TId[]
}): number | null => swapsOf(order)?.length ?? null
