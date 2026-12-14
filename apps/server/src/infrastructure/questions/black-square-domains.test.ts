import { describe, expect, it } from 'vite-plus/test'

import { blackSquareDomains } from '@melee/protocol/black-square'
import { difficulties } from '@melee/protocol/difficulty'

import {
  blackSquareThemePool,
  drawBlackSquareTheme,
  playedBlackSquareThemeId
} from './black-square-bank'
import { domainOfBlackSquareTheme } from './black-square-domains'

describe('the black square’s domains', () => {
  it('[black-square-domains] files every theme in the banks under one domain', () => {
    expect(
      blackSquareThemePool()
        .filter(({ id }) => domainOfBlackSquareTheme(id) === null)
        .map(({ id }) => id)
    ).toEqual([])
  })

  it.each(blackSquareDomains)(
    '[black-square-domains] deals %s alone an evening of every level',
    (domain) => {
      for (const difficulty of difficulties) {
        const playedIds = new Set<string>()

        for (let round = 0; round < 8; round += 1) {
          const theme = drawBlackSquareTheme({
            difficulty,
            domains: [domain],
            homeCountry: null,
            playedIds
          })

          expect(theme && domainOfBlackSquareTheme(theme.id)).toBe(domain)
          playedIds.add(playedBlackSquareThemeId(theme?.id ?? ''))
        }
      }
    }
  )

  it('[black-square-domains] goes on with every domain once the ones chosen are spent', () => {
    const playedIds = new Set(
      blackSquareThemePool()
        .filter(({ id }) => domainOfBlackSquareTheme(id) === 'world')
        .map(({ id }) => playedBlackSquareThemeId(id))
    )

    expect(
      drawBlackSquareTheme({
        difficulty: 'mixed',
        domains: ['world'],
        homeCountry: null,
        playedIds
      })
    ).not.toBeNull()
  })
})
