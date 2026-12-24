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

  it('[own-sound] stays on for the table it was asked for, and off at the next', () => {
    expect(readOwnSound(HERE)).toBe(false)

    writeOwnSound({ ...HERE, isOn: true })

    expect(readOwnSound(HERE)).toBe(true)
    expect(readOwnSound(ELSEWHERE)).toBe(false)
    expect(readOwnSound({ ...HERE, role: 'host' })).toBe(false)
  })

  it('[own-sound] is forgotten once turned off', () => {
    writeOwnSound({ ...HERE, isOn: true })
    writeOwnSound({ ...HERE, isOn: false })

    expect(readOwnSound(HERE)).toBe(false)
  })
})
