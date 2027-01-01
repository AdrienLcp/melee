// cspell:words milh heures jours sete Jamais
// cspell:disable
import type { AnswerPrecision } from '@melee/protocol/question'

import {
  foldCaseAndAccents,
  remaindersAfterLeadIn
} from '../round/answer-matching'
import { numbersAsDigits } from '../round/number-words'

/** A number and what it counts: _3 millions de dollars_ is 3 000 000 and `dollar`. */
type Quantity = {
  /** Whether a word like _millions_ made the value. */
  hasMagnitude: boolean
  units: ReadonlySet<string>
  value: number
}

const MAGNITUDES: readonly (readonly [word: RegExp, value: number])[] = [
  [/^mill?ions?$|^milh(?:ao|oes)$/u, 1e6],
  [/^mill?iards?$|^bill?ions?$|^bilh?(?:ao|oes)$/u, 1e9],
  [/^(?:mille|milliers?|thousands?|mil|milhares)$/u, 1e3]
]

/** One measure however it is written. Two different ones are never the same answer. */
const MEASURES: ReadonlyMap<string, string> = new Map(
  [
    's sec second seconde segundo',
    'min mn minute minuto',
    'h heure hour hora',
    'j jour jours day dia',
    'semaine week semana',
    'mois month mes meses',
    'an annee year ano',
    'decennie decade decada',
    'siecle century centuries seculo',
    'mm millimetre millimeter milimetro',
    'cm centimetre centimeter centimetro',
    'm metre meter metro',
    'km kilometre kilometer quilometro',
    'mile milha',
    'foot feet pied pe',
    'inch inches pouce polegada',
    'yard jarda',
    'mg milligramme milligram miligrama',
    'g gramme gram grama',
    'kg kilo kilogramme kilogram quilo quilograma',
    't tonne ton tonelada',
    'pound lb livre libra',
    'l litre liter litro',
    'cl centilitre centiliter centilitro',
    'ml millilitre milliliter mililitro',
    '° celsius degre degree grau',
    'f fahrenheit',
    '% percent pourcent',
    '€ euro',
    '$ dollar dolar dolare',
    'centime cent',
    'bit bits',
    'byte bytes octet',
    'kb ko',
    'mb mo',
    'gb go',
    'tb to',
    'hz hertz',
    'khz kilohertz',
    'mhz megahertz',
    'demi demie half meia meio',
    'quart quarter quarto'
  ].flatMap((line) => {
    const [name = '', ...others] = line.split(' ')

    return [name, ...others].map((word): [string, string] => [word, name])
  })
)

/** Words that turn a number into another claim: _plus de 3_, _3 ou 4_. */
const QUALIFIERS: ReadonlySet<string> = new Set(
  'less mais menos moins more not or ou pas plus'.split(' ')
)
const MONEY: ReadonlySet<string> = new Set(['$', '€', 'centime'])
const GLUE: ReadonlySet<string> = new Set(
  'a and d da das de do dos du e en et in of the'.split(' ')
)
const MEASURE_NAMES: ReadonlySet<string> = new Set([
  ...MEASURES.values(),
  ...QUALIFIERS
])

/** What a table says before a number it is not sure of, or to make a sentence. */
const SAID_BEFORE_A_NUMBER =
  'environ about around approximately presque almost à peu près cerca aproximadamente il y en a c est it is there are são'

const ASKS_HOW_MANY =
  /(?<!\p{L})(?:combien|how many|quant[ao]s|nombre de|number of|numero de)(?!\p{L})/u
