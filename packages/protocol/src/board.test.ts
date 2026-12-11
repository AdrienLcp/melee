import { describe, expect, it } from 'vite-plus/test'

import { boardSettingsSchema } from './board'

describe('board settings', () => {
  it('[board] reads a track stored on the retired rank strategy as the one rule left', () => {
    expect(
      boardSettingsSchema.parse({
        catchUp: false,
        kind: 'track',
        length: 40,
        strategy: 'rank'
      })
    ).toEqual({
      catchUp: false,
      kind: 'track',
      length: 40,
      strategy: 'onePointOneCase'
    })
  })

  it('[board] leaves catch-up off for a track stored before it existed', () => {
    expect(
      boardSettingsSchema.parse({
        kind: 'track',
        length: 40,
        strategy: 'onePointOneCase'
      })
    ).toMatchObject({ catchUp: false })
  })
})
