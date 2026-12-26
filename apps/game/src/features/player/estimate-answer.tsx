import type React from 'react'
import { useState } from 'react'
import { Form } from 'react-aria-components'

import type { LeanAnswer } from '@melee/protocol/client-message'
import { MAX_ESTIMATE } from '@melee/protocol/estimate'
import type { PlayerId } from '@melee/protocol/identifiers'
import type { RoundView } from '@melee/protocol/room'

import { fadeOffACopyOfTheForm } from '@/features/player/form-leaving-copy'
import { estimateContent } from '@/helpers/round-content'
import { Button } from '@/presentation/components/button'
import { QuantityField } from '@/presentation/components/quantity-field'
import {
  useQuantityWords,
  useUnitName
} from '@/presentation/components/use-quantity-words'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import type { PlayerAnswer } from './answer-forms'
import { useLean } from './use-lean'
import { useSentAnswer } from './use-sent-answer'

import './estimate-answer.sass'

type EstimateAnswerProps = {
  /** What is left of the round's clock on the last snapshot, `null` while nothing counts down. */
  closesInMs: number | null
  /** `false` from the socket means the frame was never written. */
  onAnswer: (answer: PlayerAnswer) => boolean
  /** Holds the number still in the field, which the round sends for the seat if the clock runs out first. */
  onLean: ((answer: LeanAnswer | null) => boolean) | null
  round: RoundView
  /** The seat answering: a player's, a seated console's, or the wall's team. */
  youId: PlayerId | null
}

/**
 * The estimate typed with its unit beside it and sent once: a number seen
 * again after a second thought is a guess at the room, not at the question.
 *
 * Mounted under `key={round.id}`, so every round opens on an empty slot.
 */
export const EstimateAnswer: React.FC<EstimateAnswerProps> = ({
  closesInMs,
  onAnswer,
  onLean,
  round,
  youId
}) => {
  const translate = useTranslate()
  const leaning = useLean({ closesInMs, onLean })
  const quantityWords = useQuantityWords()
  const unitName = useUnitName()
  const [guess, setGuess] = useState(Number.NaN)
  const isCounted = round.answers.some((answer) => answer.playerId === youId)
  const [sentGuess, setSentGuess] = useSentAnswer<number>({
    isCounted,
    round
  })
  const content = estimateContent(round)
  // The server's record is what survives a reload, and it carries the guess
  // back with it.
  const sent = sentGuess ?? content?.yourGuess ?? null
  const hasAnswered = sent !== null || isCounted

  if (content === null) {
    return null
  }

  const question = content.question
  if (hasAnswered) {
    return (
      <section className='answer-form estimate-answer' data-sent>
        {sent !== null && (
          <p className='yours'>{quantityWords(sent, question)}</p>
        )}
        <p className='hint' role='status'>
          {translate('estimate.answer.sent')}
        </p>
      </section>
    )
  }

  const write = (value: number): void => {
    setGuess(value)
    leaning.lean(
      value > 0 && value <= MAX_ESTIMATE
        ? { guess: value, kind: 'number' }
        : null
    )
  }

  return (
    <section className='answer-form estimate-answer'>
      <Form
        onSubmit={(event) => {
          event.preventDefault()

          if (guess > 0 && onAnswer({ guess, kind: 'number' })) {
            leaning.cancel()
            fadeOffACopyOfTheForm(event.currentTarget)
            setSentGuess(guess)
          }
        }}
      >
        <QuantityField
          // The form only ever mounts on `playing`, so this opens the keyboard
          // when the round does and never over a countdown.
          autoFocus
          isUnitAsked={question.kind === 'bank'}
          label={translate('estimate.answer.label')}
          maximumFractionDigits={2}
          maxValue={MAX_ESTIMATE}
          onChange={write}
          unit={unitName(question)}
        />
        <Button size='large' type='submit'>
          {translate('estimate.answer.send')}
        </Button>
      </Form>
    </section>
  )
}
