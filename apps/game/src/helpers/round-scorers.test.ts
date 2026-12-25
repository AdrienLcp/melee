import { describe, expect, it } from 'vitest'

import type { Award } from '@melee/protocol/scoring'

import { roundPlaceOf } from './round-scorers'

const awardOf = ({
  distance,
  playerId,
  points
}: {
  distance: number
  playerId: string
  points: number
}): Award => ({
  isPerfect: false,
  isUnsent: false,
  playerId,
  points,
  scoredAfterMs: null,
  speedBonus: 0,
  verdict: { distance, kind: 'colour' }
})

const awards = [
  awardOf({ distance: 0.05, playerId: 'second', points: 60_000 }),
  awardOf({ distance: 0.01, playerId: 'first', points: 90_000 }),
  awardOf({ distance: 0.05, playerId: 'tied', points: 60_000 }),
  awardOf({ distance: 1, playerId: 'far', points: 0 })
]

const placesOn = (isOnTrack: boolean) =>
  awards.map(({ playerId }) => roundPlaceOf({ awards, isOnTrack, playerId }))

describe('roundPlaceOf', () => {
  it('[podium] shares a place between two seats paid alike, and gives none to a nought', () => {
    expect(placesOn(false)).toEqual([2, 1, 2, null])
  })

  it('[podium] ranks a track on the answer the same way', () => {
    expect(placesOn(true)).toEqual([2, 1, 2, null])
  })

  it('[podium] has no place for a seat the round holds no award for', () => {
    expect(
      roundPlaceOf({ awards, isOnTrack: true, playerId: 'silent' })
    ).toBeNull()
  })
})
