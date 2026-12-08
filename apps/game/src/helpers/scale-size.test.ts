import { describe, expect, it } from 'vite-plus/test'

import { sizeMissOf, spokenSizeOf } from './scale-size'

describe('a size as a table says it', () => {
  it('[scale] says a size in the largest unit it reaches, whole from ten up', () => {
    expect(spokenSizeOf(330)).toEqual({ unit: 'metres', value: 330 })
    expect(spokenSizeOf(5.53)).toEqual({ unit: 'metres', value: 5.5 })
    expect(spokenSizeOf(0.42)).toEqual({ unit: 'centimetres', value: 42 })
    expect(spokenSizeOf(0.062)).toEqual({ unit: 'centimetres', value: 6.2 })
    expect(spokenSizeOf(0.0048)).toEqual({ unit: 'millimetres', value: 4.8 })
  })

  it('[scale] reads a miss as within a few per cent, or too big or too small', () => {
    expect(sizeMissOf(1.02)).toEqual({ kind: 'spotOn', percent: 2 })
    expect(sizeMissOf(1.31)).toEqual({ kind: 'tooBig', percent: 31 })
    expect(sizeMissOf(0.74)).toEqual({ kind: 'tooSmall', percent: 26 })
  })
})
