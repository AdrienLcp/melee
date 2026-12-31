/* cspell:disable -- nationalities and colours in French, English and Portuguese */
import type { CountryCode } from '@melee/protocol/country-code'

import { normalizeAnswer } from '@melee/core/round/answer-matching'

import {
  acceptedCountryNamesInEveryLanguage,
  localizedCountryName
} from './country-answers'

/**
 * A people a question may ask about: what its country is called and how its
 * nationality is said, in both genders and the three languages.
 */
type Nation = {
  adjectives: readonly string[]
  /** What the country is called, for one the map has no code for. */
  names?: readonly string[]
  /**
   * States the bank answers with that a table calls by this nation. They are
   * recognised and never offered: _Venise_ is not an answer to _Naples_.
   */
  states?: readonly string[]
}

const NATIONS_ON_THE_MAP: readonly (Nation & { code: CountryCode })[] = [
  {
    adjectives: [
      'Argentinian',
      'Argentin',
      'Argentine',
      'Argentino',
      'Argentina'
    ],
    code: 'ARG'
  },
  {
    adjectives: [
      'Australian',
      'Australien',
      'Australienne',
      'Australiano',
      'Australiana'
    ],
    code: 'AUS'
  },
  {
    adjectives: [
      'Austrian',
      'Autrichien',
      'Autrichienne',
      'Austríaco',
      'Austríaca'
    ],
    code: 'AUT',
    states: ["empire d'Autriche"]
  },
  { adjectives: ['Belgian', 'Belge', 'Belga'], code: 'BEL' },
  { adjectives: ['Burkinabé', 'Burkinabè', 'Burquinense'], code: 'BFA' },
  {
    adjectives: [
      'Brazilian',
      'Brésilien',
      'Brésilienne',
      'Brasileiro',
      'Brasileira'
    ],
    code: 'BRA'
  },
  {
    adjectives: ['Barbadian', 'Barbadien', 'Barbadienne', 'Barbadense'],
    code: 'BRB'
  },
  {
    adjectives: [
      'Canadian',
      'Canadien',
      'Canadienne',
      'Canadiano',
      'Canadiana',
      'Canadense'
    ],
    code: 'CAN'
  },
  {
    adjectives: ['Swiss', 'Suisse', 'Suissesse', 'Suíço', 'Suíça'],
    code: 'CHE'
  },
  {
    adjectives: ['Chinese', 'Chinois', 'Chinoise', 'Chinês', 'Chinesa'],
    code: 'CHN'
  },
  {
    adjectives: [
      'Ivorian',
      'Ivoirien',
      'Ivoirienne',
      'Marfinense',
      'Costa-marfinense'
    ],
    code: 'CIV'
  },
  {
    adjectives: [
      'Cameroonian',
      'Camerounais',
      'Camerounaise',
      'Camaronês',
      'Camaronesa'
    ],
    code: 'CMR'
  },
  {
    adjectives: [
      'Colombian',
      'Colombien',
      'Colombienne',
      'Colombiano',
      'Colombiana'
    ],
    code: 'COL'
  },
  {
    adjectives: [
      'Cape Verdean',
      'Cap-verdien',
      'Cap-verdienne',
      'Cabo-verdiano',
      'Cabo-verdiana'
    ],
    code: 'CPV'
  },
  {
    adjectives: ['Cuban', 'Cubain', 'Cubaine', 'Cubano', 'Cubana'],
    code: 'CUB'
  },
  {
    adjectives: ['German', 'Allemand', 'Allemande', 'Alemão', 'Alemã'],
    code: 'DEU',
    states: [
      'royaume de Saxe',
      'royaume de Bavière',
      'électorat de Cologne',
      'Empire allemand'
    ]
  },
  {
    adjectives: [
      'Ecuadorian',
      'Équatorien',
      'Équatorienne',
      'Equatoriano',
      'Equatoriana'
    ],
    code: 'ECU'
  },
  {
    adjectives: ['Egyptian', 'Égyptien', 'Égyptienne', 'Egípcio', 'Egípcia'],
    code: 'EGY'
  },
  {
    adjectives: ['Spanish', 'Espagnol', 'Espagnole', 'Espanhol', 'Espanhola'],
    code: 'ESP'
  },
  {
    adjectives: ['French', 'Français', 'Française', 'Francês', 'Francesa'],
    code: 'FRA',
    states: ['royaume de France']
  },
  {
    adjectives: ['British', 'Britannique', 'Britânico', 'Britânica'],
    code: 'GBR',
    states: [
      "Royaume-Uni de Grande-Bretagne et d'Irlande",
      'royaume de Grande-Bretagne'
    ]
  },
  { adjectives: ['Greek', 'Grec', 'Grecque', 'Grego', 'Grega'], code: 'GRC' },
  {
    adjectives: ['Hungarian', 'Hongrois', 'Hongroise', 'Húngaro', 'Húngara'],
    code: 'HUN'
  },
  {
    adjectives: ['Indian', 'Indien', 'Indienne', 'Indiano', 'Indiana'],
    code: 'IND'
  },
  {
    adjectives: ['Irish', 'Irlandais', 'Irlandaise', 'Irlandês', 'Irlandesa'],
    code: 'IRL'
  },
  {
    adjectives: ['Iranian', 'Iranien', 'Iranienne', 'Iraniano', 'Iraniana'],
    code: 'IRN'
  },
  {
    adjectives: ['Iraqi', 'Irakien', 'Irakienne', 'Iraquiano', 'Iraquiana'],
    code: 'IRQ'
  },
  {
    adjectives: [
      'Israeli',
      'Israélien',
      'Israélienne',
      'Israelita',
      'Israelense'
    ],
    code: 'ISR'
  },
  {
    adjectives: ['Italian', 'Italien', 'Italienne', 'Italiano', 'Italiana'],
    code: 'ITA',
    states: [
      "royaume d'Italie",
      'royaume de Naples',
      'république de Venise',
      'République florentine'
    ]
  },
  {
    adjectives: ['Japanese', 'Japonais', 'Japonaise', 'Japonês', 'Japonesa'],
    code: 'JPN'
  },
  { adjectives: ['Kazakh', 'Kazakhe', 'Cazaque'], code: 'KAZ' },
  {
    adjectives: ['Kenyan', 'Kényan', 'Kényane', 'Queniano', 'Queniana'],
    code: 'KEN'
  },
  {
    adjectives: [
      'Cambodian',
      'Cambodgien',
      'Cambodgienne',
      'Cambojano',
      'Cambojana'
    ],
    code: 'KHM'
  },
  {
    adjectives: [
      'Korean',
      'South Korean',
      'Coréen',
      'Coréenne',
      'Sud-coréen',
      'Sud-coréenne',
      'Coreano',
      'Coreana',
      'Sul-coreano',
      'Sul-coreana'
    ],
    code: 'KOR'
  },
  {
    adjectives: [
      'Kuwaiti',
      'Koweïtien',
      'Koweïtienne',
      'Kuwaitiano',
      'Kuwaitiana'
    ],
    code: 'KWT'
  },
  {
    adjectives: ['Lebanese', 'Libanais', 'Libanaise', 'Libanês', 'Libanesa'],
    code: 'LBN'
  },
  {
    adjectives: [
      'Moroccan',
      'Marocain',
      'Marocaine',
      'Marroquino',
      'Marroquina'
    ],
    code: 'MAR'
  },
  { adjectives: ['Moldovan', 'Moldave', 'Moldavo', 'Moldava'], code: 'MDA' },
  { adjectives: ['Malagasy', 'Malgache'], code: 'MDG' },
  {
    adjectives: ['Mexican', 'Mexicain', 'Mexicaine', 'Mexicano', 'Mexicana'],
    code: 'MEX'
  },
  {
    adjectives: ['Malian', 'Malien', 'Malienne', 'Maliano', 'Maliana'],
    code: 'MLI'
  },
  {
    adjectives: [
      'Dutch',
      'Néerlandais',
      'Néerlandaise',
      'Hollandais',
      'Hollandaise',
      'Neerlandês',
      'Neerlandesa',
      'Holandês',
      'Holandesa'
    ],
    code: 'NLD',
    states: ['Royaume des Pays-Bas', 'Provinces-Unies']
  },
  {
    adjectives: [
      'New Zealander',
      'Néo-zélandais',
      'Néo-zélandaise',
      'Neozelandês',
      'Neozelandesa'
    ],
    code: 'NZL'
  },
  {
    adjectives: [
      'Pakistani',
      'Pakistanais',
      'Pakistanaise',
      'Paquistanês',
      'Paquistanesa'
    ],
    code: 'PAK'
  },
  {
    adjectives: ['Peruvian', 'Péruvien', 'Péruvienne', 'Peruano', 'Peruana'],
    code: 'PER'
  },
  {
    adjectives: ['Polish', 'Polonais', 'Polonaise', 'Polaco', 'Polaca'],
    code: 'POL',
    states: ['république des Deux Nations', 'couronne du royaume de Pologne']
  },
  {
    adjectives: [
      'Portuguese',
      'Portugais',
      'Portugaise',
      'Português',
      'Portuguesa'
    ],
    code: 'PRT',
    states: ['royaume de Portugal']
  },
  {
    adjectives: ['Romanian', 'Roumain', 'Roumaine', 'Romeno', 'Romena'],
    code: 'ROU'
  },
  {
    adjectives: ['Russian', 'Russe', 'Russo', 'Russa'],
    code: 'RUS',
    states: ['Empire russe', 'tsarat de Moscou']
  },
  {
    adjectives: [
      'Senegalese',
      'Sénégalais',
      'Sénégalaise',
      'Senegalês',
      'Senegalesa'
    ],
    code: 'SEN'
  },
  {
    adjectives: ['Serbian', 'Serbe', 'Sérvio', 'Sérvia'],
    code: 'SRB',
    states: ['Despotat de Serbie']
  },
  {
    adjectives: ['Swedish', 'Suédois', 'Suédoise', 'Sueco', 'Sueca'],
    code: 'SWE'
  },
  {
    adjectives: ['Togolese', 'Togolais', 'Togolaise', 'Togolês', 'Togolesa'],
    code: 'TGO'
  },
  {
    adjectives: ['Tunisian', 'Tunisien', 'Tunisienne', 'Tunisino', 'Tunisina'],
    code: 'TUN'
  },
  {
    adjectives: [
      'American',
      'Américain',
      'Américaine',
      'Americano',
      'Americana',
      'Norte-americano',
      'Norte-americana'
    ],
    code: 'USA'
  },
  {
    adjectives: [
      'South African',
      'Sud-africain',
      'Sud-africaine',
      'Sul-africano',
      'Sul-africana'
    ],
    code: 'ZAF'
  },
  {
    adjectives: [
      'Zimbabwean',
      'Zimbabwéen',
      'Zimbabwéenne',
      'Zimbabuano',
      'Zimbabuana'
    ],
    code: 'ZWE'
  }
]

