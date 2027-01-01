// cspell:words neuff Bodini Buffon bufon Cori eiffel Gauff Gianluigi gogh Houten Mattia Milhouse Perin puit Zoff yoda jedi Yodas Vador paul

import { describe, expect, it } from 'vite-plus/test'

import {
  answerInEveryLanguage,
  gradeQuizGuess,
  type QuestionAnswer
} from './question-answer'

const QUESTION: QuestionAnswer = {
  accepted: [],
  answer: 'Kate Winslet',
  decoys: ['Cate Blanchett', 'Nicole Kidman', 'Naomi Watts']
}

const isRight = (guess: string, question: QuestionAnswer = QUESTION): boolean =>
  gradeQuizGuess({ guess, question }).isCorrect

describe('gradeQuizGuess', () => {
  it('[quiz] takes the answer however a room spells it', () => {
    expect(isRight('Kate Winslet')).toBe(true)
    expect(isRight('kate winslet')).toBe(true)
    expect(isRight('katewinslet')).toBe(true)
    expect(isRight('  Kate  Winslet ')).toBe(true)
  })

  it('[quiz] takes an answer without the words its question already says', () => {
    const question = answerInEveryLanguage({
      accepted: [],
      answer: {
        en: "Assassin's Creed Odyssey",
        fr: "Assassin's Creed Odyssey",
        pt: "Assassin's Creed Odyssey"
      },
      decoys: [
        {
          en: 'League of Legends',
          fr: 'League of Legends',
          pt: 'League of Legends'
        },
        {
          en: "Assassin's Creed IV Black Flag",
          fr: "Assassin's Creed IV Black Flag",
          pt: "Assassin's Creed IV Black Flag"
        }
      ],
      prompt: {
        en: 'Which Assassins Creed game is set during the Peloponnesian War?',
        fr: 'Quel jeu Assassins Creed se déroule à l’époque de la guerre du Péloponnèse ?',
        pt: 'Que jogo Assassins Creed se passa na Guerra do Peloponeso?'
      }
    })

    expect(isRight('Odyssey', question)).toBe(true)
    expect(isRight('creed odyssey', question)).toBe(true)
    expect(isRight("Assassin's Creed Odyssey", question)).toBe(true)
    expect(isRight('Black Flag', question)).toBe(false)
    expect(isRight('Assassin', question)).toBe(false)
  })

  it('[quiz] takes a number in digits or in words', () => {
    const inWords: QuestionAnswer = {
      accepted: [],
      answer: 'Quatre',
      decoys: ['Deux', 'Trois', 'Cinq']
    }
    const inDigits: QuestionAnswer = {
      accepted: [],
      answer: '206 os',
      decoys: ['186 os', '212 os', '230 os']
    }

    expect(isRight('4', inWords)).toBe(true)
    expect(isRight('quatre', inWords)).toBe(true)
    expect(isRight('four', inWords)).toBe(true)
    expect(isRight('3', inWords)).toBe(false)
    expect(isRight('deux heures', { ...inWords, answer: 'Deux heures' })).toBe(
      true
    )
    expect(isRight('2 heures', { ...inWords, answer: 'Deux heures' })).toBe(
      true
    )
    expect(isRight('206 os', inDigits)).toBe(true)
    expect(isRight('papillon', { ...inWords, answer: 'Un papillon' })).toBe(
      true
    )
    expect(
      isRight('sete', {
        accepted: [],
        answer: 'seven',
        decoys: ['sete', 'seventeen', 'four']
      })
    ).toBe(false)
  })

  it('[quiz] takes one in digits or in words, an article where it counts', () => {
    const count = (answer: string, decoys: string[]): QuestionAnswer => ({
      accepted: [],
      answer,
      decoys
    })

    expect(isRight('Un', count('1', ['2', '3', '4']))).toBe(true)
    expect(isRight('1', count('Un', ['Deux', 'Trois', 'Quatre']))).toBe(true)
    expect(isRight('un', count('2', ['1', '3', '4']))).toBe(false)
    expect(isRight('une minute', count('1 minute', ['2 minutes']))).toBe(true)
    expect(isRight('dix-sept', count('17', ['16', '18', '19']))).toBe(true)
    expect(isRight('17', count('Dix-sept', ['Dix-huit', 'Seize']))).toBe(true)
    expect(isRight('dix-huit', count('17', ['16', '18', '19']))).toBe(false)
    expect(isRight('pont neuff', count('Pont Neuf', ['Pont Mirabeau']))).toBe(
      true
    )
  })

  it('[quiz] takes a count without its unit, unless the unit is the question', () => {
    const marriages: QuestionAnswer = {
      accepted: [],
      answer: 'Trois fois',
      decoys: ['Une fois', 'Deux fois', 'Jamais'],
      prompts: ['Combien de fois fut-elle mariée ?']
    }
    const giraffe: QuestionAnswer = {
      accepted: [],
      answer: '6 mètres',
      decoys: ['4 mètres', '8 mètres', '3 mètres'],
      prompts: ['Quelle taille peut atteindre une girafe ?']
    }
    const turtle: QuestionAnswer = {
      accepted: [],
      answer: 'Deux heures',
      decoys: ['Deux minutes', 'Deux jours'],
      prompts: ['Combien de temps dort une tortue ?']
    }
    const film: QuestionAnswer = {
      accepted: [],
      answer: '8 Mile',
      decoys: ['Once', 'Crazy Heart'],
      prompts: ['Dans quel film joue Eminem ?']
    }

    expect(isRight('trois', marriages)).toBe(true)
    expect(isRight('3', marriages)).toBe(true)
    expect(isRight('deux', marriages)).toBe(false)
    expect(isRight('deux trois', marriages)).toBe(false)
    expect(isRight('six', giraffe)).toBe(true)
    expect(isRight('huit', giraffe)).toBe(false)
    expect(isRight('deux', turtle)).toBe(false)
    expect(isRight('18', { ...giraffe, answer: '-18 mètres' })).toBe(false)
    expect(isRight('8', film)).toBe(false)
    expect(
      isRight('1', {
        accepted: ['1 million'],
        answer: '1 000 000',
        decoys: ['10', '1000']
      })
    ).toBe(false)
  })

  it('[quiz] reads a number by its value, however it is written', () => {
    const wedding: QuestionAnswer = {
      accepted: [],
      answer: '3 millions',
      decoys: ['2 millions', '4 millions', '5 millions'],
      prompts: ['Combien a-t-il dépensé ?']
    }
    const inMillions: QuestionAnswer = {
      ...wedding,
      prompts: ['Combien de millions a-t-il dépensés ?']
    }
    const written = [
      '3 millions',
      'trois millions',
      '3000000',
      '3 000 000',
      '3.000.000',
      '3,000,000',
      'environ 3 millions',
      '3 millions de dollars'
    ]

    for (const guess of written) {
      expect(isRight(guess, wedding), guess).toBe(true)
      expect(isRight(guess, inMillions), guess).toBe(true)
      expect(isRight(guess, { ...wedding, answer: '3 000 000' }), guess).toBe(
        true
      )
    }

    expect(isRight('3', wedding)).toBe(false)
    expect(isRight('trois', inMillions)).toBe(true)
    expect(isRight('3 000 000', { ...inMillions, answer: '3' })).toBe(true)

    for (const guess of [
      '2',
      '2 millions',
      '3 milliards',
      '30 millions',
      '300 000',
      '3 ou 4 millions',
      'plus de 3 millions'
    ]) {
      expect(isRight(guess, wedding), guess).toBe(false)
      expect(isRight(guess, inMillions), guess).toBe(false)
    }

    expect(
      isRight('4.5 milliards', {
        ...wedding,
        answer: '4,5 mil milhões de anos',
        decoys: ['3,5 mil milhões de anos']
      })
    ).toBe(true)
  })

  it('[quiz] takes the number with its unit, another word or none, never another measure', () => {
    const moons: QuestionAnswer = {
      accepted: [],
      answer: 'Deux fois',
      decoys: ['Trois fois', 'Une fois', 'Jamais'],
      prompts: ['Combien de fois la Lune a-t-elle été détruite ?']
    }
    const hours: QuestionAnswer = {
      accepted: [],
      answer: '2',
      decoys: ['1', '3'],
      prompts: ["Combien d'heures dure le film ?"]
    }

    for (const guess of [
      '2',
      'Deux',
      'deux fois',
      '2 fois',
      'il y en a deux'
    ]) {
      expect(isRight(guess, moons), guess).toBe(true)
    }

    expect(isRight('deux heures', hours)).toBe(true)
    expect(isRight('2h', hours)).toBe(true)
    expect(isRight('deux minutes', hours)).toBe(false)
    expect(isRight('2 heures et demie', hours)).toBe(false)
  })

  it('[quiz] never forgives a number in words into another', () => {
    const age: QuestionAnswer = {
      accepted: [],
      answer: 'Soixante-dix',
      decoys: ['Vingt', 'Trente']
    }

    expect(isRight('soixante-six', age)).toBe(false)
    expect(isRight('soixante dix', age)).toBe(true)
    expect(isRight('70', age)).toBe(true)
  })

  it('[quiz] takes a line that holds the whole answer', () => {
    const named = (answer: string, decoys: string[] = []): QuestionAnswer => ({
      accepted: [],
      answer,
      decoys
    })
    const yoda = named('Yoda', ['Chewbacca', 'Mace Windu'])

    for (const guess of [
      'Maitre Yoda',
      'Yoda le maître jedi',
      'le petit Yoda',
      "c'est Yoda"
    ]) {
      expect(isRight(guess, yoda), guess).toBe(true)
    }

    for (const guess of [
      'maître Windu',
      'maître',
      'Yodas2',
      'Yoda ou Luke',
      'Yoda, Luke',
      'pas Yoda',
      'Yoda Chewbacca',
      'Yoda Luke Leia Vador'
    ]) {
      expect(isRight(guess, yoda), guess).toBe(false)
    }

    expect(isRight('Nigeria', named('Niger'))).toBe(false)
    expect(isRight('Guinée équatoriale', named('Guinée'))).toBe(false)
    expect(isRight('Soudan du Sud', named('Soudan'))).toBe(false)
    expect(isRight('Toy Story 2', named('Toy Story'))).toBe(false)
    expect(isRight('Rocky II', named('Rocky'))).toBe(false)
    expect(
      isRight('Prince Charles', named('Charles', ['Prince Charles']))
    ).toBe(false)
  })

  it('[quiz] takes a saint without the word where the question says it', () => {
    const saint: QuestionAnswer = {
      accepted: [],
      answer: 'Saint Paul',
      decoys: ['Saint Jean', 'Saint Marc'],
      prompts: ['Quel saint est tombé de cheval ?']
    }

    expect(isRight('Paul', saint)).toBe(true)
    expect(isRight('saint paul', { ...saint, answer: 'Paul' })).toBe(true)
    expect(isRight('Jean', saint)).toBe(false)
  })

  it('[quiz] keeps the words a decoy would answer with', () => {
    const question: QuestionAnswer = {
      accepted: [],
      answer: 'Saint Pierre',
      decoys: ['Pierre', 'Saint Paul', 'Saint Jean'],
      prompts: ['Quel saint garde les clés du paradis ?']
    }

    expect(isRight('Pierre', question)).toBe(false)
    expect(isRight('Saint Pierre', question)).toBe(true)
  })

  it('[quiz] never takes the question read back as its answer', () => {
    const question: QuestionAnswer = {
      accepted: ['Capital of Malta'],
      answer: 'Valletta',
      decoys: ['Rabat', 'Dakar', 'Hanoi'],
      prompts: ['What is the capital of Malta?']
    }

    expect(isRight('Malta', question)).toBe(false)
    expect(isRight('Valletta', question)).toBe(true)
  })

  it('[quiz] forgives a slipped finger in proportion to the answer', () => {
    expect(isRight('kate winslett')).toBe(true)
    expect(isRight('cate winslet')).toBe(true)
  })

  it('[quiz] takes an answer typed without its accents', () => {
    const question: QuestionAnswer = {
      accepted: [],
      answer: 'Léonard de Vinci',
      decoys: ['Michel-Ange', 'Raphaël', 'Donatello']
    }

    expect(isRight('leonard de vinci', question)).toBe(true)
  })

  /**
   * The one place this game parts company with the blind test's matcher, and
   * the reason it has to: the blind test looks for each half *inside* the line
   * because its single field holds two claims. A question holds one, and
   * searching within it pays a player for covering the field.
   */
  it('[quiz] refuses a line that hedges its way onto the answer', () => {
    const question: QuestionAnswer = {
      accepted: [],
      answer: 'Quatre',
      decoys: ['Deux', 'Trois', 'Cinq']
    }

    expect(isRight('quatre', question)).toBe(true)
    expect(isRight('trois ou quatre', question)).toBe(false)
    expect(isRight('deux trois quatre cinq', question)).toBe(false)
  })

  it('[quiz] takes a line that says the answer twice, every word used up', () => {
    const tower: QuestionAnswer = {
      accepted: ['Pise', 'Tour penchée'],
      answer: 'Tour de Pise',
      decoys: ['Tour Eiffel', 'Big Ben', 'Colisée']
    }

    expect(isRight('pise la tour de pise', tower)).toBe(true)
    expect(isRight('Pise, tour penchée', tower)).toBe(true)
    expect(isRight('pise ou big ben', tower)).toBe(false)
    expect(isRight('big ben pise', tower)).toBe(false)
    expect(isRight('pise tour eiffel', tower)).toBe(false)
  })

  it('[quiz] takes an answer led in by the words of its question', () => {
    const city: QuestionAnswer = {
      accepted: [],
      answer: 'Pise',
      decoys: ['La Valette', 'Melbourne', 'Damas'],
      prompts: ['Dans quelle ville se trouve la Tour de Pise ?']
    }
    const winner: QuestionAnswer = {
      accepted: [],
      answer: 'Federer',
      decoys: ['Nadal'],
      prompts: ['Qui a gagné en 2017, Nadal ou Federer ?']
    }

    expect(isRight('la tour de Pise', city)).toBe(true)
    expect(isRight('à Pise', city)).toBe(true)
    expect(isRight('la tour', city)).toBe(false)
    expect(isRight('la statue de Pise', city)).toBe(true)
    expect(isRight('Nadal Federer', winner)).toBe(false)
    expect(
      isRight('1914 1915', {
        accepted: [],
        answer: '1915',
        decoys: ['1916'],
        prompts: ['Quelle année suit 1914 ?']
      })
    ).toBe(false)
  })

  it('[quiz] takes the singular for the plural and back, unless the ending is the question', () => {
    const plural = (answer: string, decoys: string[] = []): QuestionAnswer => ({
      accepted: [],
      answer,
      decoys
    })

    expect(isRight('chien', plural('Des chiens'))).toBe(true)
    expect(isRight('dogs', plural('Dog', ['Cat']))).toBe(true)
    expect(isRight('gant blanc', plural('Gants blancs'))).toBe(true)
    expect(isRight('fox', plural('Foxes'))).toBe(true)
    expect(isRight('cherry', plural('Cherries'))).toBe(true)
    expect(isRight('tufão', plural('Tufões'))).toBe(true)
    expect(isRight('abdominal', plural('Abdominaux'))).toBe(true)
    expect(isRight('mal', plural('Maïs'))).toBe(false)
    expect(isRight('puit', plural('Puits', ['Puit', 'Puis']))).toBe(false)
  })

  it('[quiz] refuses the decoy written as a number beside an accepted spelling', () => {
    const question: QuestionAnswer = {
      accepted: [
        '2de Guerre mondiale',
        '2e Guerre mondiale',
        '2nde Guerre mondiale',
        'Guerre 1939-1945'
      ],
      answer: 'Seconde Guerre mondiale',
      decoys: ['Première Guerre mondiale', 'guerre de Sécession', 'Vikings']
    }

    expect(isRight('1ere guerre mondiale', question)).toBe(false)
    expect(isRight('guerre 1914-1918', question)).toBe(false)
    expect(isRight('2nde guerre mondiale', question)).toBe(true)
    expect(isRight('seconde guerre mondial', question)).toBe(true)
  })

  it('[quiz] takes any spelling the bank named as well as the answer', () => {
    const question: QuestionAnswer = {
      accepted: ['Cervin', 'Matterhorn'],
      answer: 'Le Cervin',
      decoys: ['Le Mont Blanc', 'La Jungfrau', 'Le Grand Combin']
    }

    expect(isRight('le cervin', question)).toBe(true)
    expect(isRight('cervin', question)).toBe(true)
    expect(isRight('matterhorn', question)).toBe(true)
    expect(isRight('mont blanc', question)).toBe(false)
  })

  /**
   * The bank is full of rows whose four candidates differ by a digit, and the
   * tolerance was wide enough to cross them: a room asked how long an otarie
   * holds its breath was offered five minutes and seven, and typing either
   * scored. The question's own decoys are what closes it — a slipped finger is
   * still forgiven, up to where the bank says a different answer starts.
   */
  it('[quiz] never forgives its way onto an answer the question calls wrong', () => {
    const question: QuestionAnswer = {
      accepted: [],
      answer: '5 minutes',
      decoys: ['7 minutes', '30 secondes', '2 heures']
    }

    expect(isRight('5 minutes', question)).toBe(true)
    expect(isRight('7 minutes', question)).toBe(false)
    expect(isRight('30 secondes', question)).toBe(false)
  })

  /**
   * The same rule is what makes a spelling question answerable at all: two
   * hundred rows ask which of `Accueil` and `Acueil` is the word, and a matcher
   * forgiving one correction answers it for the room.
   */
  it('[quiz] asks for the spelling when the spelling is the question', () => {
    const question: QuestionAnswer = {
      accepted: [],
      answer: 'Accueil',
      decoys: ['Acueil', 'Accueille', 'Aceuil']
    }

    expect(isRight('accueil', question)).toBe(true)
    expect(isRight('acueil', question)).toBe(false)
  })

  it('[quiz] takes a name typed family name first', () => {
    expect(isRight('Winslet Kate')).toBe(true)
    expect(
      isRight('Goldman Jean-Jacques', {
        ...QUESTION,
        answer: 'Jean-Jacques Goldman'
      })
    ).toBe(true)
    expect(isRight('Blanchett Cate')).toBe(false)
    expect(
      isRight('1916 1915', { accepted: [], answer: '1915 1916', decoys: [] })
    ).toBe(false)
  })

  it('[quiz] takes a person by the family name alone', () => {
    const goalkeeper: QuestionAnswer = {
      accepted: [],
      answer: 'Gianluigi Buffon',
      decoys: ['Dino Zoff', 'Luciano Bodini', 'Mattia Perin'],
      prompts: [
        'Quel gardien de but a joué dix-sept ans pour le club de la Juventus ?'
      ]
    }
    const painter: QuestionAnswer = {
      accepted: [],
      answer: 'Vincent van Gogh',
      decoys: ['Paul Gauguin', 'Claude Monet'],
      prompts: ['Who painted The Starry Night?']
    }

    expect(isRight('Buffon', goalkeeper)).toBe(true)
    expect(isRight('bufon', goalkeeper)).toBe(true)
    expect(isRight('Gianluigi', goalkeeper)).toBe(false)
    expect(isRight('Zoff', goalkeeper)).toBe(false)
    expect(isRight('Buffon Zoff', goalkeeper)).toBe(false)
    expect(isRight('van gogh', painter)).toBe(true)
    expect(isRight('Gogh', painter)).toBe(true)
  })

  it('[quiz] asks for the whole name when the family name settles nothing', () => {
    expect(
      isRight('Williams', {
        accepted: [],
        answer: 'Serena Williams',
        decoys: ['Venus Williams', 'Cori Gauff'],
        prompts: ['Who won the 2015 Wimbledon final?']
      })
    ).toBe(false)
    expect(
      isRight('Simpson', {
        accepted: [],
        answer: 'Bart Simpson',
        decoys: ['Milhouse Van Houten'],
        prompts: ['Who is the son of Homer Simpson?']
      })
    ).toBe(false)
    expect(
      isRight('Peninsula', {
        accepted: [],
        answer: 'Iberian Peninsula',
        decoys: ['Balkan Peninsula'],
        prompts: ['Which peninsula holds Spain and Portugal?']
      })
    ).toBe(false)
    expect(
      isRight('Los Angeles', {
        accepted: [],
        answer: 'Lakers de Los Angeles',
        decoys: ['Heat de Miami'],
        prompts: ['Dans quelle équipe qui a gagné en 2020 joue LeBron James ?']
      })
    ).toBe(false)
  })

  it('[quiz] asks for the whole name when the whole name is the question', () => {
    const hero: QuestionAnswer = {
      accepted: [],
      answer: 'Steven Grant Rogers',
      decoys: ['Tony Stark'],
      prompts: ['Which character leads the Avengers?']
    }

    expect(isRight('Rogers', hero)).toBe(true)
    expect(
      isRight('Rogers', {
        ...hero,
        prompts: ['Who is Captain America? Give his real full name.']
      })
    ).toBe(false)
  })

  it('[quiz] refuses an empty line rather than reading it as a match', () => {
    expect(isRight('')).toBe(false)
    expect(isRight('   ')).toBe(false)
  })
})

