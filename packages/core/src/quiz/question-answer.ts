import type { LocalizedText } from '@melee/protocol/locale'
import type { SingleVerdict } from '@melee/protocol/scoring'

import {
  matchesAnswer,
  remaindersAfterWordsSaidIn
} from '../round/answer-matching'

/** Everything grading a question needs, and nothing a player may hold. */
export type QuestionAnswer = {
  /** Other spellings that count, whatever language they are in. */
  accepted: readonly string[]
  answer: string
  /**
   * The candidates the row calls wrong. Three of them everywhere the bank is
   * the source, but how many there are is the bank's business rather than the
   * grader's — this reads them as a set of rivals and counts nothing.
   */
  decoys: readonly string[]
  /** The question as asked, in every language it is read in: the words of the answer it already says need not be typed. */
  prompts?: readonly string[]
}

/** An answer and its rivals in every language a screen reads, and every other spelling that counts in any of them. */
export type LocalizedQuestionAnswer = {
  accepted: readonly string[]
  answer: LocalizedText
  decoys: readonly LocalizedText[]
  prompt?: LocalizedText
}

/**
 * A question read in every language at once, because a table may type in any
 * of them: the answer in each counts, and so does each spelling, and no typo
 * is forgiven far enough to reach a decoy named in any of them.
 */
export const answerInEveryLanguage = (
  question: LocalizedQuestionAnswer
): QuestionAnswer => {
  const [answer, ...otherAnswers] = new Set(Object.values(question.answer))

  return {
    accepted: [...new Set([...otherAnswers, ...question.accepted])],
    answer: answer ?? '',
    decoys: [
      ...new Set(question.decoys.flatMap((decoy) => Object.values(decoy)))
    ],
    prompts: [...new Set(Object.values(question.prompt ?? {}))]
  }
}

const WORD_GAP = /\s+/u
const DIGIT = /\p{N}/u

/**
 * _Goldman Jean-Jacques_ for _Jean-Jacques Goldman_: a room names a person family name
 * first as often as not. Never an answer holding a number, where `1916 1915`
 * would be a different answer.
 */
const lastWordFirst = (answer: string): string[] => {
  const words = answer.trim().split(WORD_GAP)
  const last = words.pop()

  return last === undefined || words.length === 0 || DIGIT.test(answer)
    ? []
    : [[last, ...words].join(' ')]
}

/**
 * One claim, measured against the whole of what was typed rather than looked
 * for inside it — the one place this game deliberately parts company with the
 * blind test's matcher.
 *
 * Searching within a line is what makes the blind test's single field honest,
 * because that field holds two claims and a room types them together. A
 * question holds one, and searching within it would pay a player who hedged:
 * "trois ou quatre" contains the answer to how many languages Switzerland has.
 *
 * `accepted` is where a bank names the spellings it thought worth naming. Case,
 * accents, punctuation and a leading article are folded away before anything is
 * compared, and a slipped finger is forgiven in proportion to the length of the
 * answer — but never far enough to reach a decoy, because the row's own three
 * are the bank saying what it considers a different answer.
 */
export const gradeQuizGuess = ({
  guess,
  question
}: {
  guess: string
  question: QuestionAnswer
}): SingleVerdict => {
  const expected = [question.answer, ...question.accepted]
  const shortened = (answers: readonly string[]): string[] =>
    answers.flatMap((answer) =>
      remaindersAfterWordsSaidIn({ answer, said: question.prompts ?? [] })
    )
  const said = shortened(expected)
  const decoys =
    said.length > 0
      ? [...question.decoys, ...shortened(question.decoys)]
      : question.decoys
  const isAnswer = (candidate: string, given: string): boolean =>
    matchesAnswer({ distinctFrom: decoys, expected: candidate, given })
  // A remainder or a swapped name a decoy also reads as is no longer the answer alone.
  const remainders = [...said, ...expected.flatMap(lastWordFirst)].filter(
    (remainder) => !decoys.some((decoy) => isAnswer(remainder, decoy))
  )

  return {
    isCorrect: [...expected, ...remainders].some((candidate) =>
      isAnswer(candidate, guess)
    ),
    kind: 'single'
  }
}
