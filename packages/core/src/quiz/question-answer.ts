// cspell:words Pise
// cspell:words catorze cinq cinquante cinquenta dois douze duas huit nove oito onze quarante quarenta quatro seis sessenta sete soixante treize trente treze trinta vingt vinte
import type { LocalizedText } from '@melee/protocol/locale'
import type { SingleVerdict } from '@melee/protocol/scoring'

import {
  answerAppearsIn,
  differsByPluralAlone,
  matchesAnswer,
  remaindersAfterLeadIn,
  remaindersAfterWordsSaidIn
} from '../round/answer-matching'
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

/**
 * _Quatre_ typed `4`, and _4_ typed `quatre`: a number is one answer however it
 * is written, in any of the three languages. The bare article-numbers — _un_,
 * _one_, _um_ — are left alone, because _Un papillon_ is not one butterfly.
 * shortcut: single words only, so `dix-sept` and `twenty-two` stay words; add
 * compounds the day a bank answer needs one.
 */
const NUMBER_WORDS: Readonly<Record<string, number>> = {
  catorze: 14,
  cem: 100,
  cent: 100,
  cinco: 5,
  cinq: 5,
  cinquante: 50,
  cinquenta: 50,
  deux: 2,
  dez: 10,
  dix: 10,
  dois: 2,
  douze: 12,
  doze: 12,
  duas: 2,
  eight: 8,
  eighteen: 18,
  eleven: 11,
  fifteen: 15,
  fifty: 50,
  five: 5,
  forty: 40,
  four: 4,
  fourteen: 14,
  huit: 8,
  hundred: 100,
  mil: 1000,
  mille: 1000,
  nine: 9,
  nineteen: 19,
  nove: 9,
  oito: 8,
  onze: 11,
  quarante: 40,
  quarenta: 40,
  quatorze: 14,
  quatre: 4,
  quatro: 4,
  quinze: 15,
  seis: 6,
  seize: 16,
  sept: 7,
  sessenta: 60,
  sete: 7,
  seven: 7,
  seventeen: 17,
  six: 6,
  sixteen: 16,
  sixty: 60,
  soixante: 60,
  ten: 10,
  thirteen: 13,
  thirty: 30,
  thousand: 1000,
  three: 3,
  treize: 13,
  trente: 30,
  tres: 3,
  treze: 13,
  trinta: 30,
  trois: 3,
  twelve: 12,
  twenty: 20,
  two: 2,
  vingt: 20,
  vinte: 20,
  zero: 0
}

const WORD = /\p{L}+/gu
const DIACRITIC = /\p{Diacritic}/gu

const numbersAsDigits = (text: string): string =>
  text.replace(WORD, (word) => {
    const number =
      NUMBER_WORDS[word.normalize('NFD').replace(DIACRITIC, '').toLowerCase()]

    return number === undefined ? word : String(number)
  })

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
 * Two lines say no more than the answer and count as it: one that opens on
 * words the question already says, _la tour de Pise_ for _Pise_, and one that
 * is nothing but accepted spellings in a row, _Pise la tour de Pise_. Every
 * word has to be used up, so a hedge is still refused. A person is also
 * answered by the family name alone (`familyNamesOf`).
 */
export const gradeQuizGuess = ({
  guess: typed,
  question: asked
}: {
  guess: string
  question: QuestionAnswer
}): SingleVerdict => {
  const folded = numbersAsDigits(asked.answer)
  // _Comment dit-on 7 en anglais ?_ offers `sete` beside `seven`: the words are the question.
  const isAboutTheWord = asked.decoys.some(
    (decoy) => numbersAsDigits(decoy) === folded
  )
  const fold = isAboutTheWord ? (text: string): string => text : numbersAsDigits
  const guess = fold(typed)
  const question: QuestionAnswer = {
    accepted: asked.accepted.map(fold),
    answer: fold(asked.answer),
    decoys: asked.decoys.map(fold),
    prompts: asked.prompts?.map(fold)
  }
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

  const candidates = [...expected, ...remainders]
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

  return {
    isCorrect:
      isSaidBy(guess) ||
      ((isSaidAfterALeadIn(guess) || isARowOf({ isRight, line: guess })) &&
        !namesADecoy(guess)),
    kind: 'single'
  }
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
