import type React from 'react'

import type { RoomSettings } from '@melee/protocol/room'

import { isShelvedGame } from '@melee/core/room/shelved-game'

import { useTranslate } from '@/presentation/i18n/i18n-provider'
import { gameTaglineKey } from '@/presentation/i18n/translation'

import { SpineMark } from './spine-mark'

import './count-game.sass'

type CountGameProps = {
  /** What the screen calls the game the count opens, `null` where it has no name for it. */
  name: string | null
  /** The round being counted in. */
  round: { index: number }
  settings: Pick<RoomSettings, 'game' | 'lineUp'>
}

/**
 * The game a count opens, standing on it: its mark, its name and the line its
 * box pitches it with, so a table reads what it is about to play before the
 * first second is struck. Said before a table's first round and before every
 * round of an evening of several games, whose next one may be another; a
 * table on its fifth round of one game knows. A game no front door opens has
 * no line to say.
 */
export const CountGame: React.FC<CountGameProps> = ({
  name,
  round,
  settings
}) => {
  const translate = useTranslate()
  const game = settings.game?.kind ?? null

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
        <SpineMark game={game} />
        {name}
      </p>
      {isShelvedGame(game) && (
        <p className='line'>{translate(gameTaglineKey(game))}</p>
      )}
    </div>
  )
}
