import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'

import { DEFAULT_BUZZER_SETTINGS } from '@melee/protocol/game'
import type { RoomSettings } from '@melee/protocol/room'

import { startRoomHarness } from './node-room-harness'
import {
  errorsIn,
  FAST_GAME,
  hostView,
  playerView,
  type RoomHarness,
  waitFor
} from './room-harness'

vi.mock('@/infrastructure/music/deezer-client', async () => {
  const { deezerClientStub } = await import('./room-harness')

  return deezerClientStub()
})

vi.mock('@/infrastructure/questions/question-bank', async () => {
  const { questionBankStub } = await import('./room-harness')

  return questionBankStub()
})

const EVENING: RoomSettings = {
  ...FAST_GAME,
  lineUp: [...FAST_GAME.lineUp, DEFAULT_BUZZER_SETTINGS],
  roundCount: 6
}

describe('a host changing what the room plays', () => {
  let harness: RoomHarness

  beforeEach(async () => {
    harness = await startRoomHarness()
  })

  afterEach(async () => {
    await harness.stop()
  })

  it('[change-game] goes back to the lobby from a round in play, every seat kept and nothing planned', async () => {
    const { code, host } = await harness.openRoom(EVENING)
    const anna = await harness.seat({ code, nickname: 'Anna' })
    const bruno = await harness.seat({ code, nickname: 'Bruno' })

    host.send({ type: 'host.startRound' })
    await waitFor(() => hostView(host)?.phase === 'playing', 'the clip')
    const annaId = playerView(anna)?.youId ?? ''
    host.send({
      change: { kind: 'points', points: 50_000 },
      target: { kind: 'seat', playerId: annaId },
      type: 'host.adjustScore'
    })
    await waitFor(
      () => hostView(host)?.players.some((seat) => seat.score > 0) === true,
      'the bonus'
    )

    host.send({ type: 'host.changeGame' })
    await waitFor(() => hostView(host)?.phase === 'lobby', 'the lobby')

    const view = hostView(host)
    expect(view?.round).toBeNull()
    expect(view?.settings.game).toBeNull()
    expect(view?.settings.lineUp).toEqual([])
    expect(view?.players.map((seat) => seat.nickname).toSorted()).toEqual([
      'Anna',
      'Bruno'
    ])
    expect(view?.players.every((seat) => seat.score === 0)).toBe(true)
    await waitFor(
      () =>
        playerView(anna)?.phase === 'lobby' &&
        playerView(bruno)?.phase === 'lobby',
      'both seats in the lobby'
    )
  })

  it('[change-game] is refused in the lobby, where the room is already choosing', async () => {
    const { host } = await harness.openRoom(EVENING)

    host.send({ type: 'host.changeGame' })
    await waitFor(
      () => errorsIn(host).some((error) => error.code === 'wrong_phase'),
      'the refusal'
    )

    expect(hostView(host)?.settings.lineUp).toHaveLength(2)
  })
})
