import type React from 'react'
import { useRef, useState } from 'react'
import { Form } from 'react-aria-components'

import type { GeoPoint } from '@melee/protocol/atlas'
import {
  type LeanAnswer,
  TYPED_GUESS_MAX_LENGTH
} from '@melee/protocol/client-message'
import type { HigherLowerPicks } from '@melee/protocol/higher-lower'
import type { PlayerId } from '@melee/protocol/identifiers'
import type { Locale } from '@melee/protocol/locale'
import type { Calculation } from '@melee/protocol/make-number'
import type { StickMove } from '@melee/protocol/matchsticks'
import { pickedChoiceSaid } from '@melee/protocol/picked-choice'
import type { RoundView } from '@melee/protocol/room'
import type { Verdict } from '@melee/protocol/scoring'
import type { ColourHex } from '@melee/protocol/swatch'

import { whatTheRoomNames } from '@melee/core/blindtest/typed-answer'
import {
  isFullyBanked,
  isMiss,
  verdictKindFor
} from '@melee/core/scoring/verdict'

import {
  bankedHalves,
  fiveCluesContent,
  quizContent
} from '@/helpers/round-content'
import { nowMs } from '@/infrastructure/clock'
import { AnswerTile } from '@/presentation/components/answer-tile'
import { Button } from '@/presentation/components/button'
import { TextField } from '@/presentation/components/text-field'
import { useI18n, useTranslate } from '@/presentation/i18n/i18n-provider'
import type { PlainTranslationKey } from '@/presentation/i18n/translation'

import { useLean } from './use-lean'
import { useSentAnswer } from './use-sent-answer'

import './answer-forms.sass'

/**
 * The round rather than a whole room view: the host console shows these too
 * when its owner has taken a seat, and it holds a different view type.
 */
type AnswerFormProps = {
  /** `false` from the socket means the frame was never written. */
  onAnswer: (answer: PlayerAnswer) => boolean
  round: RoundView | null
}

export type PlayerAnswer =
  | { kind: 'takenBack' }
  | { choiceIndex: number; kind: 'choice' }
  | { guess: string; kind: 'typed' }
  | { kind: 'point'; point: GeoPoint }
  | { eventIds: string[]; kind: 'order' }
  | { kind: 'move'; move: StickMove }
  | { colour: ColourHex; kind: 'colour' }
  | { guess: number; kind: 'number' }
  | { kind: 'pairs'; picks: HigherLowerPicks }
  | { kind: 'seat'; playerId: PlayerId }
  | { guess: string; kind: 'word' }
  | { guess: string; kind: 'letters' }
  | { kind: 'calculation'; steps: Calculation }
  | { kind: 'size'; ratio: number }
  | { answer: string; kind: 'match' }

/**
 * A typed line still in its field, as the round would take it if the clock
 * ran out: trimmed, and nothing at all while blank or longer than a guess.
 */
export const typedLeanOf = (
  text: string
): Extract<LeanAnswer, { kind: 'typed' }> | null => {
  const guess = text.trim()

  return guess.length > 0 && guess.length <= TYPED_GUESS_MAX_LENGTH
    ? { guess, kind: 'typed' }
    : null
}

/**
 * Every arm of a choice round in the one shape a column of buttons needs. A
 * quiz candidate is a single claim; the blind test's is a track, and a title
 * with no artist under it is not one of four distinguishable answers.
 */
export type Candidate = {
  key: string
  /** The blind test's second line, and `null` for a candidate that is one line. */
  subtitle: string | null
  title: string
}

export const candidatesIn = ({
  locale,
  round
}: {
  /** Every candidate is sent in every language, and a tile shows the reader's. */
  locale: Locale
  round: RoundView
}): Candidate[] => {
  const content = round.content

  switch (content.kind) {
    case 'blindtest':
      return content.choices.map((choice) => ({
        key: choice.id,
        subtitle: choice.artist,
        title: whatTheRoomNames(choice)
      }))
    // None of these serves candidates to pick from: two have no content at
    // all, and the slate is a sheet rather than a pick.
    case 'buzzer':
    case 'challenge':
    case 'blacksquare':
    case 'estimate':
    case 'higherlower':
    case 'innerclock':
    case 'lights':
    case 'matchsticks':
    case 'mostlikely':
    case 'longestword':
    case 'makenumber':
    case 'thinkalike':
    case 'mysteryword':
    case 'petitbac':
    case 'puzzles':
    case 'reflex':
    case 'rush':
    case 'scale':
    case 'slate':
    case 'pairsbrawl':
    case 'swatch':
    case 'timeline':
      return []
    case 'atlas':
    case 'fiveclues':
    case 'quiz':
      return content.choices.map((choice, index) => ({
        key: pickedChoiceSaid(index),
        subtitle: null,
        title: choice[locale]
      }))
  }
}

/** Two presses this close are one thumb bouncing, and never take a pick back. */
const DOUBLE_PRESS_MS = 600

