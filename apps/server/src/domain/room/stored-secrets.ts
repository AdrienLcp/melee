import type { PlayerId, SessionId } from '@melee/protocol/identifiers'

import type { SecretDigest } from './secret-digest'

/**
 * A room stored before its secrets were kept as digests held its host token,
 * its console's session id and every seat's in clear, and no digest: each is
 * digested as the room is read, so the next write keeps none of them, and
 * every screen comes back exactly as before — its `hello` is digested the same
 * way. No wall key was handed out yet, and a wall paired then holds the token,
 * which still admits it.
 */
export const withDigestedSecrets = <Seat extends { sessionId: SessionId }>({
  digestOf,
  hostSessionId,
  hostToken,
  hostTokenDigest,
  players,
  wallKeyDigests
}: {
  digestOf: (secret: string) => SecretDigest
  hostSessionId: SessionId | null
  /** Only on a room stored before the digests. */
  hostToken?: string
  hostTokenDigest?: SecretDigest
  players: ReadonlyMap<PlayerId, Seat>
  wallKeyDigests?: SecretDigest[]
}): {
  hostSessionId: SessionId | null
  hostTokenDigest: SecretDigest
  players: Map<PlayerId, Seat>
  wallKeyDigests: SecretDigest[]
} => {
  if (hostTokenDigest !== undefined) {
    return {
      hostSessionId,
      hostTokenDigest,
      players: new Map(players),
      wallKeyDigests: wallKeyDigests ?? []
    }
  }

  return {
    hostSessionId: hostSessionId === null ? null : digestOf(hostSessionId),
    // A room holding neither cannot be claimed by a token: no token is empty.
    hostTokenDigest: digestOf(hostToken ?? ''),
    players: new Map(
      [...players].map(([id, seat]) => [
        id,
        { ...seat, sessionId: digestOf(seat.sessionId) }
      ])
    ),
    wallKeyDigests: []
  }
}
