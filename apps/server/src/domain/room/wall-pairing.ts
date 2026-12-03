import { Result } from '@adrienlcp/result'

import type { WallPairingPollResponse } from '@melee/protocol/http'
import type { RoomCode, WallKey } from '@melee/protocol/identifiers'

import { isSameDigest, type SecretDigest } from './secret-digest'

/**
 * Long enough to walk from the television to wherever the host's phone is, and
 * short enough that a code left on a screen nobody paired stops meaning anything
 * before the evening is over.
 */
export const WALL_PAIRING_TTL_MS = 10 * 60 * 1000

/**
 * One code shown on one waiting screen. Where pairings are kept is the
 * runtime's. The waiting screen's secret is kept as its digest; the wall key
 * is kept as itself, because it is what the screen collects, and for no
 * longer than the screen takes to collect it.
 */
export type WallPairing = {
  expiresAt: number
  paired: { roomCode: RoomCode; wallKey: WallKey } | null
  secretDigest: SecretDigest
}

export const newWallPairing = ({
  now,
  secretDigest
}: {
  now: number
  secretDigest: SecretDigest
}): WallPairing => ({
  expiresAt: now + WALL_PAIRING_TTL_MS,
  paired: null,
  secretDigest
})

/**
 * A pairing stored before secrets were kept as digests, which held the host
 * token for the screen to collect: read as gone, so the screen draws a new
 * code — ten minutes is all such a pairing ever had left.
 */
export const wallPairingOf = (stored: StoredWallPairing): WallPairing | null =>
  'secretDigest' in stored ? stored : null

export type StoredWallPairing =
  | WallPairing
  | { expiresAt: number; secret: string }

export const isWallPairingLive = (pairing: WallPairing, now: number): boolean =>
  pairing.expiresAt > now

/**
 * The host's device vouching for a waiting screen. The token is checked by the
 * room that issued `wallKey`, because a pairing knows no rooms; this only
 * refuses a code that is not waiting. A second vouch overwrites the first,
 * which is the host correcting a wrong room before the screen collected it.
 */
export const vouchForWall = ({
  now,
  pairing,
  roomCode,
  wallKey
}: {
  now: number
  pairing: WallPairing | null
  roomCode: RoomCode
  wallKey: WallKey
}): Result<WallPairing, 'unknown_pairing'> =>
  pairing === null || !isWallPairingLive(pairing, now)
    ? Result.failure('unknown_pairing')
    : Result.success({ ...pairing, paired: { roomCode, wallKey } })

/**
 * Collected once: `remaining` is `null` on the read that hands the key over,
 * so a screen that polls again afterwards is told the pairing is gone rather
 * than handed the key a second time.
 */
export const collectWall = ({
  now,
  pairing,
  secretDigest
}: {
  now: number
  pairing: WallPairing | null
  /** Of the secret the polling screen presented. */
  secretDigest: SecretDigest
}): Result<
  { remaining: WallPairing | null; response: WallPairingPollResponse },
  'unknown_pairing'
> => {
  if (
    pairing === null ||
    !isWallPairingLive(pairing, now) ||
    !isSameDigest(pairing.secretDigest, secretDigest)
  ) {
    return Result.failure('unknown_pairing')
  }

  if (pairing.paired === null) {
    return Result.success({
      remaining: pairing,
      response: { status: 'waiting' }
    })
  }

  return Result.success({
    remaining: null,
    response: { ...pairing.paired, status: 'paired' }
  })
}