const NATIONS_OFF_THE_MAP: readonly Nation[] = [
  {
    adjectives: ['English', 'Anglais', 'Anglaise', 'Inglês', 'Inglesa'],
    names: ['England', 'Angleterre', 'Inglaterra'],
    states: ["royaume d'Angleterre"]
  },
  {
    adjectives: ['Scottish', 'Écossais', 'Écossaise', 'Escocês', 'Escocesa'],
    names: ['Scotland', 'Écosse', 'Escócia'],
    states: ["Royaume d'Écosse"]
  },
  {
    adjectives: ['Welsh', 'Gallois', 'Galloise', 'Galês', 'Galesa'],
    names: ['Wales', 'Pays de Galles', 'País de Gales']
  },
  {
    adjectives: ['Kurdish', 'Kurd', 'Kurde', 'Curdo', 'Curda'],
    names: ['Kurdistan', 'Curdistão']
  },
  {
    adjectives: ['Soviet', 'Soviétique', 'Soviético', 'Soviética'],
    names: [
      'Soviet Union',
      'USSR',
      'Union soviétique',
      'URSS',
      'União Soviética'
    ]
  },
  {
    adjectives: ['Yugoslav', 'Yougoslave', 'Jugoslavo', 'Jugoslava'],
    names: ['Yugoslavia', 'Yougoslavie', 'Jugoslávia'],
    states: ['république fédérative socialiste de Yougoslavie']
  },
  {
    adjectives: [
      'Czechoslovak',
      'Tchécoslovaque',
      'Checoslovaco',
      'Checoslovaca'
    ],
    names: ['Czechoslovakia', 'Tchécoslovaquie', 'Checoslováquia']
  },
  {
    adjectives: ['Ottoman', 'Ottomane', 'Otomano', 'Otomana'],
    names: ['Ottoman Empire', 'Empire ottoman', 'Império Otomano']
  },
  {
    adjectives: [
      'Venetian',
      'Vénitien',
      'Vénitienne',
      'Veneziano',
      'Veneziana'
    ],
    names: ['Venice', 'Venise', 'Veneza'],
    states: ['république de Venise']
  },
  {
    adjectives: ['Florentine', 'Florentin', 'Florentino', 'Florentina'],
    names: ['Florence', 'Florença'],
    states: ['République florentine']
  },
  {
    adjectives: [
      'Neapolitan',
      'Napolitain',
      'Napolitaine',
      'Napolitano',
      'Napolitana'
    ],
    names: ['Naples', 'Nápoles'],
    states: ['royaume de Naples']
  },
  {
    adjectives: ['Saxon', 'Saxonne', 'Saxão', 'Saxã'],
    names: ['Saxony', 'Saxe', 'Saxónia'],
    states: ['royaume de Saxe']
  },
  {
    adjectives: ['Bavarian', 'Bavarois', 'Bavaroise', 'Bávaro', 'Bávara'],
    names: ['Bavaria', 'Bavière', 'Baviera'],
    states: ['royaume de Bavière']
  }
]

