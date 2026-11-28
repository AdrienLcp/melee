import { z } from 'zod'

import {
  type CountryCode,
  countryCodeSchema
} from '@melee/protocol/country-code'
import { type LocalizedText, localizedTextSchema } from '@melee/protocol/locale'
import {
  questionLanguages,
  type SilhouetteFile,
  silhouetteFileSchema
} from '@melee/protocol/question'

import { contentTiers } from '@melee/core/round/difficulty-draw'

import {
  acceptedCountryNamesInEveryLanguage,
  localizedCountryName,
  localizedCountryNames
} from './country-answers'
import type { BankedQuestion } from './question-bank'
import silhouetteBank from './silhouette-bank.json' with { type: 'json' }
import silhouetteDrawings from './silhouette-drawings.json' with {
  type: 'json'
}

/**
 * The silhouettes rubric, dealt from `silhouette-bank.json` like the flags
 * from theirs: `scripts/build-silhouette-bank.ts` drew each outline once from
 * the atlas, and the answer is the name the map already gives the country.
 */
const silhouetteBankSchema = z.array(
  z.object({
    code: countryCodeSchema,
    decoys: z.tuple([countryCodeSchema, countryCodeSchema, countryCodeSchema]),
    easyDecoys: z.tuple([
      countryCodeSchema,
      countryCodeSchema,
      countryCodeSchema
    ]),
    file: silhouetteFileSchema,
    /** Measured on the drawn path by `scripts/outline-measure.ts`. */
    outline: z.object({
      compactness: z.number().positive(),
      elongation: z.number().min(1)
    }),
    tier: z.enum(contentTiers)
  })
)

/** How stretched and how compact a silhouette is drawn, which tells two outlines apart at a glance. */
export type SilhouetteOutline = z.infer<
  typeof silhouetteBankSchema
>[number]['outline']

const SILHOUETTE_PROMPT = {
  en: 'Which country has this shape?',
  fr: 'Quel pays a cette forme ?',
  pt: 'Que país tem esta forma?'
} as const satisfies LocalizedText

let silhouetteQuestions: BankedQuestion[] | undefined

/** Every outline, each one question read in every language; the id is the file's, never the country's. */
export const bankedSilhouetteQuestions = (): BankedQuestion[] => {
  silhouetteQuestions ??= silhouetteBankSchema
    .parse(silhouetteBank)
    .map((silhouette) => ({
      accepted: acceptedCountryNamesInEveryLanguage(silhouette.code),
      answer: localizedCountryName(silhouette.code),
      category: 'silhouettes' as const,
      choiceOnly: false,
      decoys: localizedCountryNames(silhouette.decoys),
      easyDecoys: localizedCountryNames(silhouette.easyDecoys),
      flag: null,
      id: `silhouette-${silhouette.file.replace('.svg', '')}`,
      isAdult: false,
      isWellKnown: silhouette.tier === 'easy',
      language: null,
      note: null,
      prompt: SILHOUETTE_PROMPT,
      rebus: null,
      silhouette: silhouette.file,
      theme: 'natural-earth',
      tier: silhouette.tier
    }))

  return silhouetteQuestions
}

let silhouetteFiles: ReadonlyMap<CountryCode, SilhouetteFile> | undefined

/** The country's outline, or `null` for one of the microstates the atlas cannot draw. */
export const silhouetteFileOf = (code: CountryCode): SilhouetteFile | null => {
  silhouetteFiles ??= new Map(
    silhouetteBankSchema
      .parse(silhouetteBank)
      .map(({ code, file }) => [code, file])
  )

  return silhouetteFiles.get(code) ?? null
}

let silhouetteOutlines: ReadonlyMap<CountryCode, SilhouetteOutline> | undefined

