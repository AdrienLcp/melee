import { z } from 'zod'

import { localizedTextSchema } from '@melee/protocol/locale'
import { figureFileSchema, questionLanguages } from '@melee/protocol/question'

import { contentTiers } from '@melee/core/round/difficulty-draw'

import logicBank from './logic-bank.json' with { type: 'json' }
import type { BankedQuestion } from './question-bank'

/**
 * The logic rubric: a question answered by thinking rather than by knowing,
 * written once in every language. A figure is drawn by hand into
 * `scripts/logic-figures/<id>.svg` and copied under its content's name by
 * `scripts/build-logic-figures.ts`; a row with no drawing carries `null`.
 */
export const logicFamilies = [
  'figures',
  'sequences',
  'counting',
  'mechanisms',
  'riddles'
] as const

export const logicRowSchema = z.object({
  accepted: z.object({
    en: z.array(z.string().min(1)),
    fr: z.array(z.string().min(1)),
    pt: z.array(z.string().min(1))
  }),
  answer: localizedTextSchema,
  /** A letter answer is a pick with extra steps once typed: dealt to a `choice` room alone. */
  choiceOnly: z.boolean(),
  decoys: z.tuple([
    localizedTextSchema,
    localizedTextSchema,
    localizedTextSchema
  ]),
  family: z.enum(logicFamilies),
  figure: figureFileSchema.nullable(),
  /** Opaque, since a player is sent it: it names the drawing's source and nothing it shows. */
  id: z.string().regex(/^logic-\d{2,3}$/),
  note: localizedTextSchema,
  prompt: localizedTextSchema,
  tier: z.enum(contentTiers)
})

let logicQuestions: BankedQuestion[] | undefined

/** Every logic row, one question read in every language. */
export const bankedLogicQuestions = (): BankedQuestion[] => {
  logicQuestions ??= z
    .array(logicRowSchema)
    .parse(logicBank)
    .map((row) => ({
      accepted: [
        ...new Set(
          questionLanguages.flatMap((language) => [
            row.answer[language],
            ...row.accepted[language]
          ])
        )
      ],
      answer: row.answer,
      category: 'logic' as const,
      choiceOnly: row.choiceOnly,
      homeCountry: null,
      decoys: row.decoys,
      easyDecoys: null,
      figure: row.figure,
      flag: null,
      id: row.id,
      isAdult: false,
      isWellKnown: row.tier === 'easy',
      language: null,
      note: row.note,
      photo: null,
      prompt: row.prompt,
      rebus: null,
      silhouette: null,
      theme: `logic-${row.family}`,
      tier: row.tier
    }))

  return logicQuestions
}
