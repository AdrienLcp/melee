import { describe, expect, it } from 'vite-plus/test'

import {
  dealScalePair,
  isFairScalePair,
  MAX_SCALE_PAIR_RATIO,
  MIN_SCALE_PAIR_RATIO,
  sizeRatioOf
} from './scale-pairs'

const person = { heightMetres: 1.75, id: 'person' }
const giraffe = { heightMetres: 5.5, id: 'giraffe' }
const eiffel = { heightMetres: 330, id: 'eiffel-tower' }
const door = { heightMetres: 2.04, id: 'door' }

describe('a pair to resize', () => {
  it('[scale] asks for the target’s height over the reference’s', () => {
    expect(sizeRatioOf({ reference: person, target: giraffe })).toBeCloseTo(
      5.5 / 1.75
    )
  })

  it('[scale] refuses two figures near the same height, or too far apart to both be seen', () => {
    expect(isFairScalePair({ reference: person, target: giraffe })).toBe(true)
    expect(isFairScalePair({ reference: person, target: door })).toBe(false)
    expect(isFairScalePair({ reference: person, target: eiffel })).toBe(false)
    expect(isFairScalePair({ reference: person, target: person })).toBe(false)
    expect(MIN_SCALE_PAIR_RATIO).toBeLessThan(MAX_SCALE_PAIR_RATIO)
  })

  it('[scale] deals a target the room has not resized while one is left', () => {
    const figures = [person, giraffe, door]

    for (let draw = 0; draw < 20; draw += 1) {
      const pair = dealScalePair({
        figures,
        playedTargetIds: new Set(['giraffe'])
      })

      expect(pair?.target.id).not.toBe('giraffe')
      expect(pair && isFairScalePair(pair)).toBe(true)
    }
  })

  it('[scale] deals again once every target has had its turn, and nothing from a bank with no pair', () => {
    expect(
      dealScalePair({
        figures: [person, giraffe],
        playedTargetIds: new Set(['person', 'giraffe'])
      })
    ).not.toBeNull()
    expect(
      dealScalePair({ figures: [person, door], playedTargetIds: new Set() })
    ).toBeNull()
  })
})
