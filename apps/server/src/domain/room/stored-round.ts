import type { FiveCluesClue } from '@melee/protocol/five-clues'
import { type LocalizedText, sameInEveryLocale } from '@melee/protocol/locale'
import type { HostQuestion } from '@melee/protocol/question'

import { clipSpanFor } from '@melee/core/blindtest/clip-audio'
import type { QuestionAnswer } from '@melee/core/quiz/question-answer'

import { noRefusals } from '@/domain/round/round-refusals'

import type { Round } from './room'

type HoldFields = Pick<
  Round,
  'isHoldWaived' | 'isReadyHold' | 'settingHoldEndsAt'
>

/**
 * A round as the Durable Object stored it, which may predate the ready hold: a
 * room outlives a deploy, and a round missing these fields put `undefined` on
 * a view the schema refuses, so every screen of that room lost its snapshot.
 * The hold it was counting is the setting's, the only one that existed.
 */
export const withHoldFields = <T extends Pick<Round, 'advancesAt'>>(
  round: T & Partial<HoldFields>
): T & HoldFields => ({
  ...round,
  isHoldWaived: round.isHoldWaived ?? false,
  isReadyHold: round.isReadyHold ?? false,
  settingHoldEndsAt: round.settingHoldEndsAt ?? round.advancesAt
})

type HoldRecord = Pick<Round, 'heldSince' | 'isRevealLogged' | 'refusals'>

/**
 * A round stored before a hold was timed and its refusals counted. A hold it
 * is under is taken as starting nowhere — its length is not known, so nothing
 * is taken out of a count for it — and a reveal already up has written
 * whatever line it was going to.
 */
export const withHoldRecord = <T extends Pick<Round, 'revealed'>>(
  round: T & Partial<HoldRecord>
): T & HoldRecord => ({
  ...round,
  heldSince: round.heldSince ?? null,
  isRevealLogged: round.isRevealLogged ?? round.revealed,
  refusals: round.refusals ?? noRefusals()
})

/** A round stored before a question could be flagged, which none was. */
export const withReviewFlags = <T extends object>(
  round: T & Partial<Pick<Round, 'reviewFlags'>>
): T & Pick<Round, 'reviewFlags'> => ({
  ...round,
  reviewFlags: round.reviewFlags ?? new Set()
})

/** A round stored before a late seat could answer, which none may. */
export const withLateSeats = <T extends object>(
  round: T & Partial<Pick<Round, 'lateSeatIds'>>
): T & Pick<Round, 'lateSeatIds'> => ({
  ...round,
  lateSeatIds: round.lateSeatIds ?? new Set()
})

/** A round stored before its dealt ids were kept, which the ledger then counts under none. */
export const withDealtIds = <T extends object>(
  round: T & Partial<Pick<Round, 'dealtIds'>>
): T & Pick<Round, 'dealtIds'> => ({
  ...round,
  dealtIds: round.dealtIds ?? []
})

type StakeFields = Pick<Round, 'duoChoiceIndexes' | 'stakes'>

/** A round stored before a seat could stake, which took none and showed no duo. */
export const withStakes = <T extends object>(
  round: T & Partial<StakeFields>
): T & StakeFields => ({
  ...round,
  duoChoiceIndexes: round.duoChoiceIndexes ?? [],
  stakes: round.stakes ?? new Map()
})

type BlindtestContent = Extract<Round['content'], { kind: 'blindtest' }>

type StoredPlayback = Omit<BlindtestContent['playback'], 'hasEnded'> &
  Partial<Pick<BlindtestContent['playback'], 'hasEnded'>>

/**
 * A round's content as storage may hand it back: a blind test's without its
 * span, or with a playback from before the speaker said a clip ran out.
 */
type StoredContent =
  | Exclude<Round['content'], BlindtestContent>
  | (Omit<BlindtestContent, 'clip' | 'clipId' | 'playback'> &
      Partial<Pick<BlindtestContent, 'clip' | 'clipId'>> & {
        playback: StoredPlayback
      })

/**
 * A blind test round stored before a flash existed, which played its whole
 * clip from the top, or before a clip could end under its reveal, which none
 * had: a field missing put `undefined` where the schema wants one, and the
 * room lost its snapshot on every screen.
 */
export const withClipFields = <T extends { content: StoredContent }>(
  round: T
): Omit<T, 'content'> & Pick<Round, 'content'> => {
  const { content } = round

  if (content.kind !== 'blindtest') {
    return { ...round, content }
  }

  return {
    ...round,
    content: {
      ...content,
      clip: content.clip ?? clipSpanFor(null),
      // Matches no request: that round's clip stays on the speaker.
      clipId: content.clipId ?? '',
      playback: {
        ...content.playback,
        hasEnded: content.playback.hasEnded ?? false
      }
    }
  }
}

