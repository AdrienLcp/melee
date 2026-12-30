import type React from 'react'
import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { Form } from 'react-aria-components'

import type { LeanAnswer } from '@melee/protocol/client-message'
import { FIVE_CLUES_CLUE_COUNT } from '@melee/protocol/five-clues'
import type { PlayerId } from '@melee/protocol/identifiers'
import type {
  PublicPlayer,
  RoundContent,
  RoundView
} from '@melee/protocol/room'

import type { ClockEstimate } from '@melee/core/time/clock-sync'

import {
  ChoiceAnswer,
  candidatesIn,
  longestChoiceLength,
  type PlayerAnswer,
  typedLeanOf
} from '@/features/player/answer-forms'
import { useLean } from '@/features/player/use-lean'
import { fiveCluesContent } from '@/helpers/round-content'
import { Button } from '@/presentation/components/button'
import { FiveCluesLadder } from '@/presentation/components/five-clues-ladder'
import { FiveCluesWindow } from '@/presentation/components/five-clues-window'
import { CheckIcon } from '@/presentation/components/icons'
import { Pawn } from '@/presentation/components/pawn'
import { TextField } from '@/presentation/components/text-field'
import { useLastShown } from '@/presentation/components/use-last-shown'
import { useI18n } from '@/presentation/i18n/i18n-provider'
import type { Translate } from '@/presentation/i18n/translation'

import './five-clues-seat.sass'

type FiveCluesContent = Extract<RoundContent, { kind: 'fiveclues' }>

const LAST_CLUE_INDEX = FIVE_CLUES_CLUE_COUNT - 1

/** Past this many letters a name two abreast on a phone runs to five lines and more. */
const LONG_NAME_LENGTH = 30

type FiveCluesSeatLadderProps = {
  clock: ClockEstimate | null
  content: FiveCluesContent
  players: readonly PublicPlayer[]
  /** The seat climbing, whose pawn stands on its rung; `null` draws no pawn. */
  youId: PlayerId | null
}

/**
 * The climb as one seat sees it: the clues open so far, the window's bar on
 * the open one, and the seat's own pawn on the rung it stands on — the open
 * one while it races, the one it dared once it found, gone once it is out.
 * Every lane holds the pawn and the rung it stands on shows it, so a climb
 * is the pawn leaving one rung and rising onto the next.
 */
export const FiveCluesSeatLadder: React.FC<FiveCluesSeatLadderProps> = ({
  clock,
  content,
  players,
  youId
}) => {
  const seat = players.findIndex((player) => player.id === youId)
  const standing = content.yourStanding
  const standsOn =
    standing === null || seat === -1
      ? null
      : standing.status === 'found'
        ? standing.clueIndex
        : standing.status === 'racing'
          ? content.openClueIndex
          : null

  return (
    <FiveCluesLadder
      clues={content.clues}
      laneOf={(clueIndex) =>
        seat === -1 ? null : (
          <span
            className='climber'
            data-found={
              (standing?.status === 'found' && standsOn === clueIndex) ||
              undefined
            }
            data-here={standsOn === clueIndex || undefined}
          >
            <Pawn seat={seat} />
            <span className='found-mark'>
              <CheckIcon />
            </span>
          </span>
        )
      }
      openClueIndex={content.openClueIndex}
      size='seat'
      subject={content.subject}
      window={<FiveCluesWindow clock={clock} content={content} />}
    />
  )
}

/** What the seat's own standing says between the climb and its answer, or `null` while it is free to answer. */
const standingLine = ({
  content,
  holdsPick,
  translate
}: {
  content: FiveCluesContent
  /** Whether the server holds a name the seat may still change or take back. */
  holdsPick: boolean
  translate: Translate
}): string | null => {
  const standing = content.yourStanding

  if (standing === null) {
    return null
  }

  switch (standing.status) {
    case 'found':
      return translate('fiveclues.you.found', {
        index: standing.clueIndex + 1
      })
    case 'out':
      return translate('fiveclues.you.out')
    case 'racing':
      if (holdsPick) {
        return content.openClueIndex === LAST_CLUE_INDEX
          ? translate('fiveclues.you.keptLast')
          : translate('fiveclues.you.kept')
      }

      if (standing.guessedOnClue !== content.openClueIndex) {
        return null
      }

      return content.openClueIndex === LAST_CLUE_INDEX
        ? translate('fiveclues.you.heldLast')
        : translate('fiveclues.you.held', {
            index: content.openClueIndex + 2
          })
  }
}

type FiveCluesSeatProps = {
  clock: ClockEstimate | null
  /** What is left of the open clue's window on the last snapshot, `null` while nothing counts down. */
  closesInMs: number | null
  /** Sends the answer, and says whether the socket took it. */
  onAnswer: (answer: PlayerAnswer) => boolean
  /** Holds the line still in the field, guessed on the clue whose window runs out first. */
  onLean: ((answer: LeanAnswer | null) => boolean) | null
  players: readonly PublicPlayer[]
  round: RoundView
  youId: PlayerId | null
}

