import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'

import { roomCodeSchema } from '@melee/protocol/identifiers'

import { readOwnSound, writeOwnSound } from './own-sound-storage'

const HERE = { role: 'player', roomCode: roomCodeSchema.parse('ABCD') } as const
const ELSEWHERE = { ...HERE, roomCode: roomCodeSchema.parse('EFGH') }

describe('the sound asked for on this screen', () => {
  beforeEach(() => {
    const kept = new Map<string, string>()

    vi.stubGlobal('localStorage', {
      getItem: (key: string) => kept.get(key) ?? null,
      removeItem: (key: string) => kept.delete(key),
      setItem: (key: string, value: string) => kept.set(key, value)
    })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('[own-sound] stays on for the table it was asked for, and unset at the next', () => {
    expect(readOwnSound(HERE)).toBeNull()

    writeOwnSound({ ...HERE, isOn: true })

    expect(readOwnSound(HERE)).toBe(true)
    expect(readOwnSound(ELSEWHERE)).toBeNull()
    expect(readOwnSound({ ...HERE, role: 'host' })).toBeNull()
  })

  it('[own-sound] stays off for the table it was turned off at, and unset at the next', () => {
    writeOwnSound({ ...HERE, isOn: false })

    expect(readOwnSound(HERE)).toBe(false)
    expect(readOwnSound(ELSEWHERE)).toBeNull()
  })

  it('[own-sound] is forgotten once the screen follows the room again', () => {
    writeOwnSound({ ...HERE, isOn: false })
    writeOwnSound({ ...HERE, isOn: null })

    expect(readOwnSound(HERE)).toBeNull()
  })
})
