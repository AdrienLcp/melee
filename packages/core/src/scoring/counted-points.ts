import { POINT } from '@melee/protocol/scoring'

/**
 * What a round adds to a total: the whole printed points of what it paid. An
 * award keeps its thousandths, which rank the round to the millisecond; a
 * total that kept them too drifted from the figures the table adds up, and
 * 382 +94 read 477.
 */
export const countedPoints = (points: number): number =>
  Math.round(points / POINT) * POINT