/** How the country's silhouette is shaped, or `null` for a country the rubric draws no outline of. */
export const silhouetteOutlineOf = (
  code: CountryCode
): SilhouetteOutline | null => {
  silhouetteOutlines ??= new Map(
    silhouetteBankSchema
      .parse(silhouetteBank)
      .map(({ code, outline }) => [code, outline])
  )

  return silhouetteOutlines.get(code) ?? null
}

/**
 * The drawings the rubric deals beside the countries — landmarks, characters
 * and animals — each one drawn by hand into `scripts/silhouette-drawings/` and
 * copied under its content's name by `scripts/build-silhouette-drawings.ts`.
 * A drawing's decoys are other drawings of its kind, named by their `id`, which
 * never leaves the server: the round's id is the file's, like a country's.
 */
export const silhouetteDrawingKinds = [
  'animal',
  'character',
  'landmark'
] as const

const acceptedSchema = z.object({
  en: z.array(z.string().min(1)),
  fr: z.array(z.string().min(1)),
  pt: z.array(z.string().min(1))
})

export const silhouetteDrawingSchema = z.object({
  accepted: acceptedSchema,
  answer: localizedTextSchema,
  decoys: z.tuple([z.string(), z.string(), z.string()]),
  file: silhouetteFileSchema,
  id: z.string().regex(/^[a-z0-9-]+$/),
  kind: z.enum(silhouetteDrawingKinds),
  tier: z.enum(contentTiers)
})

type SilhouetteDrawingKind = (typeof silhouetteDrawingKinds)[number]

/** What the room is asked to name, so a typed answer knows what it owes before four candidates say. */
const DRAWING_PROMPTS = {
  animal: {
    en: 'Which animal has this silhouette?',
    fr: 'Quel animal a cette silhouette ?',
    pt: 'Que animal tem esta silhueta?'
  },
  character: {
    en: 'Which character has this silhouette?',
    fr: 'Quel personnage a cette silhouette ?',
    pt: 'Que personagem tem esta silhueta?'
  },
  landmark: {
    en: 'Which landmark has this silhouette?',
    fr: 'Quel monument a cette silhouette ?',
    pt: 'Que monumento tem esta silhueta?'
  }
} as const satisfies Record<SilhouetteDrawingKind, LocalizedText>

let drawingQuestions: BankedQuestion[] | undefined

/**
 * Every drawing, one question read in every language. `theme` names the kind,
 * which is what `drawQuestion` deals in equal shares inside the rubric: a
 * hundred and seventy countries beside twenty animals would otherwise make an
 * animal a round in ten.
 */
export const bankedSilhouetteDrawingQuestions = (): BankedQuestion[] => {
  drawingQuestions ??= (() => {
    const drawings = z.array(silhouetteDrawingSchema).parse(silhouetteDrawings)
    const answers = new Map(
      drawings.map((drawing) => [drawing.id, drawing.answer])
    )
    const answerOf = (id: string): LocalizedText => {
      const answer = answers.get(id)

      if (answer === undefined) {
        throw new Error(`No silhouette drawing is called ${id}`)
      }

      return answer
    }

    return drawings.map((drawing) => ({
      accepted: [
        ...new Set(
          questionLanguages.flatMap((language) => [
            drawing.answer[language],
            ...drawing.accepted[language]
          ])
        )
      ],
      answer: drawing.answer,
      category: 'silhouettes' as const,
      choiceOnly: false,
      decoys: [
        answerOf(drawing.decoys[0]),
        answerOf(drawing.decoys[1]),
        answerOf(drawing.decoys[2])
      ],
      easyDecoys: null,
      flag: null,
      id: `silhouette-${drawing.file.replace('.svg', '')}`,
      isAdult: false,
      isWellKnown: drawing.tier === 'easy',
      language: null,
      note: null,
      prompt: DRAWING_PROMPTS[drawing.kind],
      rebus: null,
      silhouette: drawing.file,
      theme: `drawn-${drawing.kind}`,
      tier: drawing.tier
    }))
  })()

  return drawingQuestions
}
