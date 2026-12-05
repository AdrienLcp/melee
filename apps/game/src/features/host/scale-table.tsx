import type React from 'react'

import type { PlayerId } from '@melee/protocol/identifiers'
import type { PublicPlayer, RoundView } from '@melee/protocol/room'

import { scaleContent } from '@/helpers/round-content'
import { CheckIcon } from '@/presentation/components/icons'
import { Pawn } from '@/presentation/components/pawn'
import { ScaleFigureCard } from '@/presentation/components/scale-figure-card'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import './scale-table.sass'

/** Past this many seats the list takes two columns. */
const MOST_SEATS_IN_ONE_COLUMN = 8

type ScaleTableProps = {
  players: readonly PublicPlayer[]
  /** The round's clock, drawn over the rule so the room sees the time run out. */
  roundClock: React.ReactNode
  round: RoundView
  /** The seat this screen plays for, underlined; `null` on a wall. */
  youId: PlayerId | null
}

/**
 * The room's view while every seat resizes: the pair on two cards, never to
 * scale, since the sizes are the answer, and each seat the round waits for,
 * still adjusting or locked in.
 */
export const ScaleTable: React.FC<ScaleTableProps> = ({
  players,
  round,
  roundClock,
  youId
}) => {
  const translate = useTranslate()
  const content = scaleContent(round)

  if (content === null) {
    return null
  }

  const sentIds = new Set(round.answers.map((answer) => answer.playerId))
  const seats = players.flatMap((player, seat) =>
    (round.openedWithPlayerIds?.includes(player.id) ?? false)
      ? [{ player, seat }]
      : []
  )
  const columns = seats.length > MOST_SEATS_IN_ONE_COLUMN ? 2 : 1

  return (
    <section
      aria-label={translate('scale.name')}
      className='scale-table'
      style={{
        '--columns': columns,
        '--rows': Math.max(1, Math.ceil(seats.length / columns))
      }}
    >
      <header className='table-head'>
        {roundClock}
        <p className='rule'>{translate('scale.tableRule')}</p>
      </header>
      <div className='pair'>
        <ScaleFigureCard figure={content.reference} />
        <ScaleFigureCard
          figure={content.target}
          note={translate('scale.notToScale')}
        />
      </div>
      <aside className='seats'>
        <p className='count' role='status'>
          {translate('scale.sentCount', {
            count: sentIds.size,
            total: seats.length
          })}
        </p>
        <ol className='list'>
          {seats.map(({ player, seat }) => (
            <li
              className='seat'
              data-sent={sentIds.has(player.id) || undefined}
              data-you={player.id === youId || undefined}
              key={player.id}
            >
              <Pawn seat={seat} />
              <span className='name'>{player.nickname}</span>
              <span className='tag'>
                <span className='adjusting'>
                  {translate('scale.adjusting')}
                </span>
                <span className='answered'>
                  <CheckIcon />
                  {translate('scale.answered')}
                </span>
              </span>
            </li>
          ))}
        </ol>
      </aside>
    </section>
  )
}
