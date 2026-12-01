import type React from 'react'

import { useTranslate } from '@/presentation/i18n/i18n-provider'

import './track-rule.sass'

type TrackRuleProps = {
  className: string
  /** Whether the room pays for speed, the only thing that lets the clock walk a pawn. */
  paysForSpeed: boolean
}

/**
 * How a round walks the pawns on a track: the answer's three cases, then the
 * case the clearly quickest of the perfect answers walks further — or, in a
 * room that does not pay for speed, that the clock never counts. The clock's
 * sentence is keyed on the setting, so turning it fades the new one in.
 */
export const TrackRule: React.FC<TrackRuleProps> = ({
  className,
  paysForSpeed
}) => {
  const translate = useTranslate()

  return (
    <p className={className}>
      {translate('board.rule.answer')}{' '}
      <span className='clock-rule' key={String(paysForSpeed)}>
        {translate(paysForSpeed ? 'board.rule.quickest' : 'board.rule.noClock')}
      </span>
    </p>
  )
}
