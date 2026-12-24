import { classNames } from '@adrienlcp/react'
import type React from 'react'

import type { GameSettings } from '@melee/protocol/game'

import { useTranslate } from '@/presentation/i18n/i18n-provider'
import {
  type PlayedRound,
  usePlayedRoundName
} from '@/presentation/i18n/line-up-entry-names'

import { SectionHeading } from './section-heading'
import { SpineMark } from './spine-mark'

import './this-round-heading.sass'

type ThisRoundHeadingProps = {
  /** Printed at the rule's far end: what the round paid the seat this screen holds. */
  aside?: React.ReactNode
  className?: string
  /**
   * The screen already names the game at its head (`RoundGame`), so the
   * heading reads *This round* instead of saying it twice.
   */
  isGameNamedAbove?: boolean
  /** The room's line-up, which names the entry the round was opened from. */
  lineUp: readonly GameSettings[]
  round: PlayedRound
}

/**
 * The round's block on every reveal, headed by what was just played: in a
 * line-up, where the next round may be another game, its glyph on the game's
 * spine and the entry's name — *Blind test · 70s* — and *This round* in a room
 * of one entry, which knows what it is playing, or on a screen whose header
 * already names it. A blind test's credits Deezer at the rule's end, as its
 * terms ask of every screen showing what it serves (`docs/deezer-terms.md`).
 */
export const ThisRoundHeading: React.FC<ThisRoundHeadingProps> = ({
  aside,
  className,
  isGameNamedAbove = false,
  lineUp,
  round
}) => {
  const translate = useTranslate()
  const playedName = usePlayedRoundName({ lineUp, round })
  const name = isGameNamedAbove ? null : playedName
  const { kind } = round.content

  return (
    <SectionHeading
      aside={
        kind === 'blindtest' ? (
          <>
            <span className='music-credit'>
              {translate('blindtest.deezerCredit')}
            </span>
            {aside}
          </>
        ) : (
          aside
        )
      }
      className={classNames('this-round-heading', className)}
    >
      {name === null ? (
        translate('round.thisRound')
      ) : (
        <>
          <SpineMark game={kind} />
          {name}
        </>
      )}
    </SectionHeading>
  )
}
