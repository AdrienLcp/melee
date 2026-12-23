import type React from 'react'

import type { ShelvedGame } from '@melee/protocol/game'

import { newTablePathFor } from '@/infrastructure/router/navigation'
import { ArrowIcon } from '@/presentation/components/icons'
import { Link } from '@/presentation/components/link'
import { TableOpener } from '@/presentation/components/table-ticket'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import './host-door.sass'

type HostDoorProps = {
  /** The games ticked on the shelf, which the door opens a table on. */
  ticked: readonly ShelvedGame[]
}

/**
 * The host's door, as the shelf's foot: a table on the games ticked above it,
 * counted on the press, or an empty lobby that chooses while the others join
 * when none is — which the press says too, so it never reads as the first
 * screen's door, whose table is ready to play. It sits under the shelf it acts on and is held to the bottom
 * of the screen while the shelf is on it, so the count it prints is never out
 * of sight of the ticks that make it.
 *
 * It asks nothing — the screen that opens a room is not a player, and a host
 * who plays takes a seat in the lobby, by name, like everyone else.
 */
export const HostDoor: React.FC<HostDoorProps> = ({ ticked }) => {
  const translate = useTranslate()

  return (
    <div className='host-door'>
      <div className='door-band'>
        <TableOpener opener='host-door'>
          {(onPressStart) => (
            <Link
              href={newTablePathFor({ door: 'lobby', games: ticked })}
              icon={<ArrowIcon />}
              onPressStart={onPressStart}
              size='large'
            >
              {translate('home.openWith', { count: ticked.length })}
            </Link>
          )}
        </TableOpener>
      </div>
    </div>
  )
}