const ASKED_MAGNITUDE =
  /(?<!\p{L})(?:combien|how many|quant[ao]s) (?:de |d')?(\p{L}+)/u

// cspell:enable

const THOUSANDS_GROUPS = /(?<![\d.,])\d{1,3}(?:[\s.,'’]\d{3})+(?![\d]|[.,]\d)/gu
const DECIMAL_THOUSANDS = /(\d+)[.,](\d+)\s(?:mille|mil|thousand)(?!\p{L})/giu
const PORTUGUESE_MILLIARD = /(?<!\p{L})mil\s+milh(?:ão|ões|ao|oes)(?!\p{L})/giu
const PERCENT = /(?<!\p{L})(?:pour\s?cent|por\s?cento|per\s?cent)(?!\p{L})/giu
const NUMBER = /^\s*(\d+(?:[.,]\d+)?)(?!\d|[.,]\d)/u
const UNIT_TOKEN = /\p{L}+|[%€$°]/gu
const PLURAL = /(?<=..)[sx]$/u

const unitOf = (word: string): string =>
  MEASURES.get(word) ??
  MEASURES.get(word.replace(PLURAL, '')) ??
  word.replace(PLURAL, '')

const unitsIn = (text: string): Set<string> =>
  new Set(
    (foldCaseAndAccents(` ${text}`).match(UNIT_TOKEN) ?? [])
      .filter((word) => !GLUE.has(word))
      .map(unitOf)
  )

const magnitudeOf = (word: string): number | null =>
  MAGNITUDES.find(([spelling]) => spelling.test(word))?.[1] ?? null

/** The quantity a whole text states, `null` where it holds none or a second number. */
const quantityOf = (text: string): Quantity | null => {
  const inDigits = numbersAsDigits(
    text
      .trim()
      .replace(/^[−–]/u, '-')
      .replace(/^([€$])\s*(.*)$/u, '$2 $1')
      .replace(PERCENT, '%')
      .replace(PORTUGUESE_MILLIARD, 'milliard')
      .replace(THOUSANDS_GROUPS, (group) => group.replace(/\D/gu, ''))
      .replace(DECIMAL_THOUSANDS, (_, whole: string, part: string) =>
        String(Number(`${whole}.${part}`) * 1000)
      ),
    { readsArticles: true }
  )
  const isNegative = inDigits.startsWith('-')
  let rest = isNegative ? inDigits.slice(1) : inDigits
  let hasMagnitude = false
  let value: number | null = null

  // _2 millions 500 000_ adds up; a number with no magnitude before it ends the count.
  for (;;) {
    const read = NUMBER.exec(rest)

    if (read === null) {
      break
    }

    const after = rest.slice(read[0].length)
    const word = /^\s*(\p{L}[\p{L}\p{M}]*)/u.exec(after)
    const magnitude = magnitudeOf(foldCaseAndAccents(word?.[1] ?? ''))

    value = (value ?? 0) + toNumber(read[1] ?? '') * (magnitude ?? 1)
    hasMagnitude ||= magnitude !== null
    rest = magnitude === null ? after : after.slice(word?.[0].length)

    if (magnitude === null) {
      break
    }
  }

  const units = unitsIn(rest)

  return value === null ||
    /\d/u.test(rest) ||
    [...units].some((unit) => magnitudeOf(unit) !== null)
    ? null
    : { hasMagnitude, units, value: isNegative ? -value : value }
}

const toNumber = (digits: string): number => Number(digits.replace(',', '.'))

const isSameValue = (one: number, other: number): boolean =>
  Math.abs(one - other) <= Math.abs(other) * 1e-9

const isSubset = (
  some: ReadonlySet<string>,
  all: ReadonlySet<string>
): boolean => [...some].every((unit) => all.has(unit))

const isSameSet = (
  one: ReadonlySet<string>,
  other: ReadonlySet<string>
): boolean => isSubset(one, other) && isSubset(other, one)

const isPresent = <TValue>(value: TValue | null): value is TValue =>
  value !== null

/**
 * A typed number judged by its value: _trois millions_, _3 000 000_ and
 * _3.000.000_ are one answer, and no typo is ever forgiven into another.
 *
 * The unit may be left out, or be any word that measures nothing, where it
 * goes without saying: a how-many question names it, or every decoy counts in
 * it. Never where a decoy holds the same number, _Deux heures_ beside _Deux
 * jours_: there the unit is the question. So with _millions_, which _3_ may
 * leave out only where the question says it.
 *
 * `null` where the value does not settle it: the answer or the line is no
 * number, or the number is right and the words beside it are to be compared.
 */
export const gradeQuantity = ({
  decoys,
  expected,
  guess,
  prompts
}: {
  decoys: readonly string[]
  /** The answer and every other spelling that counts. */
  expected: readonly string[]
  guess: string
  prompts: readonly string[]
}): boolean | null => {
  const read = expected.map(quantityOf)
  const answers = read.filter(isPresent)
  const given = [
    guess,
    ...remaindersAfterLeadIn({
      given: guess,
      said: [...prompts, SAID_BEFORE_A_NUMBER]
    }).map(({ remainder }) => remainder)
  ]
  const typed = given.map(quantityOf).find(isPresent)

  if (typed === undefined || answers.length === 0) {
    return null
  }

  const rivals = decoys.map(quantityOf)
  // _Jamais_ or _Marathon_ beside counts says nothing of their unit.
  const counted = decoys.filter((decoy) =>
    /\d/u.test(numbersAsDigits(decoy, { readsArticles: true }))
  )
  const folded = prompts.map(foldCaseAndAccents)
  const asked = new Set(
    folded
      .filter((prompt) => ASKS_HOW_MANY.test(prompt))
      .flatMap((prompt) => [...unitsIn(prompt)])
  )
  const scales = folded
    .map((prompt) => magnitudeOf(ASKED_MAGNITUDE.exec(prompt)?.[1] ?? ''))
    .filter(isPresent)
  const isValueOf = ({ value }: Quantity): boolean =>
    [
      value,
      ...scales.map((scale) => (value >= scale ? value / scale : value * scale))
    ].some((said) => isSameValue(typed.value, said))
  const isUnitUnderstood = ({ units, value }: Quantity): boolean =>
    !rivals.some(
      (rival) => rival !== null && isSameValue(rival.value, value)
    ) &&
    (isSubset(units, asked) ||
      (counted.length > 0 &&
        counted
          .map(quantityOf)
          .every(
            (rival) =>
              rival !== null &&
              (rival.units.size === 0 ||
                answers.some((answer) => isSameSet(answer.units, rival.units)))
          )))
  const isMeasuredLike = (unit: string, units: ReadonlySet<string>): boolean =>
    [...units].some(
      (other) =>
        MEASURE_NAMES.has(other) && MONEY.has(other) === MONEY.has(unit)
    )
  // _3 millions de dollars_ for _3 millions_: a bare answer takes any measure the question does not contradict.
  const measuresNothingElse = ({ units }: Quantity): boolean =>
    [...typed.units].every(
      (unit) =>
        !MEASURE_NAMES.has(unit) ||
        units.has(unit) ||
        (!QUALIFIERS.has(unit) &&
          units.size === 0 &&
          (asked.has(unit) || !isMeasuredLike(unit, asked)))
    )
  const sameValue = answers.filter(isValueOf)

  // The same number in other words is a decoy: _Comment dit-on 7 en anglais ?_ offers `sete` beside `seven`.
  const isAWordQuestion = answers.some((answer) =>
    rivals.some(
      (rival) =>
        rival !== null &&
        isSameValue(rival.value, answer.value) &&
        isSameSet(rival.units, answer.units)
    )
  )

  if (isAWordQuestion) {
    return null
  }

  if (sameValue.length === 0) {
    return answers.length === read.length ? false : null
  }

  return sameValue.some(
    (answer) =>
      isSameSet(answer.units, typed.units) ||
      (isUnitUnderstood(answer) && measuresNothingElse(answer))
  )
    ? true
    : null
}

/**
 * What a player typing the number alone has to add, `null` where the number is
 * enough or the answer is no count: a unit only where the answer and a decoy
 * are both measured, so _8 Mile_ and _6 janvier_ ask for nothing.
 */
export const precisionNeededFor = ({
  decoys,
  expected,
  prompts
}: {
  decoys: readonly string[]
  /** The answer first, then every other spelling that counts. */
  expected: readonly string[]
  prompts: readonly string[]
}): AnswerPrecision | null => {
  const [written = ''] = expected
  const answer = quantityOf(written)
  const [bare = ''] =
    /\d+(?:[.,]\d+)?/u.exec(
      numbersAsDigits(written, { readsArticles: true })
    ) ?? []
  const isEnough = (guess: string): boolean =>
    gradeQuantity({ decoys, expected, guess, prompts }) === true

  if (answer === null || isEnough(bare)) {
    return null
  }

  if (isEnough(String(answer.value))) {
    return answer.hasMagnitude ? 'magnitude' : null
  }

  return [answer, ...decoys.map(quantityOf).filter(isPresent)].filter(
    isMeasured
  ).length > 1 && isMeasured(answer)
    ? 'unit'
    : null
}

const isMeasured = ({ units }: Quantity): boolean =>
  units.size > 0 && [...units].every((unit) => MEASURE_NAMES.has(unit))
