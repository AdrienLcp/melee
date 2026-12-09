import type { ProtocolErrorCode } from '@melee/protocol/error-code'
import type { PlayerId, SessionId } from '@melee/protocol/identifiers'

/**
 * Anything that can be written to. Kept separate from `Connection` so a socket
 * that has not introduced itself yet — and therefore has no role and no seat —
 * can still be sent an error.
 */
export type Outbound = {
  /**
   * Told the code of each error sent through it. Set on the socket a room
   * frame arrived on, where the round counts the refusals it answers; every
   * other outbound leaves it out.
   */
  onRefusal?: (code: ProtocolErrorCode) => void
  send: (payload: string) => void
}

/**
 * A socket as both runtimes can hand it over: the one a frame arrived on, and
 * every `Connection`, so a screen whose right ends by somebody else's frame is
 * closed by the server rather than trusted to close itself.
 */
export type Socket = Outbound & {
  close: (code: number, reason: string) => void
}

/**
 * The role decides which view this socket is sent; the seat decides whether it
 * may answer. They are separate because a host running the room from the one
 * phone in it can hold both — `playerId` is `null` for a host who is only
 * running the game, and a real id for one who is also playing.
 *
 * A player is never seatless, which is what lets the broadcaster build a player
 * view without inventing a fallback id. A wall never holds one: it is the
 * room's screen, not somebody's. `isSpeaker` is kept on the connection rather
 * than read off the order of the sockets, which a hibernated room does not
 * promise to keep.
 */
export type Connection = Socket &
  (
    | { playerId: PlayerId | null; role: 'host' }
    | { playerId: PlayerId; role: 'player' }
    | {
        /** The wall's viewport, width over height, once it has said. */
        aspect: number | null
        isSpeaker: boolean
        /** What the console calls this wall — see `freeWallNumber`. */
        number: number
        playerId: null
        role: 'wall'
      }
  ) & {
    sessionId: SessionId
  }