describe('answerInEveryLanguage', () => {
  const flagOfPortugal = {
    accepted: ['Portuguese Republic'],
    answer: { en: 'Portugal', fr: 'Portugal', pt: 'Portugal' },
    decoys: [
      { en: 'Spain', fr: 'Espagne', pt: 'Espanha' },
      { en: 'Morocco', fr: 'Maroc', pt: 'Marrocos' },
      { en: 'Italy', fr: 'Italie', pt: 'Itália' }
    ] as const
  }
  const flagOfGermany = {
    accepted: [],
    answer: { en: 'Germany', fr: 'Allemagne', pt: 'Alemanha' },
    decoys: [
      { en: 'Austria', fr: 'Autriche', pt: 'Áustria' },
      { en: 'Belgium', fr: 'Belgique', pt: 'Bélgica' },
      { en: 'Poland', fr: 'Pologne', pt: 'Polónia' }
    ] as const
  }

  const isRightIn = (
    guess: string,
    question: Parameters<typeof answerInEveryLanguage>[0]
  ): boolean =>
    gradeQuizGuess({ guess, question: answerInEveryLanguage(question) })
      .isCorrect

  it('[quiz] takes the answer in whichever language a seat types it', () => {
    expect(isRightIn('Germany', flagOfGermany)).toBe(true)
    expect(isRightIn('Allemagne', flagOfGermany)).toBe(true)
    expect(isRightIn('Alemanha', flagOfGermany)).toBe(true)
  })

  it('[quiz] keeps the spellings the row names beside the answers', () => {
    expect(isRightIn('Portuguese Republic', flagOfPortugal)).toBe(true)
  })

  it('[quiz] refuses a decoy named in any language', () => {
    expect(isRightIn('Espanha', flagOfPortugal)).toBe(false)
    expect(isRightIn('Autriche', flagOfGermany)).toBe(false)
  })

  it('[quiz] names a word shared by every language once', () => {
    expect(answerInEveryLanguage(flagOfPortugal)).toEqual({
      accepted: ['Portuguese Republic'],
      answer: 'Portugal',
      decoys: [
        'Spain',
        'Espagne',
        'Espanha',
        'Morocco',
        'Maroc',
        'Marrocos',
        'Italy',
        'Italie',
        'Itália'
      ],
      prompts: []
    })
  })
})
