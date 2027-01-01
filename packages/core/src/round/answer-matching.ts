// cspell:words chien chiens Guinée maïs Pise Puit Puits quelle sxzo trouve capitaine capitao coronel docteur doutor mestre presidente princesa princesse professeur rainha reine

/**
 * Bracketed segments and a trailing dashed suffix are how **a music catalogue**
 * carries everything that is not the title: `(feat. …)`, `(Radio Edit)`,
 * `[Explicit]`, `- Remastered 2011`, `- Live at Wembley`. Nobody types those,
 * and a player who did would be refused for being *more* right than the answer.
 *
 * The dash needs its spaces. `Jean-Jacques` is one word and must survive.
 *
 * It is the blind test's rule and **only** its rule, the same way searching
 * within a line is: a quiz answers `River Horse (Greek)` and `1915 - 1916`, and
 * folding those leaves two questions whose decoys are the answer.
 */
const CATALOGUE_NOISE = /\([^)]*\)|\[[^\]]*\]|\s+-\s+.*$/gu

const DIACRITICS = /\p{Diacritic}/gu

const NOT_A_LETTER_OR_DIGIT = /[^\p{L}\p{N}]/gu

/**
 * A room says *Cervin* where the bank holds *Le Cervin*, and *Beatles* where a
 * catalogue holds *The Beatles*. The article is not what the question was
 * about, and it is at the front where a length difference costs the most: two
 * characters over a seven-character answer is past every tolerance below.
 *
 * Only at the front, and only followed by a boundary — `Latin` and `Un` are
 * answers, and neither is an article with something after it, and a title
 * that is _O_ alone keeps it. Every language's articles apply to every
 * answer: _As de pique_ and _Uma Thurman_ lose a word, on both sides alike.
 */
const LEADING_ARTICLE =
  /^(?:the|an?|le|la|les|une?|des|du|os?|as|uma?s?|uns)\s+|^l'/u

/**
 * A phone types `’` where a bank holds `'`, and a keyboard set to another
 * language types `ʼ`, `´` or a backtick. Folded to one before the diacritics
 * go, because `´` and `ʼ` *are* diacritics and would vanish before the article
 * rule could read *l´Ours* as *l'Ours*.
 */
