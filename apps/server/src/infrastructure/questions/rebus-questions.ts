import { z } from 'zod'

import {
  type QuestionLanguage,
  questionLanguages,
  writtenInOneLanguage
} from '@melee/protocol/question'

import { contentTiers } from '@melee/core/round/difficulty-draw'

import type { BankedQuestion } from './question-bank'
import rebusEn from './rebus-en.json' with { type: 'json' }
import rebusFr from './rebus-fr.json' with { type: 'json' }
import rebusPt from './rebus-pt.json' with { type: 'json' }

/**
 * The rebus rubric: a title written in emojis, the room names it. Written here
 * by hand, each language its own list rather than a translation, because a
 * French table reads *poser un lapin* where an English one reads *piece of
 * cake*. Dealt beside the bank like the flags, since the bank is rebuilt from a
 * dozen downloads and a rebus needs none of them.
 */
export const authoredRebusSchema = z.object({
  accepted: z.array(z.string()),
  answer: z.string().min(1),
  decoys: z.tuple([z.string(), z.string(), z.string()]),
  id: z.string().regex(/^rebus-(en|fr|pt)-[a-z0-9-]+$/),
  kind: z.enum(['film', 'saying', 'series', 'song']),
  note: z.string().nullable(),
  rebus: z.string().min(1).max(64),
  tier: z.enum(contentTiers)
})

type RebusKind = z.infer<typeof authoredRebusSchema>['kind']

/**
 * What the room is asked to name. One chip holds films, songs and sayings, so a
 * typed answer has to know which it owes before four candidates say.
 */
const ASK_BY_KIND = {
  en: {
    film: 'Which film?',
    saying: 'Which saying?',
    series: 'Which series?',
    song: 'Which song?'
  },
  fr: {
    film: 'Quel film ?',
    saying: 'Quelle expression ?',
    series: 'Quelle série ?',
    song: 'Quelle chanson ?'
  },
  pt: {
    film: 'Que filme?',
    saying: 'Que expressão?',
    series: 'Que série?',
    song: 'Que canção?'
  }
} as const satisfies Record<QuestionLanguage, Record<RebusKind, string>>

export const AUTHORED_REBUSES = {
  en: rebusEn,
  fr: rebusFr,
  pt: rebusPt
} as const satisfies Record<QuestionLanguage, unknown>

let rebusQuestions: BankedQuestion[] | undefined

export const bankedRebusQuestions = (): BankedQuestion[] => {
  rebusQuestions ??= questionLanguages.flatMap((language) =>
    z
      .array(authoredRebusSchema)
      .parse(AUTHORED_REBUSES[language])
      .map(({ kind, rebus, ...row }) => ({
        ...row,
        ...writtenInOneLanguage({
          ...row,
          prompt: ASK_BY_KIND[language][kind]
        }),
        category: 'rebus' as const,
        choiceOnly: false,
        homeCountry: null,
        easyDecoys: null,
        figure: null,
        flag: null,
        isAdult: false,
        isWellKnown: row.tier === 'easy',
        language,
        photo: null,
        rebus,
        silhouette: null,
        theme: 'melee-rebus'
      }))
  )

  return rebusQuestions
}
