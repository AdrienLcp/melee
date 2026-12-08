import { describe, expect, it } from 'vite-plus/test'

import type { RushRoundContent } from '@melee/protocol/rush'

import { rushEndOf, rushMarkLevelsOf, rushSeatsOf } from './rush-seats'

const PLAYERS = [{ id: 'p0' }, { id: 'p1' }, { id: 'p2' }, { id: 'p3' }]

const contentOf = (over: Partial<RushRoundContent> = {}): RushRoundContent => ({
  burst: null,
  climbMs: 25_000,
  climbsFrom: 1_000,
  kind: 'rush',
  lastInId: null,
  takes: [],
  ...over
})

const statesOf = (
  content: RushRoundContent,
  over: {
    duelSeatIds?: readonly string[] | null
    openedWith?: readonly string[] | null
  } = {}
) =>
  rushSeatsOf({
    content,
    duelSeatIds: over.duelSeatIds ?? null,
    openedWith: over.openedWith ?? null,
    players: PLAYERS
  }).map(({ player, seat, state }) => [player.id, seat, state])

describe('rushSeatsOf', () => {
  it('[rush] keeps every seat in until it takes, while the burst is withheld', () => {
    const content = contentOf({
      takes: [{ atServerTime: 5_000, playerId: 'p2', points: 12_000 }]
    })

    expect(statesOf(content)).toEqual([
      ['p0', 0, 'in'],
      ['p1', 1, 'in'],
      ['p2', 2, 'taken'],
      ['p3', 3, 'in']
    ])
  })

  it('[rush] catches every seat that did not take once the burst is published', () => {
    const content = contentOf({
      burst: 40_000,
      takes: [{ atServerTime: 5_000, playerId: 'p1', points: 12_000 }]
    })

    expect(statesOf(content).map(([, , state]) => state)).toEqual([
      'burst',
      'taken',
      'burst',
      'burst'
    ])
  })

  it('[rush] names the seat the round ended on as the last one in', () => {
    const content = contentOf({
      burst: 90_000,
      lastInId: 'p3',
      takes: ['p0', 'p1', 'p2'].map((playerId, at) => ({
        atServerTime: 2_000 + at,
        playerId,
        points: 10_000 * (at + 1)
      }))
    })

    expect(statesOf(content).map(([, , state]) => state)).toEqual([
      'taken',
      'taken',
      'taken',
      'lastIn'
    ])
  })

  it('[rush] leaves out a latecomer and the seats a duel does not name, keeping roster places', () => {
    expect(
      statesOf(contentOf(), {
        duelSeatIds: ['p1', 'p3'],
        openedWith: ['p0', 'p1', 'p3']
      })
    ).toEqual([
      ['p1', 1, 'in'],
      ['p3', 3, 'in']
    ])
  })
})

describe('rushEndOf', () => {
  it('[rush] says nothing while the round runs', () => {
    expect(rushEndOf(contentOf())).toBeNull()
  })

  it('[rush] stops the pot at the burst when it burst', () => {
    expect(rushEndOf(contentOf({ burst: 61_000 }))).toEqual({
      hasBurst: true,
      points: 61_000
    })
  })

  it('[rush] stops the pot at the last take when the round ended on the seat left in', () => {
    const content = contentOf({
      burst: 90_000,
      lastInId: 'p1',
      takes: [
        { atServerTime: 2_000, playerId: 'p0', points: 18_000 },
        { atServerTime: 3_000, playerId: 'p2', points: 33_000 }
      ]
    })

    expect(rushEndOf(content)).toEqual({ hasBurst: false, points: 33_000 })
  })
})

describe('rushMarkLevelsOf', () => {
  it('[rush] stands takes far apart on the ruler on one level', () => {
    expect(
      rushMarkLevelsOf({ ats: [5, 20, 40, 61], mostLevels: 4, room: 9 })
    ).toEqual([0, 0, 0, 0])
  })

  it('[rush] lifts a take too near the one before it, and comes back down once clear', () => {
    expect(
      rushMarkLevelsOf({ ats: [5, 6, 6, 17, 22, 23], mostLevels: 8, room: 9 })
    ).toEqual([0, 1, 2, 0, 1, 2])
  })

  it('[rush] piles a crowd on the lowest levels rather than raising a tower', () => {
    const levels = rushMarkLevelsOf({
      ats: [3, 3, 4, 4, 5, 5, 6, 6, 7],
      mostLevels: 4,
      room: 3
    })

    expect(Math.max(...levels)).toBe(3)
    expect(levels).toEqual([0, 1, 2, 3, 0, 1, 2, 3, 0])
  })
})