/** Every way one answer may be said, and what else the bank writes for it. */
type Forms = { recognised: ReadonlySet<string>; spellings: readonly string[] }

const formsFrom = ({
  spellings,
  states = []
}: {
  spellings: readonly string[]
  states?: readonly string[] | undefined
}): Forms => ({
  recognised: new Set([...spellings, ...states].map(normalizeAnswer)),
  spellings
})

const NATIONS: readonly Forms[] = [
  ...NATIONS_ON_THE_MAP.map(({ adjectives, code, states }) =>
    formsFrom({
      spellings: [
        ...Object.values(localizedCountryName(code)),
        ...acceptedCountryNamesInEveryLanguage(code),
        ...adjectives
      ],
      states
    })
  ),
  ...NATIONS_OFF_THE_MAP.map(({ adjectives, names = [], states }) =>
    formsFrom({ spellings: [...names, ...adjectives], states })
  )
]

/** A colour agrees with what wears it, and the question seldom says which: _la robe_ or _la couleur_. */
const COLOURS: readonly Forms[] = [
  ['Blanc', 'Blanche'],
  ['Bleu', 'Bleue'],
  ['Brun', 'Brune'],
  ['Gris', 'Grise'],
  ['Noir', 'Noire'],
  ['Roux', 'Rousse'],
  ['Vert', 'Verte'],
  ['Violet', 'Violette'],
  ['Amarelo', 'Amarela'],
  ['Branco', 'Branca'],
  ['Castanho', 'Castanha'],
  ['Preto', 'Preta', 'Negro', 'Negra'],
  ['Roxo', 'Roxa'],
  ['Vermelho', 'Vermelha']
].map((spellings) => formsFrom({ spellings }))

