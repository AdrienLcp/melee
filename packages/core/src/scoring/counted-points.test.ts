import { describe, expect, it } from 'vite-plus/test'

import { POINT } from '@melee/protocol/scoring'

import { countedPoints } from './counted-points'

describe('what a round adds to a total', () => {
  it('[score] adds up to the figures the table reads', () => {
    const paid = [94_400, 94_400, 18_300]
    const printed = paid.map((points) => Math.round(points / POINT))

    expect(
      paid.reduce((total, points) => total + countedPoints(points), 0) / POINT
    ).toBe(printed.reduce((total, points) => total + points, 0))
  })
})
