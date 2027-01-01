// cspell:words Corée Nord excepto mais sauf nord ouest oeste
import { COUNTRY_NAMES_EN } from '../countries/country-names-en'
import { COUNTRY_NAMES_FR } from '../countries/country-names-fr'
import { COUNTRY_NAMES_PT } from '../countries/country-names-pt'
import {
  answerAppearsIn,
  normalizeAnswer,
  remaindersAfterLeadIn
} from '../round/answer-matching'
import { numbersAsDigits } from '../round/number-words'

/** Past two words of its own, a line is a list of guesses. */
const MOST_WORDS_ADDED = 2
const SHORTEST_ANSWER_HELD = 2

const LIST_MARK = /[,;/|+&]/u
const DIGIT = /\p{N}/u
const ROMAN_NUMERAL = /^[IVX]+$/u
const WORD_GAP = /\s+/u

/** A word that turns the line into another claim: _Yoda ou Luke_, _pas Yoda_, _Corée du Nord_. */
const CHANGES_THE_ANSWER: ReadonlySet<string> = new Set(
  'and but e et except excepto mais nao ni nor not ou or pas sauf sinon north nord norte south sud sul west ouest oeste'.split(
    ' '
  )
)

const COUNTRIES: ReadonlySet<string> = new Set(
  [COUNTRY_NAMES_EN, COUNTRY_NAMES_FR, COUNTRY_NAMES_PT].flatMap((names) =>
    Object.values(names).map(({ name }) => normalizeAnswer(name))
  )
)

/**
 * Whether a line holds the whole answer with a word or two around it: _Maître
 * Yoda_, _Yoda le Jedi_. Whole words only, because _Nigeria_ holds the letters
 * of _Niger_. Refused where the words around it make another answer: a number
 * (_Toy Story 2_), an _ou_, a list, a decoy, or the name of another country. Words the
 * question says, and those that only link, are not counted.
 */
export const holdsTheAnswer = ({
  decoys,
  expected,
  isAnswer,
  line,
  prompts
}: {
  decoys: readonly string[]
  /** The answer and every other spelling that counts. */
  expected: readonly string[]
  isAnswer: (candidate: string, given: string) => boolean
  line: string
  prompts: readonly string[]
}): boolean => {
  const words = line.trim().split(WORD_GAP)

  if (
    COUNTRIES.has(normalizeAnswer(line)) ||
    (LIST_MARK.test(line) && !expected.some((text) => LIST_MARK.test(text)))
  ) {
    return false
  }

  const answers = expected.filter(
    (text) =>
      normalizeAnswer(text).length >= SHORTEST_ANSWER_HELD &&
      !DIGIT.test(text) &&
      // _Pierre_ is in every line that says _Saint Pierre_, and is no second guess there.
      !decoys.some(
        (decoy) =>
          answerAppearsIn({ expected: decoy, given: line }) &&
          !answerAppearsIn({ expected: decoy, given: text })
      )
  )

  return words.some((_, from) =>
    words.slice(from).some((__, length) => {
      const to = from + length + 1
      const held = words.slice(from, to).join(' ')

      return (
        isOnlyAround({
          prompts,
          words: [...words.slice(0, from), ...words.slice(to)]
        }) && answers.some((answer) => isAnswer(answer, held))
      )
    })
  )
}

const isOnlyAround = ({
  prompts,
  words
}: {
  prompts: readonly string[]
  words: readonly string[]
}): boolean =>
  !words.some(
    (word) =>
      CHANGES_THE_ANSWER.has(normalizeAnswer(word)) ||
      ROMAN_NUMERAL.test(word) ||
      DIGIT.test(numbersAsDigits(` ${word} .`))
  ) &&
  words.filter((word) => !isSaidOrLinks({ prompts, word })).length <=
    MOST_WORDS_ADDED

/** A lead-in of one word before a stand-in: what the shared matcher would drop. */
const isSaidOrLinks = ({
  prompts,
  word
}: {
  prompts: readonly string[]
  word: string
}): boolean =>
  remaindersAfterLeadIn({ given: `${word} 0`, said: prompts }).length > 0
