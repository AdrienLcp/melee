// cspell:words kesha

import { describe, expect, it } from 'vite-plus/test'

import {
  answerAppearsIn,
  matchesAnswer,
  normalizeAnswer
} from './answer-matching'

/**
 * The table is the threshold's defence, so both halves matter: the near-misses
 * a real room produces must pass, and the short wrong answers that sit one
 * correction away from right must not. Losing either half is how a tolerance
 * quietly becomes "anything matches".
 */
const ACCEPTED: [expected: string, given: string, why: string][] = [
  ['Ella, elle l’a', 'ella elle la', 'apostrophes and commas'],
  ['Où sont les femmes ?', 'ou sont les femmes', 'accents'],
  ['Daft Punk', 'daftpunk', 'a missing space'],
  ['Bohemian Rhapsody', 'bohemian rapsody', 'one slipped finger'],
  ['Imagine', 'imagin', 'a truncation on a short title'],
  ['Jean-Jacques Goldman', 'jean jacques goldman', 'a hyphen typed as a space'],
  ['Le Cervin', 'cervin', 'a French article the room did not say'],
  ['The Beatles', 'beatles', 'the same in English'],
  ['L’Ours', 'l´ours', 'an acute accent typed for an apostrophe'],
  ['L’Ours', 'lʼours', 'a modifier letter apostrophe'],
  ['L’Ours', 'l`ours', 'a backtick'],
  ['L’Ours', 'l‘ours', 'an opening quote'],
  ['L’Ours', 'lours', 'an elided article typed without its apostrophe'],
  ['L’Amour', 'l amour', 'an elided article typed with a space'],
  ['L’Oréal', '«l’oréal»', 'quotes around the answer'],
  ['Le Cervin', ' le cervin', 'a space before the article'],
  ['Œdipe', 'oedipe', 'a ligature typed as two letters'],
  ['Oedipe', 'Œdipe', 'and the other way round'],
  ['Simon & Garfunkel', 'simon and garfunkel', 'an ampersand said in English'],
  ['Mumford & Sons', 'mumford et sons', 'an ampersand said in French'],
  ['Et', 'et', 'an answer that is nothing but a conjunction'],
  ['Os Lusíadas', 'lusiadas', 'a Portuguese article the room did not say'],
  ['A Casa de Papel', 'casa de papel', 'a one-letter Portuguese article'],
  ['Uma Casa Portuguesa', 'casa portuguesa', 'an indefinite one'],
  ['O', 'o', 'an answer that is nothing but an article'],
  ['Xutos & Pontapés', 'xutos e pontapes', 'an ampersand said in Portuguese'],
  ['R.E.M.', 'rem', 'initials holding an E'],
  ['É.-U. A.', 'eua', 'initials starting on an E'],
  ['P!nk', 'pink', 'a symbol read as the letter it stands for'],
  ['P!nk', 'pnk', 'the same symbol left out'],
  ['Pink', 'p!nk', 'a symbol typed for a letter'],
  ['Ke$ha', 'kesha', 'a dollar for an S'],
  ['A$AP Rocky', 'asap rocky', 'a dollar in an acronym']
]

/**
 * The music catalogue's own rules, and the blind test's alone since a quiz
 * answers `River Horse (Greek)` and `1915 - 1916`. They are asserted through
 * `answerAppearsIn` for that reason, and nowhere else.
 */
const CATALOGUE_NOISE: [expected: string, given: string, why: string][] = [
  ['Ella, elle l’a (Remasterisé en 2004)', 'ella elle la', 'a remaster tag'],
  ['Get Lucky (feat. Pharrell Williams)', 'get lucky', 'a featuring credit'],
  ['Wake Me Up - Radio Edit', 'wake me up', 'a dashed suffix']
]

it('[matching] finds an artist written with a symbol inside a line', () => {
  expect(
    answerAppearsIn({ expected: 'P!nk', given: 'what about us pink' })
  ).toBe(true)
})