const APOSTROPHE_LOOKALIKES = /[‘’ʼ´`′＇]/gu

/** A quote or a stray space typed before the answer hides its article. */
const LEADING_NON_LETTERS = /^[^\p{L}\p{N}]+/u

/** NFD leaves these whole: *Œdipe* is typed `oedipe` on every keyboard. */
const LIGATURES: Readonly<Record<string, string>> = { æ: 'ae', œ: 'oe' }

const LIGATURE = /[æœ]/gu

/**
 * `&` is dropped as punctuation, so `Simon & Garfunkel` typed `simon and
 * garfunkel` would carry three letters the bank never held. The word goes on
 * both sides, in either language.
 */
const CONJUNCTIONS: ReadonlySet<string> = new Set(['and', 'et'])

/**
 * Portuguese _e_ is also a letter, and initials are answers: _R.E.M._ typed
 * `rem` and _É.-U. A._ typed `eua` must keep it. Dropped only between two
 * words, one of them longer than a letter, where it cannot be one of a run of
 * initials — _Rui Veloso e a Banda Sonora_ loses it.
 */
const LETTER_CONJUNCTION = 'e'

const isConjunctionAt = (words: readonly string[], at: number): boolean => {
  const word = words[at] ?? ''

  return (
    CONJUNCTIONS.has(word) ||
    (word === LETTER_CONJUNCTION &&
      at > 0 &&
      at < words.length - 1 &&
      ((words[at - 1]?.length ?? 0) > 1 || (words[at + 1]?.length ?? 0) > 1))
  )
}

/**
 * A line is graded against every rival of every cell, so one bank name is
 * normalised thousands of times a round. Bounded, because what players type
 * lands here too.
 */
const MOST_NORMALIZED_KEPT = 10_000

/** A fold remembered per text, emptied whole once it holds `MOST_NORMALIZED_KEPT`. */
const remembered = <TFold>(
  fold: (text: string) => TFold
): ((text: string) => TFold) => {
  const folds = new Map<string, TFold>()

  return (text) => {
    const known = folds.get(text)

    if (known !== undefined) {
      return known
    }

    if (folds.size >= MOST_NORMALIZED_KEPT) {
      folds.clear()
    }

    const folded = fold(text)

    folds.set(text, folded)

    return folded
  }
}

/**
 * Both what the player typed and what the bank holds go through this before
 * anything is compared. It folds away everything a room gets wrong for reasons
 * that are not about knowing the answer.
 *
 * **Whitespace is dropped rather than collapsed**, which is what makes
 * `daftpunk` and `daft punk` the same answer — and, with punctuation gone,
 * `hip-hop` and `hip hop` too. Word boundaries carry no information here: two
 * answers that differ only in where the spaces fall are the same guess.
 */
export const normalizeAnswer = remembered((answer) =>
  wordsOf(foldCaseAndAccents(answer).replace(LEADING_ARTICLE, '')).join('')
)

/** `normalizeAnswer` with the article kept: *La Rochelle* is `larochelle` here and `rochelle` there. */
export const normalizeKeepingArticle = remembered((answer) =>
  wordsOf(foldCaseAndAccents(answer)).join('')
)

export const foldCaseAndAccents = (answer: string): string =>
  answer
    .replace(APOSTROPHE_LOOKALIKES, "'")
    .normalize('NFD')
    .replace(DIACRITICS, '')
    .toLowerCase()
    .replace(LIGATURE, (ligature) => LIGATURES[ligature] ?? ligature)
    .replace(LEADING_NON_LETTERS, '')

/**
 * A symbol an artist writes for a letter: _P!nk_, _Ke$ha_, _A$AP Rocky_. Only
 * between two letters, so `$5` stays money and _Panic!_ a shout.
 */
const LETTER_SYMBOLS: Readonly<Record<string, string>> = {
  '!': 'i',
  $: 's',
  '@': 'a'
}

const LETTER_SYMBOL = /(?<=\p{L})[!$@](?=\p{L})/gu

/** A text as written, and as said when a symbol in it stands for a letter: `pnk` keeps counting beside `pink`. */
const readingsOf = (text: string): string[] => [
  ...new Set([
    text,
    text.replace(LETTER_SYMBOL, (symbol) => LETTER_SYMBOLS[symbol] ?? symbol)
  ])
]

/**
 * How a plural ends in the three languages the bank is written in, beside its
 * singular. The irregular ones keep three letters before them, so _maïs_ is
 * never read as the plural of _mal_.
 */
const PLURAL_ENDINGS: readonly (readonly [ending: RegExp, singular: string])[] =
  [
    [/(?<=..)s$|(?<=.[aeo]u)x$/u, ''],
    [/(?<=...)(?<=[sxzo]|[cs]h)es$/u, ''],
    [/(?<=...)ies$/u, 'y'],
    [/(?<=...)oes$/u, 'ao'],
    [/(?<=...)a(?:is|ux)$/u, 'al']
  ]

/** An answer with every word put in the singular, once per way a plural is written. */
const singularsOf = remembered((answer): readonly string[] => {
  const words = wordsOf(foldCaseAndAccents(answer).replace(LEADING_ARTICLE, ''))

  return PLURAL_ENDINGS.map(([ending, singular]) =>
    words.map((word) => word.replace(ending, singular)).join('')
  )
})

const openingOf = (answer: string): string =>
  normalizeAnswer(answer).slice(0, 2)

/**
 * Whether two answers are one word in the singular and the plural: _chien_ for
 * _Des chiens_, _dog_ for _Dogs_. Exact otherwise, and never where a rival is
 * another number of the same word, because _Puit_ beside _Puits_ says the
 * ending is the question.
 */
export const differsByPluralAlone = ({
  distinctFrom,
  expected,
  given
}: {
  distinctFrom: readonly string[]
  /** What the bank holds, unnormalised. */
  expected: string
  /** What the player typed, unnormalised. */
  given: string
}): boolean => {
  // No plural touches the two letters a word opens on, and most lines differ there.
  if (openingOf(given) !== openingOf(expected)) {
    return false
  }

  const targets = singularsOf(expected)
  const isSameWordAs = (other: string): boolean =>
    singularsOf(other).some(
      (singular, at) => singular.length > 0 && singular === targets[at]
    )

  return isSameWordAs(given) && !distinctFrom.some(isSameWordAs)
}

const HOLDS_A_DIGIT = /\p{N}/u

/**
 * Words that carry an answer without being one: _à_ Pise, _la tour de_ Pise.
 * Folded, in the three languages.
 */
const LINK_WORDS: ReadonlySet<string> = new Set(
  'a an as at au aux d da das de del des di do dos du em en from ici in it its l la le les na nas no nos o of os the um uma un une'.split(
    ' '
  )
)

/**
 * What is left of a typed line once the leading words are dropped that the
 * question already says, that only link or that are a title: _La tour de Pise_ typed to _Dans
 * quelle ville se trouve la tour de Pise ?_ says _Pise_. Each remainder comes
 * with what was dropped, because a dropped word that names another answer is a
 * hedge. A word holding a digit is never dropped: `1914 1915` is two answers.
 */
export const remaindersAfterLeadIn = ({
  given,
  said
}: {
  /** What the player typed, unnormalised. */
  given: string
  /** The question as asked, unnormalised, in every language it is read in. */
  said: readonly string[]
}): { dropped: string; remainder: string }[] => {
  const words = spacedWordsOf(given)
  const isLeadIn = (word: string): boolean =>
    LINK_WORDS.has(word) ||
    TITLES.has(word) ||
    said.some((prompt) => spacedWordsOf(prompt).includes(word))
  const firstKept = words.findIndex(
    (word) => HOLDS_A_DIGIT.test(word) || !isLeadIn(word)
  )
  const most = firstKept === -1 ? words.length - 1 : firstKept

  return Array.from({ length: Math.max(most, 0) }, (_, at) => ({
    dropped: words.slice(0, at + 1).join(' '),
    remainder: words.slice(at + 1).join(' ')
  }))
}

/**
 * A title said before a name changes nobody: _Maître Yoda_ is _Yoda_. Folded,
 * in the three languages. Never _saint_, where _Saint Paul_ is not _Paul_.
 */
const TITLES: ReadonlySet<string> = new Set(
  'captain capitaine capitao colonel coronel docteur doctor doutor dr general king lady lord madame maitre master mestre miss mister mme monsieur mr mrs ms president presidente prince princesa princess princesse principe professeur professor queen rainha rei reine roi senhor senhora sir'.split(
    ' '
  )
)

const WORD_BREAK = /[\s']+/u

/** A line's words, a hyphenated name being one: _Guinée-Bissau_ never opens on _Guinée_. */
const spacedWordsOf = remembered((line): readonly string[] =>
  foldCaseAndAccents(line)
    .split(WORD_BREAK)
    .map((word) => word.replace(NOT_A_LETTER_OR_DIGIT, ''))
    .filter((word) => word.length > 0)
)

/** An answer that is nothing but a conjunction keeps it: *Et* is still an answer. */
const wordsOf = (folded: string): string[] => {
  const words = folded
    .split(NOT_A_LETTER_OR_DIGIT)
    .filter((word) => word.length > 0)
  const meaningful = words.filter((_, at) => !isConjunctionAt(words, at))

  return meaningful.length > 0 ? meaningful : words
}

/**
 * What is left of an answer once a leading run of its words is dropped that
 * the question already says: _Which Assassin's Creed game is set during the
 * Peloponnesian War?_ is answered _Odyssey_, because the franchise was
 * never what it asked. Every run the question says gives its remainder, the
 * whole answer never, and the words are matched by their letters alone so
 * _Assassins Creed_ in the prompt reads _Assassin's Creed_ in the answer.
 */
export const remaindersAfterWordsSaidIn = ({
  answer,
  said
}: {
  answer: string
  /** The question as asked, unnormalised, in every language it is read in. */
  said: readonly string[]
}): string[] => {
  const words = wordsOf(foldCaseAndAccents(answer))
  const saidWords = said.map((prompt) => wordsOf(foldCaseAndAccents(prompt)))
  const isSaid = (run: string): boolean =>
    saidWords.some((prompt) => isRunOf({ run, words: prompt }))
  const remainders: string[] = []

  for (let kept = 1; kept < words.length; kept++) {
    const remainder = words.slice(kept)

    // _Capital of Malta_ asked _What is the capital of Malta?_ leaves the question's own word.
    if (isSaid(words.slice(0, kept).join('')) && !isSaid(remainder.join(''))) {
      remainders.push(remainder.join(' '))
    }
  }

  return remainders
}

const isRunOf = ({
  run,
  words
}: {
  run: string
  words: readonly string[]
}): boolean =>
  words.some((_, start) => {
    let joined = ''

    for (const word of words.slice(start)) {
      joined += word

      if (joined.length >= run.length) {
        return joined === run
      }
    }

    return false
  })

/**
 * How many single-character corrections are forgiven, from the length of the
 * answer being matched against.
 *
 * It scales because a fixed number cuts both ways: one correction turns `live`
 * into `love` and `help` into `hell`, while a sixteen-character title with a
 * slipped finger is still unmistakably the right song. Below six characters
 * nothing is forgiven at all — there is no typo short enough to be safe there.
 *
 * The ceiling exists because the distance stops being evidence of a typo once
 * it is large; past three corrections a match says more about the threshold
 * than about what the player knew.
 */
const CHARACTERS_PER_FORGIVEN_TYPO = 6
const MOST_TYPOS_FORGIVEN = 3

const forgivenTypos = (length: number): number =>
  Math.min(
    Math.floor(length / CHARACTERS_PER_FORGIVEN_TYPO),
    MOST_TYPOS_FORGIVEN
  )

type AnswerComparison = {
  /**
   * Other answers this one is known to be different from — a quiz question's
   * own three decoys, which is the bank saying out loud how much difference it
   * takes to be a different answer. `5 minutes` beside `7 minutes` says one
   * character is the whole of it, and forgiveness reaching across that pays a
   * player for the answer the question itself called wrong.
   *
   * So forgiveness stops one edit short of the nearest, per answer rather than
   * per bank: `Kate Winslet` among three other actresses keeps all of hers, and
   * only the rows whose decoys crowd the answer lose any. Empty where nothing
   * has been named — the blind test has no decoys and a catalogue no rivals.
   */
  distinctFrom?: readonly string[]
  /** What the bank holds — the title, the artist or the answer, unnormalised. */
  expected: string
  /** What the player typed, unnormalised. */
  given: string
}

export const matchesAnswer = ({
  given,
  ...comparison
}: AnswerComparison): boolean => answerMatcherFor(comparison)(given)

/**
 * `matchesAnswer` with everything that does not depend on what was typed —
 * the answer's folds and how far its rivals let forgiveness reach — settled
 * once, for one answer asked about line after line.
 */
export const answerMatcherFor = ({
  distinctFrom = [],
  expected
}: Omit<AnswerComparison, 'given'>): ((given: string) => boolean) => {
  const targets = readingsOf(expected).map((reading) => {
    const target = normalizeAnswer(reading)

    return {
      allowed: forgivenessBetween(target, distinctFrom),
      target,
      whole: normalizeKeepingArticle(reading)
    }
  })

  return (typed) =>
    readingsOf(typed).some((given) =>
      targets.some(
        ({ allowed, target, whole }) =>
          matchesNormalized(target, normalizeAnswer(given), allowed) ||
          isElidedArticleTypedWhole({ given, whole })
      )
    )
}

/**
 * `lours` and `l ours` for *L'Ours*: the article rule only sees an apostrophe,
 * so the player who left it out kept an `l` the bank had dropped — a typo no
 * tolerance forgives on a four-letter answer. Exact on the article-kept form,
 * so it never reaches across a decoy.
 */
const isElidedArticleTypedWhole = ({
  given,
  whole
}: {
  given: string
  /** The answer folded with its article kept. */
  whole: string
}): boolean => whole.length > 0 && whole === normalizeKeepingArticle(given)

const forgivenessBetween = (
  target: string,
  distinctFrom: readonly string[]
): number => {
  let allowed = forgivenTypos(target.length)

  for (const other of distinctFrom) {
    const rival = normalizeAnswer(other)

    while (allowed > 0 && editDistanceWithin(target, rival, allowed)) {
      allowed--
    }
  }

  return allowed
}

const matchesNormalized = (
  target: string,
  attempt: string,
  allowed: number
): boolean => {
  if (target.length === 0 || attempt.length === 0) {
    return false
  }

  if (target === attempt) {
    return true
  }

  return (
    allowed > 0 &&
    digitsOf(target) === digitsOf(attempt) &&
    editDistanceWithin(target, attempt, allowed)
  )
}

const DIGIT_RUN = /\p{N}+/gu

/**
 * A digit is never a typo: `1ere` for `2nde`, `1914` for `1915` and `5` for
 * `7` name a different answer, however close the letters around them. So a
 * forgiven match keeps every number of the answer exactly, in order.
 */
const digitsOf = (normalized: string): string =>
  (normalized.match(DIGIT_RUN) ?? []).join(' ')

/**
 * Whether the answer is *somewhere in* what was typed. One field takes one
 * claim, and a room types the two halves on one line as often as not — "jean
 * jacques goldman on ira" has to find both, and "daniel balavoine on ira" has
 * to find the title and leave the artist still owed.
 *
 * The search is over **runs of whole words**, never raw substrings, and that is
 * the guard rather than a length threshold: `normalizeAnswer` drops whitespace,
 * so on the bare string a title of `Hell` would be found inside `Michelle` and
 * a title of `Go` inside almost anything. Splitting on the boundaries first
 * puts them back, so only something the player actually said can match.
 *
 * Every run is compared with the same forgiveness as a whole answer, so a
 * slipped finger inside a long line still lands.
 */
export const answerAppearsIn = ({
  expected,
  given
}: AnswerComparison): boolean => {
  const targets = readingsOf(withoutCatalogueNoise(expected)).flatMap(
    (reading) => [normalizeAnswer(reading), normalizeKeepingArticle(reading)]
  )

  return readingsOf(withoutCatalogueNoise(given)).some((reading) => {
    const spoken = wordsOf(foldCaseAndAccents(reading))

    return targets.some(
      (target) => target.length > 0 && isSaidWithin({ spoken, target })
    )
  })
}

const isSaidWithin = ({
  spoken,
  target
}: {
  spoken: readonly string[]
  target: string
}): boolean => {
  for (let from = 0; from < spoken.length; from++) {
    let run = ''

    for (let to = from; to < spoken.length; to++) {
      run += spoken[to]

      if (run.length > target.length + MOST_TYPOS_FORGIVEN) {
        break
      }

      if (matchesNormalized(target, run, forgivenTypos(target.length))) {
        return true
      }
    }
  }

  return false
}

export const withoutCatalogueNoise = (answer: string): string =>
  answer.replace(CATALOGUE_NOISE, '')

/**
 * Levenshtein, stopped as soon as every cell of a row exceeds the tolerance —
 * two strings of wildly different lengths are not a typo and are not worth
 * finishing the matrix for.
 */
const editDistanceWithin = (
  target: string,
  attempt: string,
  allowed: number
): boolean => {
  if (Math.abs(target.length - attempt.length) > allowed) {
    return false
  }

  let previous = Array.from({ length: attempt.length + 1 }, (_, index) => index)

  for (let row = 1; row <= target.length; row++) {
    const current = [row]

    for (let column = 1; column <= attempt.length; column++) {
      const substitution =
        (previous[column - 1] ?? 0) +
        (target[row - 1] === attempt[column - 1] ? 0 : 1)

      current[column] = Math.min(
        substitution,
        (previous[column] ?? 0) + 1,
        (current[column - 1] ?? 0) + 1
      )
    }

    if (Math.min(...current) > allowed) {
      return false
    }

    previous = current
  }

  return (previous[attempt.length] ?? Number.POSITIVE_INFINITY) <= allowed
}