/**
 * How long the longest candidate is, which is what the four tiles are sized
 * by — together, so no tile's words are a different size from its neighbour's —
 * and what the question beside them yields to.
 */
export const longestChoiceLength = (candidates: readonly Candidate[]): number =>
  Math.max(
    1,
    ...candidates.map(
      (candidate) => candidate.title.length + (candidate.subtitle?.length ?? 0)
    )
  )

/**
 * One pick and the round waits for the others — it takes no floor the way a
 * buzz does, and the music keeps running under everyone. Another tile takes
 * its place until the round closes. A five-clues pick is held until its clue
 * closes instead, and a second press on it takes it back: waiting for the next
 * clue is a move there, since a wrong name is out.
 *
 * Mounted under `key={round.id}`, so the pick is about this round and nothing
 * else.
 */
export const ChoiceAnswer: React.FC<AnswerFormProps> = ({
  onAnswer,
  round
}) => {
  const { locale } = useI18n()
  const pressedAt = useRef(0)
  // A changed pick is counted before the server has read it, so none stands on
  // that: refused or lost, it falls back to the pick the server holds.
  const [sent, setSent] = useSentAnswer<{ index: number | null }>({
    isCounted: false,
    round
  })

  if (round === null) {
    return null
  }

  const chosenIndex = sent === null ? round.yourPick : sent.index
  const fiveClues = fiveCluesContent(round)
  const isSpent =
    fiveClues !== null && fiveClues.yourStanding?.status !== 'racing'
  const candidates = candidatesIn({ locale, round })

  return (
    <section className='answer-form choices'>
      <ul>
        {candidates.map((candidate, index) => (
          <li key={candidate.key}>
            <AnswerTile
              aria-pressed={chosenIndex === index}
              index={index}
              isChosen={chosenIndex === index}
              isDisabled={isSpent}
              isPassedOver={
                !isSpent && chosenIndex !== null && chosenIndex !== index
              }
              onPress={() => {
                const isBounce = nowMs() - pressedAt.current < DOUBLE_PRESS_MS

                pressedAt.current = nowMs()

                if (index !== chosenIndex) {
                  if (onAnswer({ choiceIndex: index, kind: 'choice' })) {
                    setSent({ index })
                  }
                } else if (
                  fiveClues !== null &&
                  !isBounce &&
                  onAnswer({ kind: 'takenBack' })
                ) {
                  setSent({ index: null })
                }
              }}
              subtitle={candidate.subtitle}
              title={candidate.title}
            />
          </li>
        ))}
      </ul>
    </section>
  )
}

type TypedAnswerProps = AnswerFormProps & {
  /**
   * Whether this round's two halves are a film and its composer rather than a
   * title and its artist. Read off the room's settings, never off the track:
   * the player is not sent the track while the answer can still be typed.
   */
  asksForAFilm: boolean
  /** What is left of the round's clock on the last snapshot, `null` while nothing counts down. */
  closesInMs: number | null
  /** Whether one line is all the seat gets — a cash stake — so the field folds away for the line once it is sent. */
  isOneTry?: boolean
  /** Holds the line still in the field, graded as one last guess if the clock runs out first. */
  onLean: ((answer: LeanAnswer | null) => boolean) | null
  /**
   * What the server has banked for this player, and `null` before their first
   * guess. Two halves in the blind test, one claim everywhere else — and the
   * field closes once it holds everything the round had for them.
   */
  verdict: Verdict | null
}

/**
 * One field and as many goes as the round allows. Two fields asked a player to
 * know which half they were holding before they could say it, where a typed
 * round is won by firing the moment something surfaces — so the guess goes in
 * whole and the server decides what it was worth.
 */
