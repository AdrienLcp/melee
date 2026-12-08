import { describe, expect, it } from 'vite-plus/test'

import {
  collectWall,
  newWallPairing,
  vouchForWall,
  WALL_PAIRING_TTL_MS,
  wallPairingOf
} from './wall-pairing'

const NOW = 1_786_215_000_000
const SECRET_DIGEST = 'digest-of-the-wall-secret'
const WALL_KEY = 'a-wall-key-of-24-letters'

const waiting = () => newWallPairing({ now: NOW, secretDigest: SECRET_DIGEST })

const paired = () => {
  const vouched = vouchForWall({
    now: NOW,
    pairing: waiting(),
    roomCode: 'K3M9',
    wallKey: WALL_KEY
  })

  if (vouched.status === 'failure') {
    throw new Error('a live pairing refused a vouch')
  }

  return vouched.data
}

describe('wall pairing', () => {
  it('[wall-pairing] keeps a screen waiting until the host vouches for it', () => {
    const pairing = waiting()

    expect(
      collectWall({ now: NOW, pairing, secretDigest: SECRET_DIGEST })
    ).toEqual({
      data: { remaining: pairing, response: { status: 'waiting' } },
      status: 'success'
    })
  })

  it('[wall-pairing] hands the wall key over once, to the screen holding the secret', () => {
    const pairing = paired()

    expect(
      collectWall({ now: NOW, pairing, secretDigest: 'x'.repeat(24) }).status
    ).toBe('failure')
    expect(
      collectWall({ now: NOW, pairing, secretDigest: SECRET_DIGEST })
    ).toEqual({
      data: {
        remaining: null,
        response: { roomCode: 'K3M9', status: 'paired', wallKey: WALL_KEY }
      },
      status: 'success'
    })
  })

  it('[wall-pairing] forgets a code nobody paired in time', () => {
    const later = NOW + WALL_PAIRING_TTL_MS

    expect(
      vouchForWall({
        now: later,
        pairing: waiting(),
        roomCode: 'K3M9',
        wallKey: WALL_KEY
      }).status
    ).toBe('failure')
    expect(
      collectWall({
        now: later,
        pairing: waiting(),
        secretDigest: SECRET_DIGEST
      }).status
    ).toBe('failure')
  })

  it('[wall-pairing] reads a pairing stored with its secret in clear as gone', () => {
    expect(
      wallPairingOf({ expiresAt: NOW + 1, secret: 'wall-secret-in-clear' })
    ).toBeNull()
    expect(wallPairingOf(waiting())).toEqual(waiting())
  })
})
