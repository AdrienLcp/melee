import { describe, expect, it } from 'vite-plus/test'

import { ownLineId } from '@melee/core/room/evening-decks'

import type { Round } from '@/domain/room/room'

import { dealtLabelOf, isDealtFromBank } from './dealt-label'

const line = {
  en: 'Who reads the most?',
  fr: 'Qui lit le plus ?',
  pt: 'Quem lê?'
}

const mostLikely: Round['content'] = {
  ballots: [],
  kind: 'mostlikely',
  labels: line
}

describe('a dealt label', () => {
  it('[log] names a bank row in French', () => {
    expect(dealtLabelOf(mostLikely)).toBe('Qui lit le plus ?')
    expect(
      dealtLabelOf({
        kind: 'atlas',
        naming: null,
        placements: [],
        target: { countryCode: 'ITA', kind: 'country' }
      })
    ).toBe('Italie')
  })

  it.each([
    ['biggest', '7303', '7303 · le plus grand'],
    ['smallest', '7303', '7303 · le plus petit'],
    ['equation', '9+7=13', '9+7=13']
  ] as const)(
    '[log] says which end a matchstick number is pushed to: %s',
    (goal, glyphs, label) => {
      expect(
        dealtLabelOf({
          kind: 'matchsticks',
          moves: [],
          puzzle: { glyphs, goal },
          solutions: []
        })
      ).toBe(label)
    }
  )

  it('[log] names a round only when a bank dealt it, never a line the host wrote', () => {
    expect(
      isDealtFromBank({ content: mostLikely, dealtIds: ['mostlikely:12'] })
    ).toBe(true)
    expect(
      isDealtFromBank({
        content: mostLikely,
        dealtIds: [ownLineId({ game: 'mostlikely', text: line.en })]
      })
    ).toBe(false)
    expect(
      isDealtFromBank({ content: mostLikely, dealtIds: ['deck:abc:0'] })
    ).toBe(false)
  })
})
