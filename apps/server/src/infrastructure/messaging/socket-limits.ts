import { MAX_PLAYERS_PER_ROOM } from '@melee/protocol/room'

/**
 * The sockets one session may hold in one room. A phone switching network
 * opens its next socket before the server knows the last one is dead, and a
 * console torn down and reopened in a second tab shares the first one's
 * session: two is the ordinary case, three leaves a blink on top of it. The
 * fourth ends the oldest, never the newcomer, because the newcomer is the
 * screen somebody is looking at.
 */
export const MAX_SOCKETS_PER_SESSION = 3

/**
 * What a room accepts, a hello'd socket or not: every seat at its session's
 * ceiling and the console at its own, plus room for the walls and the sockets
 * still on their way to a hello. A real table of twenty-four peaks well under
 * half of it; a page opening sockets in a loop meets it long before the
 * room's every change costs a view per socket.
 */
export const MAX_SOCKETS_PER_ROOM =
  (MAX_PLAYERS_PER_ROOM + 1) * MAX_SOCKETS_PER_SESSION + 25

/**
 * How long a socket may stay open without saying hello. The client sends it
 * the moment the socket opens, so only a page that was frozen mid-handshake
 * meets it honestly — and it reconnects, since the refusal is not fatal.
 */
export const HELLO_DEADLINE_MS = 10_000

/**
 * The longest frame a player, a wall or a socket that has not said hello
 * may send, in UTF-16 units, read before anything is parsed. The longest a
 * screen writes is a hello or a line of a sheet, well under a kilobyte.
 */
export const MAX_FRAME_LENGTH = 4_096

/**
 * The console's own ceiling, since it alone sends what a host wrote: the
 * evening's decks and every line typed ahead, a full hand-written quiz
 * running to tens of kilobytes. Neither is echoed to any screen, so a long
 * frame costs one parse rather than one per socket.
 */
export const MAX_HOST_FRAME_LENGTH = 512 * 1_024

/**
 * The frames a socket is refilled per second, and the most it may spend at
 * once. A screen's busiest second is the volume slider dragged end to end —
 * twenty steps — or the hello and its three opening pings; a sheet typed
 * without a pause sends one line every 300 ms. A loop is past the burst
 * inside a frame.
 */
export const FRAMES_PER_SECOND = 20
export const FRAME_BURST = 60

/**
 * What one socket has spent, kept beside it by whichever runtime holds it.
 * Not persisted: a Durable Object hibernates only on a quiet socket, and a
 * quiet socket wakes with its bucket full anyway.
 */
export type SocketMeter = {
  /** A hello reached the server, accepted or not: the deadline is for silence. */
  hasSaidHello: boolean
  /** The current run of refused frames was already told so, once. */
  isRefusing: boolean
  refilledAt: number
  tokens: number
}

export const newSocketMeter = (now: number): SocketMeter => ({
  hasSaidHello: false,
  isRefusing: false,
  refilledAt: now,
  tokens: FRAME_BURST
})

/**
 * Spends one frame: `accepted`, `refused` for the first frame of a run past
 * the bucket — the one the socket is told about — and `dropped` for the rest
 * of that run, which costs no answer either.
 */
export const spendFrame = (
  meter: SocketMeter,
  now: number
): 'accepted' | 'dropped' | 'refused' => {
  const refill = ((now - meter.refilledAt) / 1_000) * FRAMES_PER_SECOND

  meter.tokens = Math.min(FRAME_BURST, meter.tokens + Math.max(0, refill))
  meter.refilledAt = now

  if (meter.tokens >= 1) {
    meter.tokens -= 1
    meter.isRefusing = false

    return 'accepted'
  }

  if (meter.isRefusing) {
    return 'dropped'
  }

  meter.isRefusing = true

  return 'refused'
}
