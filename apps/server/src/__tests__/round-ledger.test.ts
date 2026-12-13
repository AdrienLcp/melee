import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'

import { DEFAULT_GAME_SETTINGS } from '@melee/protocol/game'
import type { RoomSettings } from '@melee/protocol/room'

import type { InProcessReportStore } from '@/infrastructure/node/in-process-report-store'

import { startRoomHarness } from './node-room-harness'
import {
  CATALOGUE,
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

let harness: RoomHarness & { reports: InProcessReportStore }

beforeEach(async () => {
  harness = await startRoomHarness()
})

afterEach(async () => {
  await harness.stop()
})

const revealedRoom = async () => {
  const { code, host } = await harness.openRoom(FAST_GAME)
  const alice = await harness.seat({ code, nickname: 'Alice' })
  await harness.seat({ code, nickname: 'Bob' })

  host.send({ type: 'host.startRound' })
  await waitFor(() => hostView(host)?.phase === 'playing', 'the round to play')

  const roundId = hostView(host)?.round?.id ?? ''

  alice.send({ roundId, type: 'player.buzz' })
  await waitFor(() => hostView(host)?.phase === 'buzzed', 'the buzz')
  host.send({ roundId, type: 'host.reveal' })
  await waitFor(() => harness.reports.roundRows.has(roundId), 'the round row')

  return { alice, host, roundId }
}

describe('the round ledger', () => {
  it('[ledger] writes one row per revealed round, labelled with its track and with no name', async () => {
    const { roundId } = await revealedRoom()
    const row = harness.reports.roundRows.get(roundId)

    expect(row).toMatchObject({
      game: 'blindtest',
      isDropped: false,
      isOwn: false,
      players: 2
    })
    expect(row?.contentId).toMatch(/^[1-4]$/)

    const track = CATALOGUE.find(({ id }) => String(id) === row?.contentId)

    expect(row?.label).toBe(`${track?.title} — ${track?.artist}`)

    const written = JSON.stringify([...harness.reports.roundRows.values()])

    for (const forbidden of ['Alice', 'Bob']) {
      expect(written).not.toContain(forbidden)
    }
  })

  it('[ledger] counts one flag per screen, taken back on a second tap', async () => {
    const { alice, host, roundId } = await revealedRoom()
    const flagsOf = () => harness.reports.roundRows.get(roundId)?.flags

    alice.send({ isFlagged: true, roundId, type: 'round.flag' })
    alice.send({ isFlagged: true, roundId, type: 'round.flag' })
    host.send({ isFlagged: true, roundId, type: 'round.flag' })
    await waitFor(() => flagsOf() === 2, 'two flags')
    await waitFor(
      () => playerView(alice)?.round?.isFlaggedForReview === true,
      'the flag on the seat’s view'
    )

    alice.send({ isFlagged: false, roundId, type: 'round.flag' })
    await waitFor(() => flagsOf() === 1, 'the flag taken back')
    await waitFor(
      () => playerView(alice)?.round?.isFlaggedForReview === false,
      'the flag gone from the seat’s view'
    )
    expect(hostView(host)?.round?.isFlaggedForReview).toBe(true)
  })

  it('[ledger] writes the table as it closes, under a random id', async () => {
    const { host } = await revealedRoom()
    const code = hostView(host)?.code ?? ''

    host.send({ type: 'host.closeRoom' })
    await waitFor(() => harness.reports.tableRows.size === 1, 'the table row')

    const [table] = [...harness.reports.tableRows.values()]

    expect(table).toMatchObject({
      ending: 'closed',
      games: ['blindtest'],
      hadWall: false,
      peakSeats: 2,
      rounds: 1
    })
    expect(table?.tableId).not.toContain(code)
  })

  it('[ledger] names the ready-made line-up the table loaded, and says it was changed', async () => {
    const onQuick: RoomSettings = {
      ...FAST_GAME,
      game: DEFAULT_GAME_SETTINGS.reflex,
      lineUp: (
        ['reflex', 'lights', 'swatch', 'innerclock', 'matchsticks'] as const
      ).map((game) => DEFAULT_GAME_SETTINGS[game]),
      roundCount: 10
    }
    const { host } = await harness.openRoom(onQuick)

    host.send({
      settings: { ...onQuick, roundCount: 30 },
      type: 'host.updateSettings'
    })
    await waitFor(
      () => hostView(host)?.settings.roundCount === 30,
      'the change'
    )
    host.send({ type: 'host.closeRoom' })
    await waitFor(() => harness.reports.tableRows.size === 1, 'the table row')

    expect([...harness.reports.tableRows.values()][0]).toMatchObject({
      isReadyMadeChanged: true,
      readyMade: 'quick'
    })
  })
})