type QuizContent = Extract<Round['content'], { kind: 'quiz' }>

type StoredText = LocalizedText | string

/**
 * A quiz round's content as storage may hand it back: written in one language
 * before a question was read in every one, or with its note in one language
 * and no figure before the logic rubric.
 */
type StoredQuizContent = Omit<QuizContent, 'choices' | 'question'> & {
  choices: StoredText[]
  question: Omit<
    HostQuestion,
    'answer' | 'decoys' | 'figure' | 'note' | 'prompt'
  > & {
    answer: StoredText
    decoys: readonly [StoredText, StoredText, StoredText]
    figure?: HostQuestion['figure']
    note: StoredText | null
    prompt: StoredText
  }
}

const localized = (text: StoredText): LocalizedText =>
  typeof text === 'string' ? sameInEveryLocale(text) : text

/**
 * A quiz round stored before its question was read in every language, or
 * before its note was, whose one language's text a screen would read as a
 * record of three and draw nothing: the text it holds stands in every locale.
 */
export const withLocalizedQuiz = <
  T extends { content: Round['content'] | StoredQuizContent }
>(
  round: T
): Omit<T, 'content'> & Pick<Round, 'content'> => {
  const { content } = round

  if (content.kind !== 'quiz') {
    return { ...round, content }
  }

  const { question } = content

  return {
    ...round,
    content: {
      ...content,
      choices: content.choices.map(localized),
      question: {
        ...question,
        answer: localized(question.answer),
        decoys: [
          localized(question.decoys[0]),
          localized(question.decoys[1]),
          localized(question.decoys[2])
        ],
        figure: question.figure ?? null,
        note:
          question.note === null || question.note === ''
            ? null
            : localized(question.note),
        prompt: localized(question.prompt)
      }
    }
  }
}

type FiveCluesContent = Extract<Round['content'], { kind: 'fiveclues' }>

/** A rung as stored while five clues dealt one language for the table. */
type WrittenClue =
  | Exclude<FiveCluesClue, { kind: 'cities' | 'flag' | 'image' | 'text' }>
  | (Omit<Extract<FiveCluesClue, { kind: 'cities' }>, 'cities'> & {
      cities: string[]
    })
  | (Omit<Extract<FiveCluesClue, { kind: 'flag' }>, 'capital'> & {
      capital: string
    })
  | (Omit<Extract<FiveCluesClue, { kind: 'image' }>, 'alt'> & { alt: string })
  | (Omit<Extract<FiveCluesClue, { kind: 'text' }>, 'text'> & { text: string })

/** A five clues round's content as stored while it dealt one language for the table. */
type WrittenFiveCluesContent = Omit<
  FiveCluesContent,
  'answer' | 'choices' | 'ladder' | 'picks'
> & {
  answer: QuestionAnswer
  choices: string[]
  ladder: WrittenClue[]
  picks?: FiveCluesContent['picks']
}

const isWrittenFiveClues = (
  content: Round['content'] | WrittenFiveCluesContent
): content is WrittenFiveCluesContent =>
  content.kind === 'fiveclues' && typeof content.answer.answer === 'string'

const localizedClue = (clue: WrittenClue): FiveCluesClue => {
  switch (clue.kind) {
    case 'cities':
      return { ...clue, cities: clue.cities.map(sameInEveryLocale) }
    case 'flag':
      return { ...clue, capital: sameInEveryLocale(clue.capital) }
    case 'image':
      return { ...clue, alt: sameInEveryLocale(clue.alt) }
    case 'text':
      return { ...clue, text: sameInEveryLocale(clue.text) }
    default:
      return clue
  }
}

/**
 * A five clues round stored while it dealt one language for the table, whose
 * names and rungs a screen would read as a record of three and draw nothing:
 * the text it holds stands in every locale, and the typed line is graded
 * against it as before.
 */
export const withLocalizedFiveClues = <
  T extends { content: Round['content'] | WrittenFiveCluesContent }
>(
  round: T
): Omit<T, 'content'> & Pick<Round, 'content'> => {
  const { content } = round

  if (!isWrittenFiveClues(content)) {
    return {
      ...round,
      // A round stored before picks were held has none.
      content:
        content.kind === 'fiveclues'
          ? { ...content, picks: content.picks ?? new Map() }
          : content
    }
  }

  return {
    ...round,
    content: {
      ...content,
      answer: {
        accepted: content.answer.accepted,
        answer: sameInEveryLocale(content.answer.answer),
        decoys: content.answer.decoys.map(sameInEveryLocale)
      },
      choices: content.choices.map(sameInEveryLocale),
      ladder: content.ladder.map(localizedClue),
      picks: content.picks ?? new Map()
    }
  }
}