/**
 * A seat's climb in a `choice` or `typed` round: the ladder down to the
 * field, then the seat's own standing said plainly — its pick kept until the
 * clue closes, held until the next clue after a wrong guess, found on which clue, out after a wrong pick —
 * then the four names or the one field.
 */
export const FiveCluesSeat: React.FC<FiveCluesSeatProps> = ({
  clock,
  closesInMs,
  onAnswer,
  onLean,
  players,
  round,
  youId
}) => {
  const { locale, translate } = useI18n()
  const content = fiveCluesContent(round)
  const nameLength = longestChoiceLength(candidatesIn({ locale, round }))
  const line =
    content === null
      ? null
      : standingLine({
          content,
          holdsPick: round.yourPick !== null,
          translate
        })
  const shownLine = useLastShown(line)

  if (content === null) {
    return null
  }

  const standing = content.yourStanding
  const isFound = standing?.status === 'found'
  // Found, out, or held with no clue left to open: nothing more goes out
  // this round, and the field folds away to hand its rows to the climb.
  const isDone =
    standing !== null &&
    (standing.status !== 'racing' ||
      (standing.guessedOnClue === LAST_CLUE_INDEX &&
        content.openClueIndex === LAST_CLUE_INDEX))

  return (
    <section
      className='player-round five-clues-seat'
      data-long-names={nameLength > LONG_NAME_LENGTH || undefined}
      data-mode={round.answerMode}
      style={{ '--choice-length': nameLength }}
    >
      <FiveCluesSeatLadder
        clock={clock}
        content={content}
        players={players}
        youId={youId}
      />
      <div className='ground'>
        <div
          className='fold'
          data-open={line !== null || undefined}
          inert={line === null}
        >
          <p
            className='standing'
            data-standing={
              isFound ? 'found' : standing?.status === 'out' ? 'out' : 'held'
            }
            role='status'
          >
            {shownLine}
          </p>
        </div>
        {round.answerMode === 'choice' ? (
          <ChoiceAnswer key={round.id} onAnswer={onAnswer} round={round} />
        ) : (
          <div className='fold' data-open={!isDone || undefined} inert={isDone}>
            <FiveCluesGuess
              closesInMs={closesInMs}
              content={content}
              key={round.id}
              onAnswer={onAnswer}
              onLean={onLean}
            />
          </div>
        )}
      </div>
    </section>
  )
}

/**
 * One field and one guess a clue. While the seat is held until the next clue
 * the field stays open and only the send waits, so the keyboard stays up and
 * the next guess can be typed ahead; it closes once the seat found or is out.
 */
const FiveCluesGuess: React.FC<{
  closesInMs: number | null
  content: FiveCluesContent
  onAnswer: (answer: PlayerAnswer) => boolean
  onLean: ((answer: LeanAnswer | null) => boolean) | null
}> = ({ closesInMs, content, onAnswer, onLean }) => {
  const { translate } = useI18n()
  const leaning = useLean({ closesInMs, onLean })
  const leaned = useRef<string | null>(null)
  const [guess, setGuess] = useState('')
  const field = useRef<HTMLElement>(null)
  const standing = content.yourStanding
  const isClosed = standing === null || standing.status !== 'racing'
  const isHeld =
    standing?.status === 'racing' &&
    standing.guessedOnClue === content.openClueIndex
  const isEmpty = guess.trim() === ''
  // A seat held until the next clue has guessed on this one: the line it
  // types ahead leans once that clue opens, and the server refuses it before.
  const mayLean = !(isClosed || isHeld)
  const draft = typedLeanOf(guess)?.guess ?? null

  const leanDraft = useEffectEvent((line: string | null, isOpen: boolean) => {
    if (isOpen && line !== leaned.current) {
      leaned.current = line
      leaning.lean(line === null ? null : { guess: line, kind: 'typed' })
    }
  })

  useEffect(() => {
    leanDraft(draft, mayLean)
  }, [draft, mayLean])

  return (
    <Form
      className='five-clues-guess'
      onSubmit={(event) => {
        event.preventDefault()
        field.current?.focus()

        if (
          !isEmpty &&
          !isHeld &&
          onAnswer({ guess: guess.trim(), kind: 'typed' })
        ) {
          leaning.cancel()
          // The server drops the lean with the guess it sent.
          leaned.current = null
          setGuess('')
        }
      }}
    >
      <TextField
        autoComplete='off'
        autoFocus
        enterKeyHint='send'
        inputRef={field}
        isDisabled={isClosed}
        label={translate(`fiveclues.answer.${content.subject}`)}
        onChange={setGuess}
        placeholder={translate(`fiveclues.answer.${content.subject}`)}
        value={guess}
      />
      <Button isDisabled={isClosed || isHeld} size='large' type='submit'>
        {translate('round.answer.submit')}
      </Button>
    </Form>
  )
}
