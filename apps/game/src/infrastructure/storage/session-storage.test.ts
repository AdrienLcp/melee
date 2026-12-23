import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'

import { roomCodeSchema } from '@melee/protocol/identifiers'

import {
  forgetSessionId,
  keepSession,
  SEATS_KEY,
  sessionIdFor
} from './session-storage'

const scope = {
  role: 'player',
  roomCode: roomCodeSchema.parse('ABCD')
} as const

describe('sessionIdFor', () => {
  let stored: Map<string, string>

  beforeEach(() => {
    stored = new Map()
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => stored.get(key) ?? null,
      removeItem: (key: string) => stored.delete(key),
      setItem: (key: string, value: string) => stored.set(key, value)
    })
  })

  afterEach(() => {
    forgetSessionId(scope)
    vi.unstubAllGlobals()
  })

  it('[first-visit] stores no seat before the room has answered', () => {
    sessionIdFor(scope)

    expect(stored.has(SEATS_KEY)).toBe(false)
  })

  it('[session] says hello under one id until the room answers, and stores that one', () => {
    const first = sessionIdFor(scope)

    expect(sessionIdFor(scope)).toBe(first)

    keepSession({ ...scope, sessionId: first })

    expect(stored.get(SEATS_KEY)).toContain(first)
    expect(sessionIdFor(scope)).toBe(first)
  })

  it('[session] mints another id once the seat is given back', () => {
    const first = sessionIdFor(scope)

    keepSession({ ...scope, sessionId: first })
    forgetSessionId(scope)

    expect(sessionIdFor(scope)).not.toBe(first)
  })
})
