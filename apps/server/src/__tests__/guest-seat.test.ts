import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'

import {
  hostServerMessageSchema,
  playerServerMessageSchema
} from '@melee/protocol/server-message'
import { PROTOCOL_VERSION } from '@melee/protocol/version'

import { startRoomHarness } from './node-room-harness'
import {
  errorsIn,
  hostView,
  playerView,
  type RoomHarness,
  SEATED_CONSOLE_GAME,
  sessionIdOf,
  sleep,
  waitFor
} from './room-harness'

/** Short enough that a suite watches a whole table start rather than its deadline. */
const { SHORT_READY_HOLD_MS } = vi.hoisted(() => ({ SHORT_READY_HOLD_MS: 600 }))

vi.mock('@melee/protocol/room', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@melee/protocol/room')>()),
  READY_HOLD_MS: SHORT_READY_HOLD_MS
}))

vi.mock('@/infrastructure/music/deezer-client', async () => {
  const { deezerClientStub } = await import('./room-harness')

  return deezerClientStub()
})

const seatsOn = (
  view: { players: { guestNumber?: number; nickname: string }[] } | null
) =>
  view?.players.map(({ guestNumber, nickname }) => guestNumber ?? nickname) ??
  []

describe('a seat that is asked no name', () => {
  let harness: RoomHarness

  beforeEach(async () => {
    harness = await startRoomHarness()
  })

  afterEach(async () => {
    await harness.stop()
  })

  it('[guest] seats a screen that says no name as the table’s next guest', async () => {
    const { code, host } = await harness.openRoom(SEATED_CONSOLE_GAME)
    const first = await harness.seat({ code })
    const second = await harness.seat({ code })

    await waitFor(
      () => hostView(host)?.players.length === 2,
      'both guests to be seated'
    )

    expect(errorsIn(first)).toEqual([])
    expect(errorsIn(second)).toEqual([])
    expect(seatsOn(hostView(host))).toEqual([1, 2])
  })

  it('[guest] never deals a number twice at one table', async () => {
    const { code, host } = await harness.openRoom(SEATED_CONSOLE_GAME)

    await harness.seat({ code })

    const second = await harness.seat({ code })

    second.send({ type: 'player.leave' })
    await waitFor(
      () => hostView(host)?.players.length === 1,
      'the second guest to leave'
    )
    await harness.seat({ code })
    await waitFor(
      () => hostView(host)?.players.length === 2,
      'the third guest to be seated'
    )

    expect(seatsOn(hostView(host))).toEqual([1, 3])
  })

  // An iPhone closes the socket of a browser sent to the background.
  it('[guest] gives a guest back its number when its screen leaves the lobby and returns', async () => {
    const { code, host } = await harness.openRoom(SEATED_CONSOLE_GAME)
    const guest = await harness.seat({ code })
    const sessionId = sessionIdOf(guest)

    guest.close()
    await waitFor(
      () => hostView(host)?.players.length === 0,
      'the guest’s seat to be freed'
    )
    await harness.seat({ code, sessionId })
    await harness.seat({ code })
    await waitFor(
      () => hostView(host)?.players.length === 2,
      'both guests to be seated'
    )

    expect(seatsOn(hostView(host))).toEqual([1, 2])
  })

  it('[guest] makes a named seat of a guest that types a name, on the same seat', async () => {
    const { code, host } = await harness.openRoom(SEATED_CONSOLE_GAME)
    const guest = await harness.seat({ code })
    const seatId = playerView(guest)?.youId

    guest.send({ nickname: 'Mamie Jo', type: 'player.rename' })
    await waitFor(
      () => seatsOn(hostView(host)).includes('Mamie Jo'),
      'the name to land'
    )

    expect(seatsOn(hostView(host))).toEqual(['Mamie Jo'])
    expect(playerView(guest)?.youId).toBe(seatId)
  })

  // What a table reads is each screen's own wording of a guest's number: a
  // seat named *Invité 2* beside the second guest is two seats reading alike
  // on every French screen.
  it('[guest] refuses a name that reads as a guest’s seat, typed on arrival or as a rename', async () => {
    const { code, host } = await harness.openRoom(SEATED_CONSOLE_GAME)
    const guest = await harness.seat({ code })
    const typed = await harness.connect(code, playerServerMessageSchema)

    typed.send({
      nickname: 'invité 1',
      protocolVersion: PROTOCOL_VERSION,
      role: 'player',
      type: 'hello'
    })
    guest.send({ nickname: 'CONVIDADO  2', type: 'player.rename' })
    await waitFor(
      () => errorsIn(guest).length === 1 && errorsIn(typed).length === 1,
      'both names to be refused'
    )

    expect(errorsIn(typed).map(({ code: refusal }) => refusal)).toEqual([
      'nickname_taken'
    ])
    expect(errorsIn(guest).map(({ code: refusal }) => refusal)).toEqual([
      'nickname_taken'
    ])
    expect(seatsOn(hostView(host))).toEqual([1])
  })

  it('[guest] frees a guest seat whose screen goes in the lobby, and keeps a named one', async () => {
    const { code, host } = await harness.openRoom(SEATED_CONSOLE_GAME)
    const zoe = await harness.seat({ code, nickname: 'Zoe' })
    const guest = await harness.seat({ code })

    await waitFor(
      () => hostView(host)?.players.length === 2,
      'both seats to be taken'
    )
    guest.close()
    zoe.close()
    await waitFor(
      () => hostView(host)?.players.length === 1,
      'the guest’s seat to be freed'
    )

    expect(seatsOn(hostView(host))).toEqual(['Zoe'])
  })

  it('[guest] keeps a guest seat whose screen goes once a round is on', async () => {
    const { code, host } = await harness.openRoom(SEATED_CONSOLE_GAME)
    const guest = await harness.seat({ code })

    await harness.seat({ code, nickname: 'Zoe' })
    host.send({ type: 'host.startRound' })
    await waitFor(() => hostView(host)?.phase === 'playing', 'the round')
    guest.close()
    await sleep(300)

    expect(seatsOn(hostView(host))).toEqual([1, 'Zoe'])
  })

  it('[guest] a guest that went no longer holds the table’s start', async () => {
    const { code, host } = await harness.openRoom(SEATED_CONSOLE_GAME)
    const zoe = await harness.seat({ code, nickname: 'Zoe' })
    const guest = await harness.seat({ code })

    zoe.send({ isReady: true, type: 'player.ready' })
    await sleep(SHORT_READY_HOLD_MS)

    expect(hostView(host)?.readyStartsAt ?? null).toBeNull()

    guest.close()
    await waitFor(
      () => hostView(host)?.phase === 'playing',
      'the round the table opened without the guest'
    )
  })

  it('[guest] seats a console that asks a seat with no name, and keeps it through a reload', async () => {
    const { code, host, hostToken } =
      await harness.openRoom(SEATED_CONSOLE_GAME)
    const sessionId = sessionIdOf(host)

    host.close()

    const seated = await harness.connect(code, hostServerMessageSchema)

    seated.send({
      hostToken,
      protocolVersion: PROTOCOL_VERSION,
      role: 'host',
      sessionId,
      takesGuestSeat: true,
      type: 'hello'
    })
    await waitFor(() => hostView(seated) !== null, 'the console to be seated')

    const seatId = hostView(seated)?.youId

    expect(seatId).not.toBeNull()
    expect(seatsOn(hostView(seated))).toEqual([1])

    seated.close()

    const reloaded = await harness.connect(code, hostServerMessageSchema)

    reloaded.send({
      hostToken,
      protocolVersion: PROTOCOL_VERSION,
      role: 'host',
      sessionId,
      type: 'hello'
    })
    await waitFor(() => hostView(reloaded) !== null, 'the console to be back')

    expect(hostView(reloaded)?.youId).toBe(seatId)
    expect(seatsOn(hostView(reloaded))).toEqual([1])
  })
})
