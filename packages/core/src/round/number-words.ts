// cspell:words catorze cento cinq cinquante cinquenta dezanove dezasseis dezassete dezenove dezesseis dezessete dezoito dois douze duas duzentas duzentos huit huitante milhao milhoes milliard milliards neuf nonante nove novecentas novecentos noventa octante oito oitenta oitocentas oitocentos onze quarante quarenta quatorze quatre quatro quatrocentas quatrocentos quinhentas quinhentos seis seiscentas seiscentos seize septante sessenta sete setecentas setecentos setenta soixante treize trente trezentas trezentos treze trinta uma vingt vingts vinte bilhao bilioes

const words = (list: string, from: number, step = 1): [string, number][] =>
  list
    .split(' ')
    .flatMap((spellings, at) =>
      spellings
        .split('/')
        .map((word): [string, number] => [word, from + at * step])
    )

/** _Un_ is also an article, so it is a number only where something says so. */
const ONES: ReadonlySet<string> = new Set(['um', 'uma', 'un', 'une', 'one'])

const UNITS: ReadonlyMap<string, number> = new Map([
  ...[...ONES].map((word): [string, number] => [word, 1]),
  ...words(
    'deux/two/dois/duas trois/three/tres quatre/four/quatro cinq/five/cinco six/seis sept/seven/sete huit/eight/oito neuf/nine/nove',
    2
  )
])

const TEENS: ReadonlyMap<string, number> = new Map(
  words(
    'dix/ten/dez onze/eleven douze/twelve/doze treize/thirteen/treze quatorze/fourteen/catorze quinze/fifteen seize/sixteen/dezasseis/dezesseis seventeen/dezassete/dezessete eighteen/dezoito nineteen/dezanove/dezenove',
    10
  )
)

const TENS: ReadonlyMap<string, number> = new Map(
  words(
    'vingt/twenty/vinte trente/thirty/trinta quarante/forty/quarenta cinquante/fifty/cinquenta soixante/sixty/sessenta septante/seventy/setenta huitante/octante/eighty/oitenta nonante/ninety/noventa',
    20,
    10
  )
)

const HUNDREDS: ReadonlyMap<string, number> = new Map([
  ...words('cent/hundred/cem/cento', 100),
  ...words(
    'duzentos/duzentas trezentos/trezentas quatrocentos/quatrocentas quinhentos/quinhentas seiscentos/seiscentas setecentos/setecentas oitocentos/oitocentas novecentos/novecentas',
    200,
    100
  )
])

const HUNDRED: ReadonlySet<string> = new Set(['cent', 'cents', 'hundred'])
const THOUSAND: ReadonlySet<string> = new Set(['mil', 'mille', 'thousand'])
const LINKS: ReadonlySet<string> = new Set(['and', 'e', 'et'])
const MILLIONS: ReadonlySet<string> = new Set(
  'billion billions bilhao bilioes milhao milhoes milliard milliards million millions'.split(
    ' '
  )
)
const DIX_COMPOUNDS: ReadonlySet<string> = new Set(['huit', 'neuf', 'sept'])

type Parsed = { next: number; value: number }

type Read = (tokens: readonly string[], at: number) => Parsed | null

const at = (tokens: readonly string[], index: number): string =>
  tokens[index] ?? ''

const wordIn =
  (values: ReadonlyMap<string, number>): Read =>
  (tokens, index) => {
    const value = values.get(at(tokens, index))

    return value === undefined ? null : { next: index + 1, value }
  }

const unit = wordIn(UNITS)

const teen: Read = (tokens, index) => {
  const compound =
    at(tokens, index) === 'dix' && DIX_COMPOUNDS.has(at(tokens, index + 1))
      ? unit(tokens, index + 1)
      : null

  return compound === null
    ? wordIn(TEENS)(tokens, index)
    : { next: compound.next, value: 10 + compound.value }
}

const unitOrTeen: Read = (tokens, index) =>
  teen(tokens, index) ?? unit(tokens, index)

/** A head and the smaller number after it, linked or not: _vingt et un_, _two hundred and six_. */
const withRest = ({
  head,
  rest,
  tokens
}: {
  head: Parsed
  rest: Read
  tokens: readonly string[]
}): Parsed => {
  const from = LINKS.has(at(tokens, head.next)) ? head.next + 1 : head.next
  const tail = rest(tokens, from)

  return tail === null
    ? head
    : { next: tail.next, value: head.value + tail.value }
}

