import { readdirSync } from 'node:fs'
import { join } from 'node:path'

import { describe, expect, it } from 'vite-plus/test'

import { questionLanguages } from '@melee/protocol/question'

import logicBank from './logic-bank.json' with { type: 'json' }
import {
  bankedLogicQuestions,
  logicFamilies,
  logicRowSchema
} from './logic-questions'
import { drawQuestion } from './question-bank'

const SERVED_FIGURES = join(
  import.meta.dirname,
  '..',
  '..',
  '..',
  '..',
  'game',
  'public',
  'figures'
)

const FIGURES_SOURCE = join(
  import.meta.dirname,
  '..',
  '..',
  '..',
  'scripts',
  'logic-figures'
)

const rows = logicRowSchema.array().parse(logicBank)

describe('the logic rubric', () => {
  it('[logic] serves every figure it deals, and deals every figure drawn', () => {
    const served = new Set(readdirSync(SERVED_FIGURES))
    const drawn = new Set(
      readdirSync(FIGURES_SOURCE).map((file) => file.replace('.svg', ''))
    )
    const astray = rows.filter(
      ({ figure, id }) =>
        drawn.has(id) !== (figure !== null) ||
        (figure !== null && !served.has(figure))
    )

    expect(astray.map(({ id }) => id)).toEqual([])
    expect(
      [...drawn].filter((id) => !rows.some((row) => row.id === id))
    ).toEqual([])
  })

  it('[logic] stands every answer beside three different decoys, in every language', () => {
    const lopsided = bankedLogicQuestions().filter(({ answer, decoys }) =>
      questionLanguages.some(
        (language) =>
          new Set([answer, ...decoys].map((text) => text[language])).size !== 4
      )
    )

    expect(lopsided.map(({ id }) => id)).toEqual([])
  })

  it('[logic] holds sixty rows, each family its share and each tier a third', () => {
    const families = Map.groupBy(rows, ({ family }) => family)
    const tiers = Map.groupBy(rows, ({ tier }) => tier)

    expect(rows).toHaveLength(60)
    expect(new Set(rows.map(({ id }) => id)).size).toBe(60)
    expect(logicFamilies.map((family) => families.get(family)?.length)).toEqual(
      [15, 12, 10, 10, 13]
    )
    expect([...tiers.values()].map((tier) => tier.length)).toEqual([20, 20, 20])
  })

  it('[logic] deals all five families to a quiz on logic alone, in any language', () => {
    const themes = new Set(
      Array.from({ length: 400 }, () =>
        drawQuestion({
          isFamilyFriendly: true,
          isUsable: () => true,
          playedIds: new Set(),
          settings: {
            categories: ['logic'],
            difficulty: 'mixed',
            language: 'pt'
          }
        })
      ).map((question) => question?.theme)
    )

    expect(themes).toEqual(
      new Set(logicFamilies.map((family) => `logic-${family}`))
    )
  })
})
