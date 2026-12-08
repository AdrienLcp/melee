import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'

import { findRoomEngine } from '@/infrastructure/node/in-process-rooms'

import { startRoomHarness } from './node-room-harness'
import { type RoomHarness, sessionIdOf } from './room-harness'

vi.mock('@/infrastructure/music/deezer-client', async () => {
  const { deezerClientStub } = await import('./room-harness')

  return deezerClientStub()
})

const ZOE_SESSION = 'zoe-session-of-the-test'

/** The room as `persist` receives it, maps and sets included. */
const storedText = (code: string): string =>
  JSON.stringify(findRoomEngine(code)?.room, (_key, value: unknown) =>
    value instanceof Map || value instanceof Set ? [...value] : value
  )

describe('the secrets a room keeps', () => {
  let harness: RoomHarness

  beforeEach(async () => {
    harness = await startRoomHarness()
  })

  afterEach(async () => {
    await harness.stop()
  })

  it('[room] keeps its token and every session id as digests, never in clear', async () => {
    const { code, host, hostToken } = await harness.openRoom()

    await harness.seat({ code, nickname: 'Zoe', sessionId: ZOE_SESSION })

    const stored = storedText(code)

    expect(stored).not.toContain(hostToken)
    expect(stored).not.toContain(ZOE_SESSION)
    expect(stored).not.toContain(sessionIdOf(host))
  })
})
