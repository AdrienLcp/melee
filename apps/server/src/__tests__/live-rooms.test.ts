import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'

import { startRoomHarness } from './node-room-harness'
import { FAST_GAME, hostView, waitFor } from './room-harness'

vi.mock('@/infrastructure/questions/question-bank', async () => {
  const { questionBankStub } = await import('./room-harness')

  return questionBankStub()
})

vi.mock('@/infrastructure/music/deezer-client', async () => {
  const { deezerClientStub } = await import('./room-harness')

  return deezerClientStub()
})

describe('live rooms and what a room reports', () => {
  let harness: Awaited<ReturnType<typeof startRoomHarness>>

  beforeEach(async () => {
    harness = await startRoomHarness()
  })

  afterEach(async () => {
    await harness.stop()
  })

  it('[live-rooms] writes a row once a room gains a seat and as it closes, and never a name', async () => {
    const { code, host } = await harness.openRoom(FAST_GAME)
    const rowOf = () => harness.reports.liveRoomRows.get(code)

    await harness.seat({ code, nickname: 'Zoe Martin' })
    await waitFor(() => rowOf()?.seatCount === 1, 'the seat to be counted')

    expect(rowOf()).toMatchObject({
      closedAt: null,
      code,
      game: 'blindtest',
      phase: 'lobby',
      wallCount: 0
    })
    expect(JSON.stringify(rowOf())).not.toContain('Zoe')

    host.send({ type: 'host.closeRoom' })
    await waitFor(() => rowOf()?.closedAt != null, 'the room to say it closed')
  })

  it('[live-rooms] keeps no row of a room nobody sat in, open or closed', async () => {
    const { code, host } = await harness.openRoom(FAST_GAME)

    expect(harness.reports.liveRoomRows.has(code)).toBe(false)

    host.send({ type: 'host.closeRoom' })
    await waitFor(
      () => host.frames.some(({ message }) => message.type === 'error'),
      'the room to close'
    )

    expect(harness.reports.liveRoomRows.has(code)).toBe(false)
  })

  it('[live-rooms] follows the phase as a round opens', async () => {
    const { code, host } = await harness.openRoom(FAST_GAME)

    await harness.seat({ code, nickname: 'Zoe' })
    host.send({ type: 'host.startRound' })

    await waitFor(
      () => harness.reports.liveRoomRows.get(code)?.phase === 'playing',
      'the row to reach the round'
    )
    expect(harness.reports.liveRoomRows.get(code)?.roundIndex).toBe(1)
  })

  it('[reports] keeps the clip a speaking console reports silent as a server row', async () => {
    const { code, host } = await harness.openRoom(FAST_GAME)

    await harness.seat({ code, nickname: 'Zoe' })
    host.send({ type: 'host.startRound' })
    await waitFor(() => hostView(host)?.phase === 'playing', 'the clip')

    const roundId = hostView(host)?.round?.id ?? 'no-round'

    host.send({ fault: 'blocked', roundId, type: 'speaker.reportClip' })
    await waitFor(
      () => harness.reports.kept.some((row) => row.kind === 'clip-reported'),
      'the server to keep the report'
    )

    expect(
      harness.reports.kept.find((row) => row.kind === 'clip-reported')
    ).toMatchObject({
      code: 'blocked',
      game: 'blindtest',
      role: 'host',
      roomCode: code,
      source: 'server'
    })
  })

  it('[reports] keeps one row per speaker a round, however often its clip is reported', async () => {
    const { code, host } = await harness.openRoom(FAST_GAME)

    await harness.seat({ code, nickname: 'Zoe' })
    host.send({ type: 'host.startRound' })
    await waitFor(() => hostView(host)?.phase === 'playing', 'the clip')

    const roundId = hostView(host)?.round?.id ?? 'no-round'
    const clipRows = () =>
      harness.reports.kept.filter((row) => row.kind === 'clip-reported')

    host.send({ fault: 'blocked', roundId, type: 'speaker.reportClip' })
    host.send({ fault: 'stalled', roundId, type: 'speaker.reportClip' })
    host.send({ fault: 'blocked', roundId, type: 'speaker.reportClip' })

    // A ping sent behind them is answered once all three were read.
    const pongs = () =>
      host.frames.filter(({ message }) => message.type === 'time.pong').length
    const before = pongs()

    host.send({ clientSentAt: 0, type: 'time.ping' })
    await waitFor(() => pongs() > before, 'the reports to be read')
    await waitFor(() => clipRows().length > 0, 'the first row')

    expect(clipRows()).toHaveLength(1)
    expect(clipRows()[0]).toMatchObject({ code: 'blocked' })
  })
})
