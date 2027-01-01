// cspell:words Pise sete bilhao bilhoe combien fois heures jours milhao milhoe
import type { LocalizedText } from '@melee/protocol/locale'
import type { SingleVerdict } from '@melee/protocol/scoring'

import {
  answerAppearsIn,
  differsByPluralAlone,
  foldCaseAndAccents,
  matchesAnswer,
  remaindersAfterLeadIn,
  remaindersAfterWordsSaidIn
} from '../round/answer-matching'
import { numbersAsDigits } from '../round/number-words'
import { familyNamesOf, namesAfterTheFirst } from './family-names'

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
 *
 * Two lines say no more than the answer and count as it: one that opens on a
 * title or on words the question already says, _Maître Yoda_ for _Yoda_ and
 * _la tour de Pise_ for _Pise_, and one that is nothing but accepted
 * spellings in a row, _Pise la tour de Pise_. Every
 * word has to be used up, so a hedge is still refused. A person is also
 * answered by the family name alone (`familyNamesOf`), and a count by its
 * number alone (`countsWithoutTheirUnit`).
 */
export const gradeQuizGuess = ({
  guess,
  question
}: {
  guess: string
  question: QuestionAnswer
}): SingleVerdict => ({
  isCorrect: numberReadingsOf({ guess, question }).some((read) =>
    isRightGuess({
      guess: read(guess),
      question: {
        accepted: question.accepted.map(read),
        answer: read(question.answer),
        decoys: question.decoys.map(read),
        prompts: question.prompts?.map(read)
      }
    })
  ),
  kind: 'single'
})

const asWritten = (text: string): string => text
const onesAsDigits = (text: string): string =>
  numbersAsDigits(text, { readsArticles: true })

/**
 * How a question and a guess are read: as written, then their numbers in
 * digits, then _un_ as a number too — _une minute_ for _1 minute_, where the
 * reading before it would drop the article. Only as written where a decoy is
 * the same number in other words: _Comment dit-on 7 en anglais ?_ offers
 * `sete` beside `seven`, and the word is the question. A reading that finds no
 * number in the guess nor in an answer is the one as written, and is left out.
 */
const numberReadingsOf = ({
  guess,
  question: { accepted, answer, decoys }
}: {
  guess: string
  question: QuestionAnswer
}): ((text: string) => string)[] => {
  const holdsANumber = [guess, answer, ...accepted].some((text) =>
    DIGIT.test(onesAsDigits(text))
  )

  return !holdsANumber ||
    decoys.some((decoy) => onesAsDigits(decoy) === onesAsDigits(answer))
    ? [asWritten]
    : [asWritten, numbersAsDigits, onesAsDigits]
}

type Count = { count: string; unit: string }

const COUNT = /^-?(\d{1,3}(?:\s\d{3})+|\d+)(?!\d|[.,]\d)([^\d]*)$/u
const PLURAL_MARK = /[sx](?!\p{L})/gu
/** Part of the number itself: _3_ is not _3 millions_. */
const MAGNITUDE = /^(?:million|milliard|milhao|milhoe|billion|bilhao|bilhoe)/u
const ASKS_HOW_MANY = /(?<!\p{L})(?:combien|how many|quant[ao]s)(?!\p{L})/u

const countOf = (text: string): Count | null => {
  const [, count, unit] = COUNT.exec(onesAsDigits(text).trim()) ?? []

  return count === undefined || unit === undefined
    ? null
    : {
        count: count.replace(/\s/gu, ''),
        unit: foldCaseAndAccents(unit).replace(PLURAL_MARK, '').trim()
      }
}

/**
 * _Deux_ for _Deux fois_: the number alone answers where the unit goes without
 * saying, because a how-many question names it or every decoy counts in it.
 * Never where a decoy holds the same number, _Deux heures_ beside _Deux
 * jours_: there the unit is the question.
 */
