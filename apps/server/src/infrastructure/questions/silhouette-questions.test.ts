import { readdirSync } from 'node:fs'
import { join } from 'node:path'

import { describe, expect, it } from 'vite-plus/test'

import { questionLanguages } from '@melee/protocol/question'

import { drawQuestion } from './question-bank'
import silhouetteDrawings from './silhouette-drawings.json' with { type: 'json' }
import {
  bankedSilhouetteDrawingQuestions,
  bankedSilhouetteQuestions,
  silhouetteDrawingSchema
} from './silhouette-questions'

const SERVED_SILHOUETTES = join(
  import.meta.dirname,
  '..',
  '..',
  '..',
  '..',
  'game',
  'public',
  'silhouettes'
)

const DRAWINGS_SOURCE = join(
  import.meta.dirname,
  '..',
  '..',
  '..',
  'scripts',
  'silhouette-drawings'
)

const drawings = silhouetteDrawingSchema.array().parse(silhouetteDrawings)

describe('the silhouettes rubric', () => {
  it('[silhouettes] asks about an outline the app serves', () => {
    const served = new Set(readdirSync(SERVED_SILHOUETTES))
    const missing = bankedSilhouetteQuestions().filter(
      (question) =>
        question.silhouette === null || !served.has(question.silhouette)
    )

    expect(missing.map(({ id }) => id)).toEqual([])
  })

  it('[silhouettes] stands every outline beside three other countries', () => {
    const lopsided = bankedSilhouetteQuestions().filter(({ answer, decoys }) =>
      questionLanguages.some(
        (language) =>
          new Set([answer, ...decoys].map((name) => name[language])).size !== 4
      )
    )

    expect(lopsided.map(({ id }) => id)).toEqual([])
  })

  it('[silhouettes] asks Germany once, read in every language', () => {
    const outlinesOfGermany = bankedSilhouetteQuestions().filter(
      ({ answer }) => answer.en === 'Germany'
    )

    expect(outlinesOfGermany).toHaveLength(1)
    expect(outlinesOfGermany[0]?.answer).toEqual({
      en: 'Germany',
      fr: 'Allemagne',
      pt: 'Alemanha'
    })
    expect(outlinesOfGermany[0]?.prompt).toEqual({
      en: 'Which country has this shape?',
      fr: 'Quel pays a cette forme ?',
      pt: 'Que país tem esta forma?'
    })
    expect(outlinesOfGermany[0]?.id).toMatch(/^silhouette-[0-9a-f]{12}$/)
  })

  it('[silhouettes] serves every drawing it deals, copied from its source', () => {
    const served = new Set(readdirSync(SERVED_SILHOUETTES))
    const drawn = new Set(readdirSync(DRAWINGS_SOURCE))
    const missing = drawings.filter(
      ({ file, id }) => !served.has(file) || !drawn.has(`${id}.svg`)
    )

    expect(missing.map(({ id }) => id)).toEqual([])
    expect(drawings.length).toBeGreaterThan(0)
  })

  it('[silhouettes] stands every drawing beside three others of its kind', () => {
    const kinds = new Map(drawings.map(({ id, kind }) => [id, kind]))
    const astray = drawings.filter(
      ({ decoys, id, kind }) =>
        new Set([id, ...decoys]).size !== 4 ||
        decoys.some((decoy) => kinds.get(decoy) !== kind)
    )

    expect(astray.map(({ id }) => id)).toEqual([])
    expect(new Set(drawings.map(({ id }) => id)).size).toBe(drawings.length)
  })

  it('[silhouettes] names a drawing by its file, never by what it shows', () => {
    const ids = bankedSilhouetteDrawingQuestions().map(({ id }) => id)

    expect(ids.every((id) => /^silhouette-[0-9a-f]{12}$/.test(id))).toBe(true)
  })

  it('[silhouettes] deals countries, landmarks, characters and animals in even shares', () => {
    const draws = Array.from({ length: 800 }, () =>
      drawQuestion({
        isFamilyFriendly: true,
        isUsable: () => true,
        playedIds: new Set(),
        settings: {
          categories: ['silhouettes'],
          difficulty: 'mixed',
          language: 'fr'
        }
      })
    )
    const countries = draws.filter(
      (question) => question?.prompt.fr === 'Quel pays a cette forme ?'
    ).length

    expect(countries).toBeGreaterThan(140)
    expect(countries).toBeLessThan(260)
  })
})