const REFUSED: [expected: string, given: string, why: string][] = [
  ['Love', 'live', 'one correction on four characters'],
  ['Help', 'hell', 'the same, and rude'],
  ['Queen', 'green', 'one correction on five'],
  ['Yesterday', 'yesterda i think', 'padding around a right answer'],
  ['Thriller', 'chandelier', 'a different song of a similar length'],
  ['Bohemian Rhapsody', 'bohemian rap', 'half a title'],
  [
    'Bohemian Rhapsody',
    'bohemien rapsodie',
    'a phonetic respelling — four corrections is a rewrite, not a typo'
  ],
  ['Sexy Boy', '', 'nothing at all'],
  ['Sexy Boy', '   ', 'whitespace pretending to be an answer'],
  ['O', 'a', 'one article for another, alone'],
  ['$5', 's5', 'a dollar that is money']
]

describe('normalizeAnswer', () => {
  it('[matching] folds an answer to what the player actually knew', () => {
    expect(normalizeAnswer('Ella, elle l’a')).toBe('ellaellela')
  })

  it('[matching] keeps a hyphenated word whole', () => {
    expect(normalizeAnswer('Jean-Jacques')).toBe('jeanjacques')
  })

  it('[matching] drops the article in front and nowhere else', () => {
    expect(normalizeAnswer('Le Cervin')).toBe('cervin')
    expect(normalizeAnswer('L’Été meurtrier')).toBe('etemeurtrier')
    expect(normalizeAnswer('The Beatles')).toBe('beatles')
    expect(normalizeAnswer('O Ano da Morte de Ricardo Reis')).toBe(
      'anodamortedericardoreis'
    )
  })

  it('[matching] drops a Portuguese e between words, never one of a run of initials', () => {
    expect(normalizeAnswer('Rui Veloso e a Banda Sonora')).toBe(
      'ruivelosoabandasonora'
    )
    expect(normalizeAnswer('R.E.M.')).toBe('rem')
    expect(normalizeAnswer('Vitamina E')).toBe('vitaminae')
  })

  /**
   * The article is stripped where it is a word of its own, so an answer that
   * merely starts with those letters keeps them: `Latin` is not `tin`, and the
   * answer to how many is `Un` rather than nothing at all.
   */
  it('[matching] leaves a word that only begins like an article', () => {
    expect(normalizeAnswer('Latin')).toBe('latin')
    expect(normalizeAnswer('Un')).toBe('un')
    expect(normalizeAnswer('Andes')).toBe('andes')
  })
})

describe('matchesAnswer', () => {
  for (const [expected, given, why] of ACCEPTED) {
    it(`[matching] accepts ${why}`, () => {
      expect(matchesAnswer({ expected, given })).toBe(true)
    })
  }

  for (const [expected, given, why] of REFUSED) {
    it(`[matching] refuses ${why}`, () => {
      expect(matchesAnswer({ expected, given })).toBe(false)
    })
  }
})

/**
 * The rule the question bank needed: a room asked how long an otarie holds its
 * breath is offered five minutes and seven, and `5 minutes` is eight characters
 * — one forgiven correction, which is exactly the distance to the wrong answer.
 * Every numeric row in the bank had that shape.
 */
describe('matchesAnswer, against answers the bank calls wrong', () => {
  const FIVE_MINUTES = {
    distinctFrom: ['7 minutes', '30 secondes', '2 heures'],
    expected: '5 minutes'
  }

  it('[matching] still takes the answer itself', () => {
    expect(matchesAnswer({ ...FIVE_MINUTES, given: '5 minutes' })).toBe(true)
    expect(matchesAnswer({ ...FIVE_MINUTES, given: '5minutes' })).toBe(true)
  })

  it('[matching] refuses the decoy one correction away', () => {
    expect(matchesAnswer({ ...FIVE_MINUTES, given: '7 minutes' })).toBe(false)
  })

  it('[matching] spends the forgiveness a crowded answer cannot afford', () => {
    expect(matchesAnswer({ ...FIVE_MINUTES, given: '5 minute' })).toBe(false)
    expect(matchesAnswer({ expected: '5 minutes', given: '5 minute' })).toBe(
      true
    )
  })

  it('[matching] never forgives a digit, whatever the decoys spell out', () => {
    const secondWar = {
      distinctFrom: ['Première Guerre mondiale'],
      expected: '2nde Guerre mondiale'
    }

    expect(matchesAnswer({ ...secondWar, given: '1ere guerre mondiale' })).toBe(
      false
    )
    expect(matchesAnswer({ ...secondWar, given: '2nde guerre mondial' })).toBe(
      true
    )
    expect(
      matchesAnswer({ expected: 'Traité de 1919', given: 'traite de 1918' })
    ).toBe(false)
    expect(
      matchesAnswer({ expected: 'Traité de 1919', given: 'traite de 191' })
    ).toBe(false)
  })

  it('[matching] leaves an answer nothing crowds exactly as forgiving', () => {
    const winslet = {
      distinctFrom: ['Cate Blanchett', 'Nicole Kidman', 'Naomi Watts'],
      expected: 'Kate Winslet'
    }

    expect(matchesAnswer({ ...winslet, given: 'kate winslett' })).toBe(true)
    expect(matchesAnswer({ ...winslet, given: 'nicole kidman' })).toBe(false)
  })
})

