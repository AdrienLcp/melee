import type React from 'react'

import type { HostRoomView } from '@melee/protocol/room'

import { seatCapOf } from '@melee/core/room/board-waves'

import { GameIcon } from '@/presentation/components/icons'
import { useTranslate } from '@/presentation/i18n/i18n-provider'
import { useNextRoundName } from '@/presentation/i18n/line-up-entry-names'

import { EveningStamp } from './evening-stamp'
import { isLastRound } from './is-last-round'

import './next-round-card.sass'

type NextRoundCardProps = {
  /** What the host presses to go on: the reveal's actions. */
  children: React.ReactNode
  view: HostRoomView
}

/**
 * The round after the one on screen, on the podium, at the reveal: named,
 * stamped next, and holding the presses that open it — so the card the room
 * just read stays a result, and what comes next is read where it is listed.
 */
export const NextRoundCard: React.FC<NextRoundCardProps> = ({
  children,
  view
}) => {
  const translate = useTranslate()
  const { lineUp, lineUpAt } = view.settings
  const name = useNextRoundName(view.settings)
  const game = lineUpAt === null ? undefined : lineUp[lineUpAt]?.kind
  // The next press ends the game rather than opening a round: nothing to name.
  const isEveningOver = isLastRound(view)
  // A game whose board seats fewer than the room says so before it opens,
  // never during one: the board names its table there.
  const seatCap = game === undefined ? null : seatCapOf(game)
  const outgrows = seatCap !== null && view.players.length > seatCap

  return (
    <section
      className='next-round-card'
      style={
        game === undefined ? undefined : { '--spine': `var(--spine-${game})` }
      }
    >
      {!isEveningOver && game !== undefined && name !== null && (
        <div className='headline'>
          <h3>
            <GameIcon game={game} />
            {translate('host.evening.roundNamed', {
              name,
              number: (view.round?.index ?? 0) + 1
            })}
          </h3>
          <EveningStamp kind='next' played={0} />
        </div>
      )}
      {!isEveningOver && outgrows && seatCap !== null && (
        <p className='seat-cap'>
          {translate('host.seatCap.warning', {
            cap: seatCap,
            seats: view.players.length
          })}
        </p>
      )}
      {children}
    </section>
  )
}
