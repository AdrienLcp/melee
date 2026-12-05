import type React from 'react'

import type { Stake } from '@melee/protocol/room'

import { useTranslate } from '@/presentation/i18n/i18n-provider'

import './stake-mark.sass'

/**
 * The help each stake takes, drawn the way the tiles are: the duo's two
 * shapes, the square's four, and cash's empty field with its caret — nothing
 * to pick, a line to type.
 */
const DRAWINGS: Record<Stake, React.ReactNode> = {
  cash: (
    <>
      <rect className='field' height='12' rx='2.5' width='20' x='2' y='6' />
      <path className='caret' d='M8 9v6' />
    </>
  ),
  duo: (
    <>
      <circle cx='6.5' cy='12' r='4.5' />
      <path d='M17.5 7.2 22.5 16.5h-10z' />
    </>
  ),
  square: (
    <>
      <circle cx='6.5' cy='6.5' r='4' />
      <path d='M17.5 2.5 21.8 10.2h-8.6z' />
      <rect height='7.6' rx='1' width='7.6' x='2.7' y='13.7' />
      <path d='M17.5 13 21.6 17.5 17.5 22 13.4 17.5z' />
    </>
  )
}

type StakeMarkProps = {
  /** Which help it draws. */
  stake: Stake
  /** Named for the reader when nothing beside it says the stake; hidden where a word does. */
  isNamed?: boolean
}

/**
 * A stake as a mark, one shape for every screen — the seat's press, a pawn on
 * the wall, a row of the reveal — so a table learns it once, on its own press.
 */
export const StakeMark: React.FC<StakeMarkProps> = ({
  isNamed = true,
  stake
}) => {
  const translate = useTranslate()

  return (
    <svg
      aria-hidden={isNamed ? undefined : 'true'}
      aria-label={isNamed ? translate(`round.stake.${stake}`) : undefined}
      className='stake-mark'
      data-stake={stake}
      focusable='false'
      role={isNamed ? 'img' : undefined}
      viewBox='0 0 24 24'
    >
      {DRAWINGS[stake]}
    </svg>
  )
}
