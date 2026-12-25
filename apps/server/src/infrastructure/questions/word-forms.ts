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
    code: 'ARG',
    adjectives: [
      'Argentinian',
      'Argentin',
      'Argentine',
      'Argentino',
      'Argentina'
    ]
  },
  {
    code: 'AUS',
    adjectives: [
      'Australian',
      'Australien',
      'Australienne',
      'Australiano',
      'Australiana'
    ]
  },
  {
    code: 'AUT',
    adjectives: [
      'Austrian',
      'Autrichien',
      'Autrichienne',
      'Austríaco',
      'Austríaca'
    ],
    states: ["empire d'Autriche"]
  },
  { code: 'BEL', adjectives: ['Belgian', 'Belge', 'Belga'] },
  { code: 'BFA', adjectives: ['Burkinabé', 'Burkinabè', 'Burquinense'] },
  {
    code: 'BRA',
    adjectives: [
      'Brazilian',
      'Brésilien',
      'Brésilienne',
      'Brasileiro',
      'Brasileira'
    ]
  },
  {
    code: 'BRB',
    adjectives: ['Barbadian', 'Barbadien', 'Barbadienne', 'Barbadense']
  },
  {
    code: 'CAN',
    adjectives: [
      'Canadian',
      'Canadien',
      'Canadienne',
      'Canadiano',
      'Canadiana',
      'Canadense'
    ]
  },
  {
    code: 'CHE',
    adjectives: ['Swiss', 'Suisse', 'Suissesse', 'Suíço', 'Suíça']
  },
  {
    code: 'CHN',
    adjectives: ['Chinese', 'Chinois', 'Chinoise', 'Chinês', 'Chinesa']
  },
  {
    code: 'CIV',
    adjectives: [
      'Ivorian',
      'Ivoirien',
      'Ivoirienne',
      'Marfinense',
      'Costa-marfinense'
    ]
  },
  {
    code: 'CMR',
    adjectives: [
      'Cameroonian',
      'Camerounais',
      'Camerounaise',
      'Camaronês',
      'Camaronesa'
    ]
  },
  {
    code: 'COL',
    adjectives: [
      'Colombian',
      'Colombien',
      'Colombienne',
      'Colombiano',
      'Colombiana'
    ]
  },
  {
    code: 'CPV',
    adjectives: [
      'Cape Verdean',
      'Cap-verdien',
      'Cap-verdienne',
      'Cabo-verdiano',
      'Cabo-verdiana'
    ]
  },
  {
    code: 'CUB',
    adjectives: ['Cuban', 'Cubain', 'Cubaine', 'Cubano', 'Cubana']
  },
  {
    code: 'DEU',
    adjectives: ['German', 'Allemand', 'Allemande', 'Alemão', 'Alemã'],
    states: [
      'royaume de Saxe',
      'royaume de Bavière',
      'électorat de Cologne',
      'Empire allemand'
    ]
  },
  {
    code: 'ECU',
    adjectives: [
      'Ecuadorian',
      'Équatorien',
      'Équatorienne',
      'Equatoriano',
      'Equatoriana'
    ]
  },
  {
    code: 'EGY',
    adjectives: ['Egyptian', 'Égyptien', 'Égyptienne', 'Egípcio', 'Egípcia']
  },
  {
    code: 'ESP',
    adjectives: ['Spanish', 'Espagnol', 'Espagnole', 'Espanhol', 'Espanhola']
  },
  {
    code: 'FRA',
    adjectives: ['French', 'Français', 'Française', 'Francês', 'Francesa'],
    states: ['royaume de France']
  },
  {
    code: 'GBR',
    adjectives: ['British', 'Britannique', 'Britânico', 'Britânica'],
    states: [
      "Royaume-Uni de Grande-Bretagne et d'Irlande",
      'royaume de Grande-Bretagne'
    ]
  },
  { code: 'GRC', adjectives: ['Greek', 'Grec', 'Grecque', 'Grego', 'Grega'] },
  {
    code: 'HUN',
    adjectives: ['Hungarian', 'Hongrois', 'Hongroise', 'Húngaro', 'Húngara']
  },
  {
    code: 'IND',
    adjectives: ['Indian', 'Indien', 'Indienne', 'Indiano', 'Indiana']
  },
  {
    code: 'IRL',
    adjectives: ['Irish', 'Irlandais', 'Irlandaise', 'Irlandês', 'Irlandesa']
  },
  {
    code: 'IRN',
    adjectives: ['Iranian', 'Iranien', 'Iranienne', 'Iraniano', 'Iraniana']
  },
  {
    code: 'IRQ',
    adjectives: ['Iraqi', 'Irakien', 'Irakienne', 'Iraquiano', 'Iraquiana']
  },
  {
    code: 'ISR',
    adjectives: [
      'Israeli',
      'Israélien',
      'Israélienne',
      'Israelita',
      'Israelense'
    ]
  },
  {
    code: 'ITA',
    adjectives: ['Italian', 'Italien', 'Italienne', 'Italiano', 'Italiana'],
    states: [
      "royaume d'Italie",
      'royaume de Naples',
      'république de Venise',
      'République florentine'
    ]
  },
  {
    code: 'JPN',
    adjectives: ['Japanese', 'Japonais', 'Japonaise', 'Japonês', 'Japonesa']
  },
  { code: 'KAZ', adjectives: ['Kazakh', 'Kazakhe', 'Cazaque'] },
  {
    code: 'KEN',
    adjectives: ['Kenyan', 'Kényan', 'Kényane', 'Queniano', 'Queniana']
  },
  {
    code: 'KHM',
    adjectives: [
      'Cambodian',
      'Cambodgien',
      'Cambodgienne',
      'Cambojano',
      'Cambojana'
    ]
  },
  {
    code: 'KOR',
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
    ]
  },
  {
    code: 'KWT',
    adjectives: [
      'Kuwaiti',
      'Koweïtien',
      'Koweïtienne',
      'Kuwaitiano',
      'Kuwaitiana'
    ]
  },
  {
    code: 'LBN',
    adjectives: ['Lebanese', 'Libanais', 'Libanaise', 'Libanês', 'Libanesa']
  },
  {
    code: 'MAR',
    adjectives: [
      'Moroccan',
      'Marocain',
      'Marocaine',
      'Marroquino',
      'Marroquina'
    ]
  },
  { code: 'MDA', adjectives: ['Moldovan', 'Moldave', 'Moldavo', 'Moldava'] },
  { code: 'MDG', adjectives: ['Malagasy', 'Malgache'] },
  {
    code: 'MEX',
    adjectives: ['Mexican', 'Mexicain', 'Mexicaine', 'Mexicano', 'Mexicana']
  },
  {
    code: 'MLI',
    adjectives: ['Malian', 'Malien', 'Malienne', 'Maliano', 'Maliana']
  },
  {
    code: 'NLD',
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
    states: ['Royaume des Pays-Bas', 'Provinces-Unies']
  },
  {
    code: 'NZL',
    adjectives: [
      'New Zealander',
      'Néo-zélandais',
      'Néo-zélandaise',
      'Neozelandês',
      'Neozelandesa'
    ]
  },
  {
    code: 'PAK',
    adjectives: [
      'Pakistani',
      'Pakistanais',
      'Pakistanaise',
      'Paquistanês',
      'Paquistanesa'
    ]
  },
  {
    code: 'PER',
    adjectives: ['Peruvian', 'Péruvien', 'Péruvienne', 'Peruano', 'Peruana']
  },
  {
    code: 'POL',
    adjectives: ['Polish', 'Polonais', 'Polonaise', 'Polaco', 'Polaca'],
    states: ['république des Deux Nations', 'couronne du royaume de Pologne']
  },
  {
    code: 'PRT',
    adjectives: [
      'Portuguese',
      'Portugais',
      'Portugaise',
      'Português',
      'Portuguesa'
    ],
    states: ['royaume de Portugal']
  },
  {
    code: 'ROU',
    adjectives: ['Romanian', 'Roumain', 'Roumaine', 'Romeno', 'Romena']
  },
  {
    code: 'RUS',
    adjectives: ['Russian', 'Russe', 'Russo', 'Russa'],
    states: ['Empire russe', 'tsarat de Moscou']
  },
  {
    code: 'SEN',
    adjectives: [
      'Senegalese',
      'Sénégalais',
      'Sénégalaise',
      'Senegalês',
      'Senegalesa'
    ]
  },
  {
    code: 'SRB',
    adjectives: ['Serbian', 'Serbe', 'Sérvio', 'Sérvia'],
    states: ['Despotat de Serbie']
  },
  {
    code: 'SWE',
    adjectives: ['Swedish', 'Suédois', 'Suédoise', 'Sueco', 'Sueca']
  },
  {
    code: 'TGO',
    adjectives: ['Togolese', 'Togolais', 'Togolaise', 'Togolês', 'Togolesa']
  },
  {
    code: 'TUN',
    adjectives: ['Tunisian', 'Tunisien', 'Tunisienne', 'Tunisino', 'Tunisina']
  },
  {
    code: 'USA',
    adjectives: [
      'American',
      'Américain',
      'Américaine',
      'Americano',
      'Americana',
      'Norte-americano',
      'Norte-americana'
    ]
  },
  {
    code: 'ZAF',
    adjectives: [
      'South African',
      'Sud-africain',
      'Sud-africaine',
      'Sul-africano',
      'Sul-africana'
    ]
  },
  {
    code: 'ZWE',
    adjectives: [
      'Zimbabwean',
      'Zimbabwéen',
      'Zimbabwéenne',
      'Zimbabuano',
      'Zimbabuana'
    ]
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