export const TypedAnswer: React.FC<TypedAnswerProps> = ({
  asksForAFilm,
  closesInMs,
  isOneTry = false,
  onAnswer,
  onLean,
  round,
  verdict
}) => {
  const translate = useTranslate()
  const leaning = useLean({ closesInMs, onLean })
  const [guess, setGuess] = useState('')
  const [sentLine, setSentLine] = useSentAnswer<string>({
    isCounted: verdict !== null,
    round
  })
  const field = useRef<HTMLElement>(null)

  if (round === null) {
    return null
  }

  const precision = quizContent(round)?.answerPrecision ?? null
  const judgedInHalves = verdictKindFor(round.content.kind) === 'halves'
  // The local line closes the one try at once; the server's verdict is what
  // keeps it closed after a reload, which no longer holds the line.
  const isSent = isOneTry && (sentLine !== null || verdict !== null)
  const isDone = isSent || (verdict !== null && isFullyBanked(verdict))
  const isEmpty = guess.trim() === ''

  const form = (
    <>
      <Form
        onSubmit={(event) => {
          event.preventDefault()

          if (isOneTry) {
            if (
              !(isEmpty || isDone) &&
              onAnswer({ guess: guess.trim(), kind: 'typed' })
            ) {
              leaning.cancel()
              // Lets the keyboard go: nothing is left to type this round.
              field.current?.blur()
              setSentLine(guess.trim())
            }

            return
          }

          field.current?.focus()

          // Cleared on send rather than on the snapshot coming back: the round
          // trip is 20–80ms, and a field that holds a spent guess that long is
          // where the next one gets typed onto the end of the last.
          if (!isEmpty && onAnswer({ guess: guess.trim(), kind: 'typed' })) {
            leaning.cancel()
            setGuess('')
          }
        }}
      >
        {/* Above the field, because it is the context for the next guess. */}
        {!isOneTry && (
          <GuessFeedback asksForAFilm={asksForAFilm} verdict={verdict} />
        )}
        <TextField
          autoComplete='off'
          // The form only ever mounts on `playing`, so this opens the keyboard
          // when the round does and never over a countdown nobody can answer.
          autoFocus
          description={
            <>
              {precision !== null && (
                <strong className='precision'>
                  {translate(`round.answer.precision.${precision}`)}
                </strong>
              )}{' '}
              <span className='goes'>
                {translate(
                  isOneTry
                    ? 'round.stake.oneTry'
                    : judgedInHalves
                      ? asksForAFilm
                        ? 'blindtest.answer.anyOrderFilm'
                        : 'blindtest.answer.anyOrder'
                      : 'round.answer.retry'
                )}
              </span>
            </>
          }
          enterKeyHint='send'
          inputRef={field}
          isDisabled={isDone}
          label={translate('round.answer.label')}
          onChange={(text) => {
            setGuess(text)
            leaning.lean(typedLeanOf(text))
          }}
          // Shown only where the label above the field has given way, or the
          // line under it that says what a number has to come with.
          placeholder={translate(
            precision === null
              ? 'round.answer.label'
              : precision === 'magnitude'
                ? 'round.answer.precision.magnitudeShort'
                : 'round.answer.precision.unit'
          )}
          value={guess}
        />
        <Button isDisabled={isDone} size='large' type='submit'>
          {translate('round.answer.submit')}
        </Button>
      </Form>
      <AnswerStatus
        doneKey={
          judgedInHalves ? 'blindtest.answer.bothFound' : 'round.answer.correct'
        }
        hasAnswered={!isOneTry && isDone}
        round={round}
      />
    </>
  )

  if (!isOneTry) {
    return <section className='answer-form typed'>{form}</section>
  }

  return (
    <section className='answer-form typed one-try'>
      <div className='fold' data-open={!isSent || undefined} inert={isSent}>
        <div className='trying'>{form}</div>
      </div>
      {/* Neither right nor wrong: the tiles beside a cash line say nothing
          before the reveal either. */}
      <div className='fold' data-open={isSent || undefined} role='status'>
        <div className='sent'>
          {isSent && (
            <>
              <p
                className='sent-line'
                style={{ '--sent-length': sentLine?.length ?? 1 }}
              >
                {sentLine ?? translate('round.stake.sent')}
              </p>
              <p className='others'>
                {translate('round.stake.othersAnswering')}
              </p>
            </>
          )}
        </div>
      </div>
    </section>
  )
}

/**
 * Without this a second guess is a guess at what to guess at: the player has
 * been told nothing about the first. It names only what *they* banked, which is
 * why it can be shown before the reveal.
 *
 * A miss and a half are mutually exclusive by construction — `isMiss` is a
 * verdict worth nothing, so anything banked rules it out — which is what lets
 * one row carry both without ever holding a contradiction.
 *
 * It mounts on every round and stays: an element that appeared with the first
 * verdict spent a `gap` it had nothing to fill, shifting the field and its
 * button down under a player already aiming at them, and a live region that
 * arrives already holding its text is a change no screen reader watched happen.
 */
const GuessFeedback: React.FC<{
  asksForAFilm: boolean
  verdict: Verdict | null
}> = ({ asksForAFilm, verdict }) => {
  const translate = useTranslate()
  const banked = bankedHalves(verdict)

  return (
    <p className='banked' role='status'>
      {banked?.titleCorrect === true && (
        <span className='half'>
          {translate(
            asksForAFilm
              ? 'blindtest.answer.filmFound'
              : 'blindtest.answer.titleFound'
          )}
        </span>
      )}
      {banked?.artistCorrect === true && (
        <span className='half'>
          {translate(
            asksForAFilm
              ? 'blindtest.answer.composerFound'
              : 'blindtest.answer.artistFound'
          )}
        </span>
      )}
      {verdict !== null && isMiss(verdict) && (
        <span className='missed'>{translate('round.answer.missed')}</span>
      )}
    </p>
  )
}

const AnswerStatus: React.FC<{
  /** What a player who has nothing left to do is told — the two modes end differently. */
  doneKey: PlainTranslationKey
  hasAnswered: boolean
  round: RoundView | null
}> = ({ doneKey, hasAnswered, round }) => {
  const translate = useTranslate()

  return (
    <p className='status' role='status'>
      {hasAnswered
        ? translate(doneKey)
        : translate('round.answer.waiting', {
            count: round?.answers.length ?? 0
          })}
    </p>
  )
}