const ASKS_A_NATIONALITY =
  /nationalit|nacionalidade|citizen|citoyen|cidad[ãa]|\borigin(?!al)|\borigem|\bde quel(?:le)? (?:pays|nation|république)|inventé par un\b/iu

/** _Quelle langue parle-t-on…_ is not answered _Italie_. */
const ASKS_A_LANGUAGE = /\blang(?:ue|uage)|\bl[íi]ngua|\bidiom/iu

const ASKS_A_COLOUR = /\bcouleur|\bcor\b/iu

/**
 * The other forms of an answer that a question asking a nationality, an origin
 * or a colour takes: _Italie_ and _italien_ for _Italienne_, _belge_ for
 * _Belgique_, _blanc_ for _Blanche_. None where a decoy is another form of the
 * same word, because the question is then which form.
 */
export const wordFormsOf = ({
  answer,
  decoys,
  prompt
}: {
  answer: string
  decoys: readonly string[]
  prompt: string
}): string[] => {
  const asked = [
    ...(ASKS_A_NATIONALITY.test(prompt) && !ASKS_A_LANGUAGE.test(prompt)
      ? NATIONS
      : []),
    ...(ASKS_A_COLOUR.test(prompt) ? COLOURS : [])
  ]
  const key = normalizeAnswer(answer)
  const decoyKeys = decoys.map(normalizeAnswer)

  return asked
    .filter(
      ({ recognised }) =>
        recognised.has(key) && !decoyKeys.some((decoy) => recognised.has(decoy))
    )
    .flatMap(({ spellings }) => spellings)
    .filter((spelling) => normalizeAnswer(spelling) !== key)
}
