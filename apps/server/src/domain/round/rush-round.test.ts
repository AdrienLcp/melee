import { describe, expect, it } from 'vite-plus/test'

import { POINT } from '@melee/protocol/scoring'

import { generateHostToken } from '@melee/core/room/host-token'
import { burstsAfterMs } from '@melee/core/rush/pot'
import { COUNT_IN_LEAD_MS, RULE_COUNTDOWN_MS } from '@melee/core/time/count-in'

import { newRoom } from '@/domain/room/new-room'
import { joinAsPlayer } from '@/domain/room/room-service'

import { openRound, startRoundClock } from './round-service'
import { registerRushTake } from './rush-round'

const OPENED_AT = 1_000_000
const COUNTDOWN_MS = 3_000
/** The countdown phase: the room's count and the silent beat before it. */
const COUNT_IN_MS = RULE_COUNTDOWN_MS + COUNT_IN_LEAD_MS
const CLIMBS_FROM = OPENED_AT + COUNT_IN_MS
const CLIMB_MS = 25_000
const BURST = 64 * POINT
const BURSTS_AFTER_MS = burstsAfterMs({ burst: BURST, climbMs: CLIMB_MS })

const climbingRoom = () => {
  const room = newRoom({
    code: 'ABCD',
    games: ['rush'],
    hostTokenDigest: generateHostToken(),
    locale: 'fr',
    now: OPENED_AT
  })

  room.settings.countdownMs = COUNTDOWN_MS

  for (const name of ['Zoe', 'Yan']) {
    joinAsPlayer({
      askedPiece: null,
      newPlayerId: `player-${name}`,
      nickname: name,
      now: OPENED_AT,
      room,
      sessionId: `session-${name}`
    })
  }

  openRound({
    content: {
      burst: BURST,
      climbMs: CLIMB_MS,
      kind: 'rush',
      lastInId: null,
      takes: []
    },
    id: 'round-1',
    now: OPENED_AT,
    room
  })

  return room
}

const takeAt = (room: ReturnType<typeof climbingRoom>, now: number) =>
  registerRushTake({ now, playerId: 'player-Zoe', room, roundId: 'round-1' })

describe('a take against the server’s clock', () => {
  it('[rush] is refused before the pot moves, costing nothing', () => {
    const room = climbingRoom()

    expect(takeAt(room, OPENED_AT + 1_000)).toEqual({
      error: 'pot_not_climbing',
      status: 'failure'
    })

    startRoundClock({ now: CLIMBS_FROM, room, roundId: 'round-1' })

    expect(takeAt(room, CLIMBS_FROM + 1_000).status).toBe('success')
  })

  it('[rush] is paid on the millisecond before the burst', () => {
    const room = climbingRoom()

    startRoundClock({ now: CLIMBS_FROM, room, roundId: 'round-1' })

    expect(takeAt(room, CLIMBS_FROM + BURSTS_AFTER_MS - 1)).toEqual({
      data: 'taken',
      status: 'success'
    })
  })

  it('[rush] leaves a seat in when it lands on the burst, the server owning time', () => {
    const room = climbingRoom()

    startRoundClock({ now: CLIMBS_FROM, room, roundId: 'round-1' })

    expect(takeAt(room, CLIMBS_FROM + BURSTS_AFTER_MS)).toEqual({
      data: 'burst',
      status: 'success'
    })
    expect(
      room.round?.content.kind === 'rush' && room.round.content.takes
    ).toEqual([])
  })
})
