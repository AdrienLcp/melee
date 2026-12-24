import type { Result } from '@adrienlcp/result'

import type { GameKind } from '@melee/protocol/game'
import type {
  CreateRoomResponse,
  OpenWallPairingResponse,
  WallPairingCode,
  WallPairingPollResponse
} from '@melee/protocol/http'
import type { HostToken, RoomCode, WallKey } from '@melee/protocol/identifiers'
import type { Locale } from '@melee/protocol/locale'

import type { TableMarks } from '@/domain/room/new-room'

/**
 * What the HTTP surface asks of wherever rooms are kept — one process's memory,
 * or one object per room. Asynchronous because the second is a call away.
 */
export type RoomDoor = {
  /**
   * The address of the clip the room is playing under this id, and `null` when
   * it plays another, or none. It names the track: no screen is handed it.
   */
  clipUrl: (input: { clipId: string; code: RoomCode }) => Promise<string | null>
  /**
   * A new wall key for the room, kept there as its digest; `null` when the
   * token is not the room's, or no such room is open.
   */
  issueWallKey: (input: {
    code: RoomCode
    hostToken: HostToken
  }) => Promise<WallKey | null>
  /** `null` when no free code could be drawn. */
  openRoom: (input: {
    games: readonly GameKind[]
    locale: Locale
    marks: TableMarks
  }) => Promise<CreateRoomResponse | null>
  roomExists: (code: RoomCode) => Promise<boolean>
}

/** A pairing exists before any room does, so it is kept apart from them. */
export type WallPairings = {
  collect: (input: {
    pairingCode: WallPairingCode
    secret: string
  }) => Promise<Result<WallPairingPollResponse, 'unknown_pairing'>>
  /**
   * Whether a screen is still waiting on this code, asked before the room
   * mints a key for it: a mistyped code must cost the room none of its slots.
   */
  isLive: (pairingCode: WallPairingCode) => Promise<boolean>
  /** `null` when no free code could be drawn. */
  open: () => Promise<OpenWallPairingResponse | null>
  pair: (input: {
    pairingCode: WallPairingCode
    roomCode: RoomCode
    wallKey: WallKey
  }) => Promise<Result<void, 'unknown_pairing'>>
}