const belowHundred: Read = (tokens, index) => {
  if (
    at(tokens, index) === 'quatre' &&
    ['vingt', 'vingts'].includes(at(tokens, index + 1))
  ) {
    return withRest({
      head: { next: index + 2, value: 80 },
      rest: unitOrTeen,
      tokens
    })
  }

  const ten = wordIn(TENS)(tokens, index)

  return ten === null
    ? unitOrTeen(tokens, index)
    : withRest({
        head: ten,
        rest: at(tokens, index) === 'soixante' ? unitOrTeen : unit,
        tokens
      })
}

const written: Read = (tokens, index) =>
  /^[1-9]\d{0,2}$/u.test(at(tokens, index))
    ? { next: index + 1, value: Number(at(tokens, index)) }
    : null

/** _Deux cents_, _2 cents_, _nineteen hundred_ — and never _50 Cent_. */
const countedHundreds: Read = (tokens, index) => {
  const count = unitOrTeen(tokens, index) ?? written(tokens, index)

  return count !== null &&
    count.value < 20 &&
    count.value !== 10 &&
    HUNDRED.has(at(tokens, count.next))
    ? { next: count.next + 1, value: count.value * 100 }
    : null
}

const belowThousand: Read = (tokens, index) => {
  const hundreds =
    countedHundreds(tokens, index) ?? wordIn(HUNDREDS)(tokens, index)

  return hundreds === null
    ? belowHundred(tokens, index)
    : withRest({ head: hundreds, rest: belowHundred, tokens })
}

const number: Read = (tokens, index) => {
  if (at(tokens, index) === 'zero') {
    return { next: index + 1, value: 0 }
  }

  const count = belowThousand(tokens, index) ?? written(tokens, index)
  const thousands =
    count !== null && THOUSAND.has(at(tokens, count.next))
      ? { next: count.next + 1, value: count.value * 1000 }
      : THOUSAND.has(at(tokens, index))
        ? { next: index + 1, value: 1000 }
        : null

  if (thousands !== null) {
    return withRest({ head: thousands, rest: belowThousand, tokens })
  }

  // A bare `7` is a number already, and stays as it was written.
  return written(tokens, index) !== null && count?.next === index + 1
    ? null
    : count
}

const TOKEN = /[\p{L}\p{M}]+|\p{N}+/gu
const DIACRITIC = /\p{Diacritic}/gu
/** What may stand between two words of one number: _quatre-vingt dix_, never a comma. */
const GAP = /^[\s\-‐‑]+$/u

type Token = { end: number; start: number; word: string }

/** The tokens cut where anything but a space or a hyphen stands between two. */
const runsOf = (text: string): Token[][] => {
  const runs: Token[][] = []
  let end = -1

  for (const match of text.matchAll(TOKEN)) {
    const token = {
      end: match.index + match[0].length,
      start: match.index,
      word: match[0].normalize('NFD').replace(DIACRITIC, '').toLowerCase()
    }
    const run = runs.at(-1)

    if (run !== undefined && GAP.test(text.slice(end, token.start))) {
      run.push(token)
    } else {
      runs.push([token])
    }

    end = token.end
  }

  return runs
}

/**
 * A text with every number it spells written in digits, in any of the three
 * languages: _quatre_ is `4`, _dix-sept_ `17`, _two thousand and six_ `2006`.
 *
 * _Un_, _one_ and _um_ are articles as often as numbers — _Un papillon_ is not
 * one butterfly — so alone they count only where they are the whole text, stand
 * beside another number word or count a million, or with `readsArticles`.
 */
export const numbersAsDigits = (
  text: string,
  { readsArticles = false }: { readsArticles?: boolean } = {}
): string => {
  const runs = runsOf(text)
  const isWholeText = runs.length === 1 && runs[0]?.length === 1
  let digits = ''
  let copied = 0

  for (const run of runs) {
    const tokens = run.map(({ word }) => word)
    let isAfterNumber = false

    for (let index = 0; index < run.length;) {
      const parsed = number(tokens, index)
      const first = run[index]
      const last = parsed === null ? undefined : run[parsed.next - 1]
      const isArticle =
        parsed?.next === index + 1 &&
        ONES.has(at(tokens, index)) &&
        !readsArticles &&
        !isWholeText &&
        !isAfterNumber &&
        !MILLIONS.has(at(tokens, index + 1)) &&
        number(tokens, index + 1) === null

      if (
        parsed === null ||
        first === undefined ||
        last === undefined ||
        isArticle
      ) {
        isAfterNumber = false
        index += 1
        continue
      }

      digits += text.slice(copied, first.start) + String(parsed.value)
      copied = last.end
      isAfterNumber = true
      index = parsed.next
    }
  }

  return digits + text.slice(copied)
}