/**
 * One field takes one line, and a room puts both halves on it. Everything
 * `matchesAnswer` accepts is still accepted here — the table above is the floor
 * — and what is added is finding the answer among other words.
 *
 * The refusals are the ones that matter: the reason this searches runs of whole
 * words rather than raw substrings is that `normalizeAnswer` drops whitespace,
 * and on a bare string a short answer is inside almost anything.
 */
const FOUND_IN: [expected: string, given: string, why: string][] = [
  ['On ira', 'jean jacques goldman on ira', 'the title after the artist'],
  [
    'Jean-Jacques Goldman',
    'jean jacques goldman on ira',
    'the artist before the title'
  ],
  ['On ira', 'daniel balavoine on ira', 'the right half of a half-wrong line'],
  ['Daft Punk', 'harder better faster stronger daft punk', 'the artist last'],
  [
    'Bohemian Rhapsody',
    'queen bohemian rapsody',
    'a slipped finger inside a line'
  ],
  ['Sexy Boy', 'sexy boy', 'the whole line, as before'],
  [
    'A Minha Maneira',
    'xutos e pontapés à minha maneira',
    'a Portuguese title after its artist, its article accented'
  ],
  [
    'Xutos & Pontapés',
    'xutos e pontapés à minha maneira',
    'a Portuguese artist whose ampersand was said'
  ]
]

const NOT_FOUND_IN: [expected: string, given: string, why: string][] = [
  ['Hell', 'michelle', 'a short answer buried inside one longer word'],
  ['Go', 'jean jacques goldman', 'two letters that start another word'],
  ['Ira', 'irakli and the others', 'a short answer that only starts a word'],
  ['Daniel Balavoine', 'jean jacques goldman on ira', 'an artist nobody typed'],
  [
    'Thriller',
    'chandelier and some more',
    'a different word of a similar length'
  ],
  ['Sexy Boy', '', 'nothing at all']
]

describe('answerAppearsIn', () => {
  for (const [expected, given, why] of FOUND_IN) {
    it(`[matching] finds ${why}`, () => {
      expect(answerAppearsIn({ expected, given })).toBe(true)
    })
  }

  for (const [expected, given, why] of NOT_FOUND_IN) {
    it(`[matching] does not find ${why}`, () => {
      expect(answerAppearsIn({ expected, given })).toBe(false)
    })
  }

  it('[matching] accepts everything the whole-line matcher does', () => {
    for (const [expected, given] of ACCEPTED) {
      expect(answerAppearsIn({ expected, given })).toBe(true)
    }
  })

  for (const [expected, given, why] of CATALOGUE_NOISE) {
    it(`[matching] sees past ${why}`, () => {
      expect(answerAppearsIn({ expected, given })).toBe(true)
    })
  }

  it('[matching] drops a dashed suffix but not a dash inside a word', () => {
    expect(
      answerAppearsIn({
        expected: 'Sunday Bloody Sunday - Live',
        given: 'sunday bloody sunday'
      })
    ).toBe(true)
    expect(
      answerAppearsIn({ expected: 'Jean-Jacques', given: 'jean jacques' })
    ).toBe(true)
  })
})
