import type React from 'react'

import type { PublicPlayer, RoundView } from '@melee/protocol/room'
import { MOST_A_ROUND_PAYS, POINT } from '@melee/protocol/scoring'

import { rushContent } from '@/helpers/round-content'
import {
  type RushSeatState,
  rushMarkLevelsOf,
  rushSeatsOf
} from '@/helpers/rush-seats'
import { shownPoints } from '@/helpers/shown-points'
import { Pawn } from '@/presentation/components/pawn'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import './rush-reveal.sass'

/**
 * Past this many takes the ruler is a crowd: its pawns stand without their
 * figures — the pay list says them — nearer together and on fewer levels.
 */
const MOST_TAKES_FIGURED = 8

/** How far apart two takes stand on one level, in printed points, figured or not. */
const MARK_ROOM = { crowd: 3, figured: 9 } as const

const MOST_LEVELS = { crowd: 4, figured: 8 } as const

/** How many columns the pay list takes for so many rows. */
const payColumnsOf = (rows: number): number => {
  if (rows > 16) {
    return 3
  }

  return rows > 6 ? 2 : 1
}

const TICKS = [0, 25, 50, 75, 100] as const

const WHY_KEY: Record<
  Exclude<RushSeatState, 'in' | 'taken'>,
  'rush.inAtBurst' | 'rush.lastInRow'
> = {
  burst: 'rush.inAtBurst',
  lastIn: 'rush.lastInRow'
}

type RushRevealProps = {
  players: readonly PublicPlayer[]
  round: RoundView
}

/**
 * The climb laid flat: a ruler from nothing to a whole round, each seat's
 * pawn standing where it took, the burst a red line across it — where it
 * burst, or where it would have, when the round ended on the seat left in —
 * and the seats caught there lying at its foot. Under it, what each seat was
 * paid, the best take first and the seats that took nothing last.
 */
export const RushReveal: React.FC<RushRevealProps> = ({ players, round }) => {
  const translate = useTranslate()
  const content = rushContent(round)

  if (content === null || content.burst === null) {
    return null
  }

  const burst = shownPoints(content.burst)
  const seats = rushSeatsOf({
    content,
    duelSeatIds: round.duel?.seatIds ?? null,
    openedWith: round.openedWithPlayerIds,
    players
  })
  const ranked = seats.toSorted(
    (one, other) =>
      (other.take?.points ?? -1) - (one.take?.points ?? -1) ||
      (one.take?.atServerTime ?? 0) - (other.take?.atServerTime ?? 0)
  )
  const takers = seats
    .flatMap((seat) =>
      seat.take === null ? [] : [{ at: shownPoints(seat.take.points), seat }]
    )
    .toSorted((one, other) => one.at - other.at)
  const crowd = takers.length > MOST_TAKES_FIGURED ? 'crowd' : 'figured'
  const levels = rushMarkLevelsOf({
    ats: takers.map((taker) => taker.at),
    mostLevels: MOST_LEVELS[crowd],
    room: MARK_ROOM[crowd]
  })
  const marks = takers.map((taker, order) => ({
    ...taker,
    level: levels[order] ?? 0
  }))
  const payColumns = payColumnsOf(ranked.length)
  const caught = seats.filter((seat) => seat.state === 'burst')
  const lastIn = seats.find((seat) => seat.state === 'lastIn')
  const isLastIn = lastIn !== undefined
  const whole = MOST_A_ROUND_PAYS / POINT

  return (
    <div
      className='rush-reveal'
      data-compact={payColumns === 3 || undefined}
      data-crowd={crowd === 'crowd' || undefined}
      style={{
        '--levels': Math.max(1, ...levels.map((level) => level + 1)),
        '--pay-columns': payColumns,
        '--pay-count': ranked.length,
        '--pay-rows': Math.ceil(ranked.length / payColumns)
      }}
    >
      <p className='note'>
        {isLastIn
          ? translate('rush.lastNote', { name: lastIn.player.nickname })
          : translate('rush.burstNote', { points: burst })}
      </p>
      <div className='ruler'>
        <div className='marks'>
          {marks.map(({ at, level, seat }, order) => (
            <span
              className='mark'
              key={seat.player.id}
              style={{
                '--at': at / whole,
                '--level': level,
                '--order': order
              }}
            >
              <Pawn seat={seat.seat} />
              <b>{at}</b>
            </span>
          ))}
        </div>
        <div className='track'>
          <i
            aria-hidden='true'
            className='beyond'
            style={{ '--at': burst / whole }}
          />
          {TICKS.map((tick) => (
            <span className='tick' key={tick} style={{ '--at': tick / whole }}>
              {tick}
            </span>
          ))}
        </div>
        <span className='burst' style={{ '--at': burst / whole }}>
          <span className='stamp'>
            {translate(isLastIn ? 'rush.wouldHaveBurst' : 'rush.burstAt', {
              points: burst
            })}
          </span>
          <span className='fallen'>
            {caught.map((seat) => (
              <Pawn key={seat.player.id} seat={seat.seat} />
            ))}
          </span>
        </span>
      </div>
      <ol className='pay'>
        {ranked.map((seat, order) => (
          <li
            className='pay-row'
            data-lost={seat.take === null || undefined}
            key={seat.player.id}
            style={{ '--order': order }}
          >
            <span className='place'>
              {seat.take === null ? '–' : order + 1}
            </span>
            <Pawn seat={seat.seat} />
            <span className='who'>
              <span className='name'>{seat.player.nickname}</span>
              <span className='why'>
                {seat.take === null
                  ? translate(
                      WHY_KEY[seat.state === 'lastIn' ? 'lastIn' : 'burst']
                    )
                  : translate('rush.tookAt', {
                      points: shownPoints(seat.take.points)
                    })}
              </span>
            </span>
            <b className='paid'>
              {translate('round.scored', {
                points: seat.take === null ? 0 : shownPoints(seat.take.points)
              })}
            </b>
          </li>
        ))}
      </ol>
    </div>
  )
}
