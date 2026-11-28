import type React from 'react'

import type { GameKind } from '@melee/protocol/game'

import { useTranslate } from '@/presentation/i18n/i18n-provider'
import { gameNameKey } from '@/presentation/i18n/translation'

import { SpineMark } from './spine-mark'

import './games-legend.sass'

type GamesLegendProps = {
  /** The games the evening played, in the order each was first played. */
  kinds: readonly GameKind[]
}

/**
 * The games of the evening on one line, each mark beside its name, so the
 * room tells apart the marks the seats carry. The first thing the final board
 * gives up for room.
 */
export const GamesLegend: React.FC<GamesLegendProps> = ({ kinds }) => {
  const translate = useTranslate()

  if (kinds.length === 0) {
    return null
  }

  return (
    <ul
      aria-label={translate('round.bestPerGame.played')}
      className='games-legend'
    >
      {kinds.map((kind, at) => (
        <li key={kind} style={{ '--legend-at': at }}>
          <SpineMark game={kind} />
          {translate(gameNameKey(kind))}
        </li>
      ))}
    </ul>
  )
}
