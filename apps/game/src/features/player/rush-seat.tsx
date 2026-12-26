import type React from 'react'
import { Button as ReactAriaButton } from 'react-aria-components'

import type { PlayerId } from '@melee/protocol/identifiers'
import type { PublicPlayer, RoundView } from '@melee/protocol/room'

import { RUSH_MIN_SEATS_FOR_LAST_IN } from '@melee/core/rush/pot'
import type { ClockEstimate } from '@melee/core/time/clock-sync'

import { rushContent } from '@/helpers/round-content'
import { rushSeatsOf } from '@/helpers/rush-seats'
import { shownPoints } from '@/helpers/shown-points'
import { buzzFeedback } from '@/infrastructure/browser'
import { Pawn } from '@/presentation/components/pawn'
import { useTranslate } from '@/presentation/i18n/i18n-provider'
import { useRushPot } from '@/presentation/theme/use-rush-pot'

import { RushPot } from './rush-pot'
import { useSentAnswer } from './use-sent-answer'

import './rush-seat.sass'

type RushSeatProps = {
  clock: ClockEstimate | null
  /** `false` from the socket means the frame was never written. */
  onBuzz: (roundId: string) => boolean
  players: readonly PublicPlayer[]
  round: RoundView
  youId: PlayerId
}

/**
 * A seat's screen through the climb: the rule on its card, the pot, how many
 * are still in, and one button at the foot where the thumb is. One press
 * takes the pot and the button gives way to the card keeping what was taken,
 * while the jar climbs on for the others. Before the climb the button is the
 * empty socket asking to wait: the pot is worth nothing then, and the server
 * would refuse the press.
 *
 * What the seat lost, the burst or being the last one in, is the reveal's to
 * say: the round ends on it, on every screen at once.
 */
export const RushSeat: React.FC<RushSeatProps> = ({
  clock,
  onBuzz,
  players,
  round,
  youId
}) => {
  const translate = useTranslate()
  const [sentRoundId, setSentRoundId] = useSentAnswer<string>({
    isCounted:
      rushContent(round)?.takes.some(({ playerId }) => playerId === youId) ??
      false,
    round
  })
  const content = rushContent(round)
  const pot = useRushPot({
    climbMs: content?.climbMs ?? 1,
    climbsFrom: content?.climbsFrom ?? null,
    clock
  })

  if (content === null) {
    return null
  }

  const seats = rushSeatsOf({
    content,
    duelSeatIds: round.duel?.seatIds ?? null,
    openedWith: round.openedWithPlayerIds,
    players
  })
  const yours = seats.find((seat) => seat.player.id === youId)
  const inCount = seats.filter((seat) => seat.state === 'in').length
  const isClimbing = pot !== null
  const isSent = sentRoundId === round.id
  const footState = yours?.take != null ? 'taken' : 'in'
  const isLastTwo =
    footState === 'in' &&
    inCount === 2 &&
    seats.length >= RUSH_MIN_SEATS_FOR_LAST_IN

  const take = (): void => {
    if (!isClimbing || isSent) {
      return
    }

    buzzFeedback('press')

    if (onBuzz(round.id)) {
      setSentRoundId(round.id)
    }
  }

  return (
    <section
      aria-label={translate('rush.name')}
      className='player-round rush-seat'
      data-state={footState}
    >
      <p className='rule'>{translate('rush.rule')}</p>
      <div className='pot-room'>
        <RushPot points={pot ?? 0} />
      </div>
      <div className='still-in'>
        <p className='count' data-alert={isLastTwo || undefined} role='status'>
          {isLastTwo
            ? translate('rush.twoLeft')
            : translate('rush.stillInCount', {
                count: inCount,
                total: seats.length
              })}
        </p>
        <ol className='pawns'>
          {seats.map(({ player, seat, state }) => (
            <li
              data-out={state === 'taken' || undefined}
              data-you={player.id === youId || undefined}
              key={player.id}
            >
              <Pawn seat={seat} />
            </li>
          ))}
        </ol>
      </div>
      <div className='foot'>
        <div className='panel' data-panel='in' inert={footState !== 'in'}>
          <ReactAriaButton
            className='take'
            data-sent={isSent || undefined}
            isDisabled={!isClimbing || isSent}
            onPressStart={take}
          >
            {isClimbing ? (
              <>
                <span className='word'>{translate('rush.take')}</span>
                <small className='worth'>
                  {translate('rush.worth', { points: pot })}
                </small>
              </>
            ) : (
              <span className='not-yet'>{translate('rush.notYet')}</span>
            )}
          </ReactAriaButton>
        </div>
        <div
          className='panel kept'
          data-panel='taken'
          inert={footState !== 'taken'}
        >
          <span className='kept-head'>{translate('rush.took')}</span>
          <b className='kept-figure'>
            {yours?.take == null ? '' : shownPoints(yours.take.points)}
          </b>
          <span className='kept-detail'>{translate('rush.safe')}</span>
        </div>
      </div>
    </section>
  )
}
