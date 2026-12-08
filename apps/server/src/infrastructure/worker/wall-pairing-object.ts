import { Result } from '@adrienlcp/result'
import { DurableObject } from 'cloudflare:workers'

import type { WallPairingPollResponse } from '@melee/protocol/http'
import type { RoomCode, WallKey } from '@melee/protocol/identifiers'

import {
  collectWall,
  isWallPairingLive,
  newWallPairing,
  type StoredWallPairing,
  vouchForWall,
  type WallPairing,
  wallPairingOf
} from '@/domain/room/wall-pairing'
import { nowMs } from '@/infrastructure/clock'
import { digestOf } from '@/infrastructure/secret-digest'

const PAIRING_KEY = 'pairing'

/**
 * One pairing code, named by it. Its own object because a pairing is made
 * before the room it will join is known, and its alarm is its expiry.
 */
export class WallPairingObject extends DurableObject<Env> {
  open(secret: string): boolean {
    if (this.live() !== null) {
      return false
    }

    const pairing = newWallPairing({
      now: nowMs(),
      secretDigest: digestOf(secret)
    })

    this.ctx.storage.kv.put(PAIRING_KEY, pairing)
    void this.ctx.storage.setAlarm(pairing.expiresAt)

    return true
  }

  isLive(): boolean {
    return this.live() !== null
  }

  pair({
    roomCode,
    wallKey
  }: {
    roomCode: RoomCode
    wallKey: WallKey
  }): Result<void, 'unknown_pairing'> {
    const vouched = vouchForWall({
      now: nowMs(),
      pairing: this.live(),
      roomCode,
      wallKey
    })

    if (vouched.status === 'failure') {
      return vouched
    }

    this.ctx.storage.kv.put(PAIRING_KEY, vouched.data)

    return Result.success()
  }

  collect(secret: string): Result<WallPairingPollResponse, 'unknown_pairing'> {
    const collected = collectWall({
      now: nowMs(),
      pairing: this.live(),
      secretDigest: digestOf(secret)
    })

    if (collected.status === 'failure') {
      return collected
    }

    if (collected.data.remaining === null) {
      this.forget()
    }

    return Result.success(collected.data.response)
  }

  override alarm(): void {
    this.forget()
  }

  private live(): WallPairing | null {
    const stored = this.ctx.storage.kv.get<StoredWallPairing>(PAIRING_KEY)
    const pairing = stored === undefined ? null : wallPairingOf(stored)

    return pairing !== null && isWallPairingLive(pairing, nowMs())
      ? pairing
      : null
  }

  private forget(): void {
    this.ctx.storage.kv.delete(PAIRING_KEY)
    void this.ctx.storage.deleteAlarm()
  }
}
