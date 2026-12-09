import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'

import {
  HELLO_DEADLINE_REFUSAL,
  playerServerMessageSchema
} from '@melee/protocol/server-message'
import { PROTOCOL_VERSION } from '@melee/protocol/version'

import {
  FRAME_BURST,
  HELLO_DEADLINE_MS,
  MAX_FRAME_LENGTH,
  MAX_SOCKETS_PER_ROOM,
  MAX_SOCKETS_PER_SESSION
} from '@/infrastructure/messaging/socket-limits'

import { startRoomHarness } from './node-room-harness'
import {
  closedWithin,
  errorsIn,
  type Peer,
  playerView,
  type RoomHarness,
  sessionIdOf,
  sleep,
  waitFor
} from './room-harness'

vi.mock('@/infrastructure/music/deezer-client', async () => {
  const { deezerClientStub } = await import('./room-harness')

  return deezerClientStub()
})

const pongsIn = <TMessage extends { type: string }>(peer: Peer<TMessage>) =>
  peer.frames.filter(({ message }) => message.type === 'time.pong').length

/** A ping the server would answer if it read it: JSON allows the padding. */
const paddedPing = (length: number) => {
  const ping = JSON.stringify({ clientSentAt: 1, type: 'time.ping' })

  return ping + ' '.repeat(length - ping.length)
}

/** `waitFor` without a timer, for the stretches the clock is faked. */
const untilTrue = async (isReady: () => boolean): Promise<void> => {
  while (!isReady()) {
    await new Promise((resolve) => setImmediate(resolve))
  }
}

let room: RoomHarness

beforeEach(async () => {
  room = await startRoomHarness()
})

afterEach(async () => {
  vi.useRealTimers()
  await room.stop()
})

describe('what one socket and one room may cost', () => {
  it('[socket-limits] refuses the socket past the room ceiling, and not the one before it', async () => {
    const { code } = await room.openRoom()
    const crowd: Peer<unknown>[] = []

    // The console is the first socket of the room.
    for (let index = 1; index < MAX_SOCKETS_PER_ROOM; index++) {
      crowd.push(await room.connect(code, playerServerMessageSchema))
    }

    const last = crowd.at(-1)
    const extra = await room.connect(code, playerServerMessageSchema)

    expect(await extra.whenClosed).toBe(1013)
    expect(errorsIn(extra)[0]).toMatchObject({
      code: 'room_full',
      fatal: false
    })
    expect(last === undefined ? 'none' : await closedWithin(last, 100)).toBe(
      null
    )
  }, 30_000)

  it('[socket-limits] ends the oldest socket of a session past its ceiling, and keeps the seat', async () => {
    const { code } = await room.openRoom()
    const oldest = await room.seat({ code, nickname: 'Alice' })
    const sessionId = sessionIdOf(oldest)
    const newer: Peer<unknown>[] = []

    for (let index = 0; index < MAX_SOCKETS_PER_SESSION; index++) {
      newer.push(await room.seat({ code, nickname: 'Alice', sessionId }))
    }

    expect(await oldest.whenClosed).toBe(1008)
    expect(errorsIn(oldest).at(-1)).toMatchObject({
      code: 'opened_elsewhere',
      fatal: true
    })

    for (const peer of newer) {
      expect(await closedWithin(peer, 100)).toBe(null)
    }
  })

  it('[socket-limits] answers a burst past the bucket with one rate_limited and drops the rest unread', async () => {
    const { code } = await room.openRoom()
    const alice = await room.seat({ code, nickname: 'Alice' })

    for (let index = 0; index < 100; index++) {
      alice.send({ clientSentAt: index, type: 'time.ping' })
    }

    await waitFor(() => errorsIn(alice).length > 0, 'the refusal')
    // Whatever the burst was still owed would have landed by now.
    await sleep(100)

    expect(errorsIn(alice)).toEqual([
      expect.objectContaining({ code: 'rate_limited', fatal: false })
    ])
    // The hello spent one, and the refill between frames is a token or two.
    expect(pongsIn(alice)).toBeLessThan(FRAME_BURST + 5)
  })

  it('[socket-limits] refuses a frame past the length ceiling without reading it', async () => {
    const { code } = await room.openRoom()
    const alice = await room.seat({ code, nickname: 'Alice' })

    alice.sendRaw(paddedPing(MAX_FRAME_LENGTH + 1))
    await waitFor(() => errorsIn(alice).length > 0, 'the refusal')

    expect(errorsIn(alice)[0]).toMatchObject({
      code: 'invalid_message',
      fatal: false
    })
    expect(pongsIn(alice)).toBe(0)
  })

  it('[socket-limits] reads a console frame as long as a deck', async () => {
    const { host } = await room.openRoom()
    const before = pongsIn(host)

    host.sendRaw(paddedPing(MAX_FRAME_LENGTH * 4))
    await waitFor(() => pongsIn(host) > before, 'the pong')

    expect(errorsIn(host)).toEqual([])
  })

  it('[socket-limits] hangs up on a socket that says nothing before the hello deadline', async () => {
    const { code } = await room.openRoom()

    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })

    const silent = await room.connect(code, playerServerMessageSchema)

    vi.advanceTimersByTime(HELLO_DEADLINE_MS)
    vi.useRealTimers()

    expect(await silent.whenClosed).toBe(1008)
    expect(errorsIn(silent)[0]).toMatchObject({
      code: 'invalid_message',
      fatal: false,
      message: HELLO_DEADLINE_REFUSAL
    })
  })

  it('[socket-limits] keeps a socket whose hello was refused while a new name is typed', async () => {
    const { code } = await room.openRoom()

    await room.seat({ code, nickname: 'Alice' })
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })

    const second = await room.connect(code, playerServerMessageSchema)

    second.send({
      nickname: 'Alice',
      protocolVersion: PROTOCOL_VERSION,
      role: 'player',
      type: 'hello'
    })
    await untilTrue(() => errorsIn(second).length > 0)
    vi.advanceTimersByTime(HELLO_DEADLINE_MS)
    vi.useRealTimers()

    expect(errorsIn(second)).toEqual([
      expect.objectContaining({ code: 'nickname_taken' })
    ])
    expect(await closedWithin(second, 200)).toBe(null)
    expect(playerView(second)).toBe(null)
  })
})
