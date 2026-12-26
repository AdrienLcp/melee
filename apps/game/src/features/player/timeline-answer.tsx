import type React from 'react'
import { useState } from 'react'

import type { LeanAnswer } from '@melee/protocol/client-message'
import type { PlayerId } from '@melee/protocol/identifiers'
import type { RoundView } from '@melee/protocol/room'
import type { TimelineEventId } from '@melee/protocol/timeline'

import { fadeOffACopyOfTheForm } from '@/features/player/form-leaving-copy'
import { timelineContent } from '@/helpers/round-content'
import { Button } from '@/presentation/components/button'
import { TimelineOrderList } from '@/presentation/components/timeline-order-list'
import { TimelineStrip } from '@/presentation/components/timeline-strip'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import type { PlayerAnswer } from './answer-forms'
import { useLean } from './use-lean'
import { useSentAnswer } from './use-sent-answer'

import './timeline-answer.sass'

type TimelineAnswerProps = {
  /** What is left of the round's clock on the last snapshot, `null` while nothing counts down. */
  closesInMs: number | null
  /** `false` from the socket means the frame was never written. */
  onAnswer: (answer: PlayerAnswer) => boolean
  /** Saves what the screen holds before it is sent, which the round takes if it runs out first; `null` where nothing is saved. */
  onLean: ((answer: LeanAnswer | null) => boolean) | null
  round: RoundView
  /** The seat answering: a player's, a seated console's, or the wall's team. */
  youId: PlayerId | null
}

/**
 * The five cards, put in order as often as the player likes, and sent once by
 * the press under them: an order is one shot a seat, like a pick. An order
 * the player has moved is saved as it changes, and paid if the clock runs out
 * before the press; the order as dealt is never sent, because it is no guess.
 *
 * Mounted under `key={round.id}`, so the order is about this round alone.
 */
export const TimelineAnswer: React.FC<TimelineAnswerProps> = ({
  closesInMs,
  onAnswer,
  onLean,
  round,
  youId
}) => {
  const translate = useTranslate()
  const leaning = useLean({ closesInMs, onLean })
  const events = timelineContent(round)?.events ?? []
  const [order, setOrder] = useState<TimelineEventId[]>(() =>
    events.map((event) => event.id)
  )
  const isCounted = round.answers.some((answer) => answer.playerId === youId)
  const [sent, setSent] = useSentAnswer<true>({ isCounted, round })
  const isSent = sent !== null

  // The server's record is what survives a reload; the order itself does not,
  // since no screen is told what anyone sent before the reveal.
  const hasAnswered = isSent || isCounted
  const showsCards = !hasAnswered || isSent
  const ordered = order
    .map((id) => events.find((event) => event.id === id))
    .filter((event) => event !== undefined)

  return (
    <section
      className='answer-form timeline-answer'
      data-sent={hasAnswered || undefined}
    >
      {!hasAnswered && (
        <p className='hint'>{translate('timeline.answer.hint')}</p>
      )}
      {showsCards && (
        <p aria-hidden='true' className='end earliest'>
          {translate('timeline.answer.earliest')}
        </p>
      )}
      {hasAnswered ? (
        isSent && (
          <TimelineStrip
            aria-label={translate('timeline.answer.label')}
            events={ordered}
            layout='ordered'
          />
        )
      ) : (
        <TimelineOrderList
          aria-label={translate('timeline.answer.label')}
          events={ordered}
          onReorder={(next) => {
            setOrder(next)
            leaning.lean({ eventIds: next, kind: 'order' })
          }}
        />
      )}
      {showsCards && (
        <p aria-hidden='true' className='end latest'>
          {translate('timeline.answer.latest')}
        </p>
      )}
      {hasAnswered ? (
        <p className='hint' role='status'>
          {translate('timeline.answer.sent')}
        </p>
      ) : (
        <Button
          onPress={(event) => {
            leaning.cancel()

            if (onAnswer({ eventIds: order, kind: 'order' })) {
              fadeOffACopyOfTheForm(event.target)
              setSent(true)
            }
          }}
          size='large'
        >
          {translate('timeline.answer.send')}
        </Button>
      )}
    </section>
  )
}
