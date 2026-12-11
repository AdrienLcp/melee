import { z } from 'zod'

import type { QuestionLanguage } from '@melee/protocol/question'

import { meleeAttribution, readAuthoredList } from './authored-questions'
import type { IngestedQuestions } from './question-source'

/**
 * A question about a star — who sang it, who plays them, the name they were
 * born with — written here by hand, because the open banks reach a person only
 * askance, as a film's director or a book's author. Each language is its own
 * list rather than a translation, because a table's stars are its own.
 * `shape` is what the row asks about, kept so the spread can be read off the
 * file. Every fact is one that does not age: nothing about the news.
 */
const authoredCelebritySchema = z.object({
  accepted: z.array(z.string()),
  answer: z.string().min(1),
  decoys: z.tuple([z.string(), z.string(), z.string()]),
  id: z.string().regex(/^celebrities-(fr|en)-[a-z0-9-]+$/),
  isWellKnown: z.boolean(),
  note: z.string().nullable(),
  prompt: z.string().min(1).max(160),
  shape: z.enum([
    'career',
    'family',
    'nickname',
    'origin',
    'role',
    'song',
    'stageName'
  ])
})

/** Portugal's stars are written in `questions-pt.json` with the rest of its rows. */
type CelebrityListLanguage = Exclude<QuestionLanguage, 'pt'>

export const ingestCelebrities = (
  language: CelebrityListLanguage
): IngestedQuestions => {
  const celebrities = readAuthoredList({
    fileName: `celebrities-${language}.json`,
    schema: authoredCelebritySchema
  })

  return {
    attribution: meleeAttribution(language),
    questions: celebrities.map(({ shape, ...question }) => ({
      ...question,
      category: 'celebrities',
      choiceOnly: false,
      isAdult: false,
      language,
      theme: `celebrities/authored/${shape}`
    })),
    rejections: []
  }
}
