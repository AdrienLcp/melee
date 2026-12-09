import type React from 'react'
import { useRef } from 'react'

import type { PlayerId } from '@melee/protocol/identifiers'
import type { PublicPlayer, RoundView } from '@melee/protocol/room'

import { RUSH_MIN_SEATS_FOR_LAST_IN } from '@melee/core/rush/pot'
import type { ClockEstimate } from '@melee/core/time/clock-sync'

import { RushPot } from '@/features/player/rush-pot'
import { rushContent } from '@/helpers/round-content'
import { rushSeatsOf } from '@/helpers/rush-seats'
import { shownPoints } from '@/helpers/shown-points'
import { Pawn } from '@/presentation/components/pawn'
import { useRowsTravel } from '@/presentation/components/use-rows-travel'
import { useTranslate } from '@/presentation/i18n/i18n-provider'
import { useRushPot } from '@/presentation/theme/use-rush-pot'

import './rush-table.sass'

/** Past this many seats each side of the jar lists them in two columns. */
const MOST_SEATS_IN_ONE_COLUMN = 12

type RushTableProps = {
  clock: ClockEstimate | null
  players: readonly PublicPlayer[]
  round: RoundView
  /** The seat this screen plays for, underlined; `null` on a wall. */
  youId: PlayerId | null
}

/**
 * The room's view of the climb: the seats still in on the left, the jar in
 * the middle, the seats that took on the right, each with what it took on a
 * token. A seat that takes travels across, over the jar, to the end of the
 * line on the right: one list laid out on one grid, so the travel is the
 * seat's own piece moving rather than one row leaving and another arriving.
 *
 * Every seat keeps a place of its own on a grid as tall as the whole roster,
 * so the wall never scrolls and nothing below the jar moves as seats leave.
 */
export const RushTable: React.FC<RushTableProps> = ({
  clock,
  players,
  round,
  youId
}) => {
  const translate = useTranslate()
  const list = useRef<HTMLDivElement>(null)
  const content = rushContent(round)
  const pot = useRushPot({
    climbMs: content?.climbMs ?? 1,
    climbsFrom: content?.climbsFrom ?? null,
    clock
  })
  const seats =
    content === null
      ? []
      : rushSeatsOf({
          content,
          duelSeatIds: round.duel?.seatIds ?? null,
          openedWith: round.openedWithPlayerIds,
          players
        })
  const takenOrder = (content?.takes ?? []).map((take) => take.playerId)
  const stillIn = seats.filter((seat) => seat.take === null)
  const taken = seats
    .filter((seat) => seat.take !== null)
    .toSorted(
      (one, other) =>
        takenOrder.indexOf(one.player.id) - takenOrder.indexOf(other.player.id)
    )
  const columns = seats.length > MOST_SEATS_IN_ONE_COLUMN ? 2 : 1
  const isLastTwo =
    stillIn.length === 2 && seats.length >= RUSH_MIN_SEATS_FOR_LAST_IN

  useRowsTravel({
    isOrderedByStyle: true,
    list,
    order: takenOrder.join(' '),
    pace: 'gather'
  })

  if (content === null) {
    return null
  }

  const placeOf = (index: number, side: 'in' | 'taken') => ({
    '--column': (side === 'in' ? 1 : columns + 2) + (index % columns),
    '--row': 2 + Math.floor(index / columns)
  })

  return (
    <section
      aria-label={translate('rush.name')}
      className='rush-table'
      data-two-columns={columns === 2 || undefined}
      style={{
        '--columns': columns,
        '--rows': Math.max(1, Math.ceil(seats.length / columns))
      }}
    >
      <p className='rule'>{translate('rush.rule')}</p>
      <div className='seats' ref={list}>
        <i aria-hidden='true' className='well' data-side='in' />
        <i aria-hidden='true' className='well' data-side='taken' />
        <h3 className='side-head' data-side='in'>
          {translate('rush.stillIn')}
          <b className='side-count'>{stillIn.length}</b>
        </h3>
        <h3 className='side-head' data-side='taken'>
          {translate('rush.taken')}
          <b className='side-count'>{taken.length || ''}</b>
        </h3>
        <p className='nobody' data-shown={taken.length === 0 || undefined}>
          {translate('rush.nobodyYet')}
        </p>
        <div className='middle'>
          <RushPot points={pot ?? 0} />
          <p
            className='warning'
            data-alert={isLastTwo || undefined}
            role='status'
          >
            {isLastTwo
              ? translate('rush.twoLeftRoom')
              : translate('rush.seatsIn', {
                  count: stillIn.length,
                  total: seats.length
                })}
          </p>
        </div>
        {[
          ...stillIn.map((seat, index) => ({
            ...seat,
            place: placeOf(index, 'in')
          })),
          ...taken.map((seat, index) => ({
            ...seat,
            place: placeOf(index, 'taken')
          }))
        ]
          .toSorted((one, other) => one.seat - other.seat)
          .map(({ place, player, seat, take }) => (
            <div
              className='seat'
              data-key={player.id}
              data-taken={take !== null || undefined}
              data-you={player.id === youId || undefined}
              key={player.id}
              style={place}
            >
              <Pawn seat={seat} />
              <span className='name'>{player.nickname}</span>
              <b className='token'>
                {take === null ? '' : shownPoints(take.points)}
              </b>
            </div>
          ))}
      </div>
    </section>
  )
}
