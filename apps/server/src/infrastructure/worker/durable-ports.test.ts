import { describe, expect, it, vi } from 'vite-plus/test'

import { normalizeRoomCode } from '@melee/core/room/room-code'

type Reached = { jurisdiction: string | null; name: string }

const reached: Record<'RoomObject' | 'WallPairingObject', Reached[]> = {
  RoomObject: [],
  WallPairingObject: []
}

/**
 * Records the jurisdiction each id was named in, and answers as a room or a
 * pairing that opens on the first try.
 */
const namespaceRecording = (
  exported: keyof typeof reached,
  jurisdiction: string | null = null
): unknown => ({
  get: () => ({
    exists: async () => true,
    open: async () => ({ code: 'ROOM', hostToken: 'token' })
  }),
  idFromName: (name: string) => {
    reached[exported].push({ jurisdiction, name })

    return name
  },
  jurisdiction: (nested: string) => namespaceRecording(exported, nested)
})

vi.mock('cloudflare:workers', () => ({
  exports: {
    RoomObject: namespaceRecording('RoomObject'),
    WallPairingObject: namespaceRecording('WallPairingObject')
  }
}))

const { durableRoomDoor, durableWallPairings, roomObjectFor } =
  await import('./durable-ports')

describe('the Durable Object doors', () => {
  it('[jurisdiction] names every room in the eu namespace', async () => {
    const code = normalizeRoomCode('ABCD')

    if (code === null) {
      throw new Error('ABCD is a room code')
    }

    roomObjectFor(code)
    await durableRoomDoor.roomExists(code)
    await durableRoomDoor.openRoom({ games: ['buzzer'], locale: 'fr' })

    expect(reached.RoomObject.length).toBe(3)
    expect(
      reached.RoomObject.every(({ jurisdiction }) => jurisdiction === 'eu')
    ).toBe(true)
  })

  it('[jurisdiction] names every wall pairing in the eu namespace', async () => {
    await durableWallPairings.open()

    expect(reached.WallPairingObject.length).toBe(1)
    expect(reached.WallPairingObject[0]?.jurisdiction).toBe('eu')
  })
})