const countsWithoutTheirUnit = ({
  decoys,
  expected,
  prompts
}: {
  decoys: readonly string[]
  expected: readonly string[]
  prompts: readonly string[]
}): string[] => {
  const rivals = decoys.map(countOf)
  const counts = expected
    .filter((text) => !text.trim().startsWith('-'))
    .map(countOf)
    .filter((read) => read !== null)
    .filter(({ unit }) => unit !== '' && !MAGNITUDE.test(unit))
  const units = new Set(['', ...counts.map(({ unit }) => unit)])
  const isSharedUnit =
    rivals.length > 0 &&
    rivals.every((rival) => rival !== null && units.has(rival.unit))
  const isAskedFor = (unit: string): boolean =>
    prompts.some((prompt) => {
      const folded = foldCaseAndAccents(prompt)

      return (
        ASKS_HOW_MANY.test(folded) &&
        ` ${folded.replace(PLURAL_MARK, '').replace(/[^\p{L}\p{N}]+/gu, ' ')} `.includes(
          ` ${unit} `
        )
      )
    })

  return counts
    .filter(
      ({ count, unit }) =>
        (isSharedUnit || isAskedFor(unit)) &&
        !rivals.some((rival) => rival?.count === count)
    )
    .map(({ count }) => count)
}

const isRightGuess = ({
  guess,
  question
}: {
  guess: string
  question: QuestionAnswer
}): boolean => {
  const expected = [question.answer, ...question.accepted]
  const shortened = (answers: readonly string[]): string[] =>
    answers.flatMap((answer) =>
      remaindersAfterWordsSaidIn({ answer, said: question.prompts ?? [] })
    )
  const said = shortened(expected)
  const familyNames = familyNamesOf({
    answer: question.answer,
    decoys: question.decoys,
    prompts: question.prompts ?? []
  })
  const decoys = [
    ...question.decoys,
    ...(said.length > 0 ? shortened(question.decoys) : []),
    ...(familyNames.length > 0
      ? question.decoys.flatMap(namesAfterTheFirst)
      : [])
  ]
  const isAnswer = (candidate: string, given: string): boolean =>
    matchesAnswer({ distinctFrom: decoys, expected: candidate, given })
  // A remainder or a swapped name a decoy also reads as is no longer the answer alone.
  const remainders = [
    ...said,
    ...familyNames,
    ...expected.flatMap(lastWordFirst)
  ].filter((remainder) => !decoys.some((decoy) => isAnswer(remainder, decoy)))

  const candidates = [
    ...expected,
    ...remainders,
    ...countsWithoutTheirUnit({
      decoys: question.decoys,
      expected,
      prompts: question.prompts ?? []
    })
  ]
  const isSaidBy = (line: string): boolean =>
    candidates.some(
      (candidate) =>
        isAnswer(candidate, line) ||
        differsByPluralAlone({
          distinctFrom: decoys,
          expected: candidate,
          given: line
        })
    )
  const namesADecoy = (line: string): boolean =>
    decoys.some((decoy) => isAnswer(decoy, line))
  const isSaidAfterALeadIn = (line: string): boolean =>
    remaindersAfterLeadIn({ given: line, said: question.prompts ?? [] }).some(
      ({ dropped, remainder }) =>
        isSaidBy(remainder) &&
        !decoys.some((decoy) =>
          answerAppearsIn({ expected: decoy, given: dropped })
        )
    )
  const isRight = (line: string): boolean =>
    isSaidBy(line) || isSaidAfterALeadIn(line)

  return (
    isSaidBy(guess) ||
    ((isSaidAfterALeadIn(guess) || isARowOf({ isRight, line: guess })) &&
      !namesADecoy(guess))
  )
}

/** Whether a line splits into runs of whole words that are each right, with none left over. */
const isARowOf = ({
  isRight,
  line
}: {
  isRight: (run: string) => boolean
  line: string
}): boolean => {
  const words = line.trim().split(WORD_GAP)
  const reached = new Set([0])

  for (let from = 0; from < words.length; from++) {
    if (!reached.has(from)) {
      continue
    }

    for (let to = from + 1; to <= words.length; to++) {
      if (!reached.has(to) && isRight(words.slice(from, to).join(' '))) {
        reached.add(to)
      }
    }
  }

  return reached.has(words.length)
}
