import { describe, expect, it } from 'vite-plus/test'

import type { PublicPlayer } from '@melee/protocol/room'
import type { Team } from '@melee/protocol/team'

import {
  placeTrackPawns,
  rankTrackPawns,
  scoreTargetOf,
  trackPawnsOf
} from './track-pawns'

const seat = (id: string, at: number | null, score = 0): PublicPlayer => ({
  board: at === null ? null : { case: at, move: 0 },
  colour: 1,
  head: 'round',
  id,
  isConnected: true,
  isReady: false,
  nickname: id,
  score
})

const team = (id: string, at: number | null, score = 0): Team => ({
  board: at === null ? null : { case: at, move: 0 },
  colour: 1,
  gain: 0,
  id,
  name: null,
  score,
  seatIds: []
})

describe('trackPawnsOf', () => {
  it('[board] walks a pawn per seat in a room with no team, each at its roster place', () => {
    const pawns = trackPawnsOf({
      players: [seat('ada', 0), seat('bob', 3)],
      teams: []
    })

    expect(
      pawns.map((pawn) => [
        pawn.id,
        pawn.kind,
        pawn.kind === 'seat' ? pawn.seat : null
      ])
    ).toEqual([
      ['ada', 'seat', 0],
      ['bob', 'seat', 1]
    ])
  })

  it('[board] walks the teams’ pawns, not their seats’, in a room in teams', () => {
    const pawns = trackPawnsOf({
      players: [seat('ada', null)],
      teams: [team('red', 2)]
    })

    expect(pawns.map((pawn) => [pawn.id, pawn.kind])).toEqual([['red', 'team']])
  })

  it('[board] has no pawn on a board that is off', () => {
    expect(
      trackPawnsOf({ players: [seat('ada', null)], teams: [team('red', null)] })
    ).toEqual([])
  })
})

describe('rankTrackPawns', () => {
  it('[board] puts the leader first and keeps a tie in roster order', () => {
    const ranked = rankTrackPawns(
      trackPawnsOf({
        players: [seat('ada', 2), seat('bob', 5), seat('cy', 2)],
        teams: []
      })
    )

    expect(ranked.map((pawn) => pawn.id)).toEqual(['bob', 'ada', 'cy'])
  })

  it('[board] keeps pawns on one case in roster order, whatever their scores', () => {
    const ranked = rankTrackPawns([
      ...trackPawnsOf({
        players: [seat('ada', 4, 440), seat('bob', 4, 445)],
        teams: []
      }),
      ...trackPawnsOf({
        players: [],
        teams: [team('red', 4, 300), team('blue', 4, 500)]
      })
    ])

    expect(ranked.map((pawn) => pawn.id)).toEqual(['ada', 'bob', 'red', 'blue'])
  })
})

describe('placeTrackPawns', () => {
  it('[board] shares a place between pawns on one case and skips the next', () => {
    const placed = placeTrackPawns(
      trackPawnsOf({
        players: [seat('ada', 2), seat('bob', 5), seat('cy', 5), seat('di', 1)],
        teams: []
      })
    )

    expect(placed.map(({ pawn, place }) => [pawn.id, place])).toEqual([
      ['bob', 1],
      ['cy', 1],
      ['ada', 3],
      ['di', 4]
    ])
  })

  it('[board] puts every pawn first while nobody has left the start', () => {
    const placed = placeTrackPawns(
      trackPawnsOf({ players: [seat('ada', 0), seat('bob', 0)], teams: [] })
    )

    expect(placed.map(({ place }) => place)).toEqual([1, 1])
  })
})

describe('scoreTargetOf', () => {
  it('[board] moves a seat’s pawn through the seat and a team’s through the team', () => {
    const [seatPawn, teamPawn] = [
      ...trackPawnsOf({ players: [seat('ada', 0)], teams: [] }),
      ...trackPawnsOf({ players: [], teams: [team('red', 0)] })
    ]

    expect(seatPawn && scoreTargetOf(seatPawn)).toEqual({
      kind: 'seat',
      playerId: 'ada'
    })
    expect(teamPawn && scoreTargetOf(teamPawn)).toEqual({
      kind: 'team',
      teamId: 'red'
    })
  })
})
