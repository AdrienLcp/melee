import type React from 'react'

import type { RoomSettings, RoundView } from '@melee/protocol/room'

import { useTranslate } from '@/presentation/i18n/i18n-provider'
import { howToKey } from '@/presentation/i18n/translation'

import { SpineMark } from './spine-mark'

import './count-game.sass'

type CountGameProps = {
  /** What the screen calls the game the count opens, `null` where it has no name for it. */
  name: string | null
  /** The round being counted in. */
  round: Pick<RoundView, 'answerMode' | 'index'>
  settings: Pick<RoomSettings, 'game' | 'lineUp'>
}

/**
 * The game a count opens, standing on it: its mark, its name and what to do in
 * it, so a table reads how it is played before the round is on it. Said before a table's first round and before every
 * round of an evening of several games, whose next one may be another; a
 * table on its fifth round of one game knows.
 */
export const CountGame: React.FC<CountGameProps> = ({
  name,
  round,
  settings
}) => {
  const translate = useTranslate()
  const { game } = settings

  if (
    game === null ||
    name === null ||
    (round.index > 1 && settings.lineUp.length < 2)
  ) {
    return null
  }

  return (
    <div className='count-game'>
      <p className='name'>
        <SpineMark game={game.kind} />
        {name}
      </p>
      <p className='line'>
        {translate(howToKey({ answerMode: round.answerMode, game }))}
      </p>
    </div>
  )
}
