import type { Stake } from '@melee/protocol/room'
import { MOST_A_ROUND_PAYS } from '@melee/protocol/scoring'
import type { Verdict } from '@melee/protocol/scoring'

import { isPerfectPay } from './perfect-pay'
import type { ClockedPay } from './speed-bonus'

/**
 * What a right answer keeps of its pay in a `staked` round, by how much help
 * the seat took. At 0.4 the duo is the right blind guess — half of 40 against
 * a quarter of 60 — the square is for a seat that will know it when it sees
 * it, and cash for one that can say it unprompted.
 */
export const STAKE_SHARES: Record<Stake, number> = {
  cash: 1,
  duo: 0.4,
  square: 0.6
}

/**
 * A staked answer's pay: graded and clocked as any other, then cut to its
 * stake's share. After the clock rather than before, because a right square
 * fed in as 60 earned would read as imperfect and never race; the three bands
 * do not overlap, so racing inside one inverts nothing.
 */
export const stakedPay = ({
  clocked,
  stake
}: {
  clocked: ClockedPay
  stake: Stake
}): ClockedPay => {
  const share = STAKE_SHARES[stake]

  return {
    points: Math.round(clocked.points * share),
    speedBonus: Math.round(clocked.speedBonus * share)
  }
}

/**
 * What a staked answer is paid as. A blind test cash line holding one half is
 * paid as a right square: the artist alone is often what wins the square, by
 * crossing out the three others, so the same knowledge never pays less for
 * having dared cash.
 */
export const stakePaidAs = ({
  earned,
  stake,
  verdict
}: {
  earned: number
  stake: Stake
  verdict: Verdict
}): { earned: number; stake: Stake } =>
  stake === 'cash' &&
  verdict.kind === 'halves' &&
  verdict.titleCorrect !== verdict.artistCorrect
    ? { earned: MOST_A_ROUND_PAYS, stake: 'square' }
    : { earned, stake }

/** The board's top step is for a right answer said unprompted, never a pick between two. */
export const isPerfectStake = ({
  earned,
  stake
}: {
  earned: number
  stake: Stake
}): boolean => stake === 'cash' && isPerfectPay(earned)
