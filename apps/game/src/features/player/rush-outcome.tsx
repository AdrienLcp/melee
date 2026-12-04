import type React from 'react'
import { useEffect, useState } from 'react'

import type { PlayerId } from '@melee/protocol/identifiers'
import type { PublicPlayer, RoundView } from '@melee/protocol/room'

import { rushContent } from '@/helpers/round-content'
import { rushEndOf, rushSeatsOf } from '@/helpers/rush-seats'
import { shownPoints } from '@/helpers/shown-points'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import { RushPot } from './rush-pot'

import './rush-outcome.sass'

type RushOutcomeProps = {
  players: readonly PublicPlayer[]
  round: RoundView
  youId: PlayerId
}

/**
 * How the climb ended for this seat, the moment it ends: the jar where it
 * stopped — cracked, its chips thrown, when it burst — and a card saying what
 * the seat kept. A seat that lost is told why on a stamp, the burst's figure
 * or _last one in_, over a zero in the danger ink.
 */
export const RushOutcome: React.FC<RushOutcomeProps> = ({
  players,
  round,
  youId
}) => {
  const translate = useTranslate()
  const content = rushContent(round)
  const end = content === null ? null : rushEndOf(content)
  // The jar is drawn whole first and bursts a frame later, so the crack, the
  // chips flying and the stamp landing run rather than appear done.
  const [hasLanded, setHasLanded] = useState(false)

  useEffect(() => {
    const frame = requestAnimationFrame(() => setHasLanded(true))

    return () => cancelAnimationFrame(frame)
  }, [])

  if (content === null || end === null) {
    return null
  }

  const yours = rushSeatsOf({
    content,
    duelSeatIds: round.duel?.seatIds ?? null,
    openedWith: round.openedWithPlayerIds,
    players
  }).find((seat) => seat.player.id === youId)
  const burst = shownPoints(content.burst ?? 0)

  return (
    <div className='answer-card rush-outcome' data-game='rush'>
      <RushPot
        hasBurst={end.hasBurst && hasLanded}
        points={shownPoints(end.points)}
      />
      {yours !== undefined && (
        <div className='kept' data-lost={yours.take === null || undefined}>
          {yours.take === null ? (
            <>
              <span className='stamp'>
                {yours.state === 'lastIn'
                  ? translate('rush.lastIn')
                  : translate('rush.burstAt', { points: burst })}
              </span>
              <b className='figure'>0</b>
              <span className='detail'>
                {translate(
                  yours.state === 'lastIn' ? 'rush.lastWhy' : 'rush.burstWhy'
                )}
              </span>
            </>
          ) : (
            <>
              <span className='head'>{translate('rush.took')}</span>
              <b className='figure'>{shownPoints(yours.take.points)}</b>
              <span className='detail'>
                {translate(
                  end.hasBurst ? 'rush.burstAt' : 'rush.wouldHaveBurst',
                  { points: burst }
                )}
              </span>
            </>
          )}
        </div>
      )}
    </div>
  )
}
