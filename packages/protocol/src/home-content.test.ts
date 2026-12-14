import { describe, expect, it } from 'vite-plus/test'

import { isDealtHome } from './home-content'

describe('isDealtHome', () => {
  it('[home-content] deals a table its own country beside everyone’s, alone, or not at all', () => {
    const dealt = (homeContent: 'beside' | 'only' | 'none') =>
      (['FRA', 'PRT', null] as const).filter((rowCountry) =>
        isDealtHome({ homeContent, homeCountry: 'FRA', rowCountry })
      )

    expect(dealt('beside')).toEqual(['FRA', null])
    expect(dealt('only')).toEqual(['FRA'])
    expect(dealt('none')).toEqual([null])
  })

  it('[home-content] deals a table with no country everyone’s alone, whatever it chose', () => {
    for (const homeContent of ['beside', 'only', 'none'] as const) {
      expect(
        (['FRA', null] as const).filter((rowCountry) =>
          isDealtHome({ homeContent, homeCountry: null, rowCountry })
        )
      ).toEqual([null])
    }
  })
})
