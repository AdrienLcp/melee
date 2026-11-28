import { describe, expect, it } from 'vitest'

import type { PlayedGame } from '@melee/protocol/played-game'

import { bestPerGame, gameTitlesOf, titlesBySeat } from './best-per-game'

const played = ({
  kind = 'quiz',
  lineUpAt = 0,
  roundCount = 4,
  totals
}: Partial<PlayedGame> & Pick<PlayedGame, 'totals'>): PlayedGame => ({
  kind,
  lineUpAt,
  roundCount,
  totals
})

const quiz = (totals: PlayedGame['totals'], roundCount = 4): PlayedGame =>
  played({ roundCount, totals })

describe('bestPerGame', () => {
  it('[best-per-game] crowns the highest total and averages it over every round the room played', () => {
    const [best] = bestPerGame({
      games: [
        quiz([
          { playerId: 'ada', points: 180_000 },
          { playerId: 'bo', points: 240_000 }
        ])
      ],
      seatIds: ['ada', 'bo']
    })

    expect(best?.bestIds).toEqual(['bo'])
    expect(best?.average).toBe(60_000)
  })

  it('[best-per-game] does not crown a latecomer on the one round it played', () => {
    const [best] = bestPerGame({
      games: [
        quiz([
          { playerId: 'ada', points: 200_000 },
          { playerId: 'late', points: 100_000 }
        ])
      ],
      seatIds: ['ada', 'late']
    })

    expect(best?.bestIds).toEqual(['ada'])
  })

  it('[best-per-game] crowns every seat sharing the best total', () => {
    const [best] = bestPerGame({
      games: [
        quiz([
          { playerId: 'ada', points: 90_000 },
          { playerId: 'bo', points: 90_000 },
          { playerId: 'cy', points: 10_000 }
        ])
      ],
      seatIds: ['ada', 'bo', 'cy']
    })

    expect(best?.bestIds).toEqual(['ada', 'bo'])
  })

  it('[best-per-game] crowns nobody on a game that paid nobody', () => {
    const [best] = bestPerGame({ games: [quiz([])], seatIds: ['ada'] })

    expect(best?.bestIds).toEqual([])
    expect(best?.average).toBe(0)
  })

  it('[best-per-game] passes over a seat that has left the table', () => {
    const [best] = bestPerGame({
      games: [
        quiz([
          { playerId: 'gone', points: 300_000 },
          { playerId: 'ada', points: 100_000 }
        ])
      ],
      seatIds: ['ada']
    })

    expect(best?.bestIds).toEqual(['ada'])
  })

  it('[best-per-game] counts one game once, whatever rubric, mode or replay it was played on', () => {
    const bests = bestPerGame({
      games: [
        played({
          lineUpAt: 0,
          roundCount: 2,
          totals: [{ playerId: 'ada', points: 150_000 }]
        }),
        played({ kind: 'reflex', lineUpAt: 1, roundCount: 1, totals: [] }),
        played({
          lineUpAt: 2,
          roundCount: 2,
          totals: [
            { playerId: 'ada', points: 10_000 },
            { playerId: 'bo', points: 120_000 }
          ]
        }),
        played({
          lineUpAt: null,
          roundCount: 1,
          totals: [{ playerId: 'bo', points: 60_000 }]
        })
      ],
      seatIds: ['ada', 'bo']
    })

    expect(bests.map((best) => best.kind)).toEqual(['quiz', 'reflex'])
    expect(bests[0]?.bestIds).toEqual(['bo'])
    expect(bests[0]?.average).toBe(36_000)
  })

  it('[best-per-game] ranks every paid seat on a game, a tie sharing its place', () => {
    const [best] = bestPerGame({
      games: [
        quiz([
          { playerId: 'ada', points: 50_000 },
          { playerId: 'bo', points: 90_000 },
          { playerId: 'cy', points: 50_000 },
          { playerId: 'di', points: 0 }
        ])
      ],
      seatIds: ['ada', 'bo', 'cy', 'di']
    })

    expect(
      best?.places.map(({ playerId, rank }) => `${playerId}:${rank}`)
    ).toEqual(['bo:1', 'ada:2', 'cy:2'])
  })

  it('[best-per-game] hands each seat the games it topped, a tie crowning both', () => {
    const titles = titlesBySeat(
      bestPerGame({
        games: [
          quiz([
            { playerId: 'ada', points: 90_000 },
            { playerId: 'bo', points: 90_000 }
          ]),
          played({
            kind: 'reflex',
            totals: [{ playerId: 'bo', points: 10_000 }]
          })
        ],
        seatIds: ['ada', 'bo']
      })
    )

    expect(titles.get('ada')).toEqual(['quiz'])
    expect(titles.get('bo')).toEqual(['quiz', 'reflex'])
  })

  it('[best-per-game] says nothing of an evening that played one game, however many rubrics', () => {
    const { bests, titles } = gameTitlesOf({
      games: [
        played({ lineUpAt: 0, totals: [{ playerId: 'ada', points: 10_000 }] }),
        played({ lineUpAt: 1, totals: [{ playerId: 'ada', points: 10_000 }] })
      ],
      seatIds: ['ada']
    })

    expect(bests).toEqual([])
    expect(titles.size).toBe(0)
  })
})
