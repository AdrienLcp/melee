import type React from 'react'

import type { ShelvedGame } from '@melee/protocol/game'

import { newTablePathFor } from '@/infrastructure/router/navigation'
import { ArrowIcon } from '@/presentation/components/icons'
import { Link } from '@/presentation/components/link'
import { TableOpener } from '@/presentation/components/table-ticket'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import './game-doors.sass'

type GameDoorsProps = {
  game: ShelvedGame
}

/**
 * The one way into a game from its own page: a table opened on it. The name
 * the table calls the host is asked in the room, by the console's seat form
 * and the menu, so nothing here asks for one.
 */
export const GameDoors: React.FC<GameDoorsProps> = ({ game }) => {
  const translate = useTranslate()

  return (
    <div className='game-doors'>
      <TableOpener opener={`game-${game}`}>
        {(onPressStart) => (
          <Link
            href={newTablePathFor({ door: 'game', game })}
            icon={<ArrowIcon />}
            onPressStart={onPressStart}
            size='large'
          >
            {translate('join.host.action')}
          </Link>
        )}
      </TableOpener>
    </div>
  )
}
