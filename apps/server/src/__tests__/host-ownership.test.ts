import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'

import { hostServerMessageSchema } from '@melee/protocol/server-message'
import { PROTOCOL_VERSION } from '@melee/protocol/version'

import { HOST_RECLAIM_GRACE_MS } from '@/domain/room/room-service'

import { startRoomHarness } from './node-room-harness'
import {
  closedWithin,
  errorsIn,
  hostView,
  playerView,
  type RoomHarness,
  sessionIdOf,
  waitFor
} from './room-harness'

const skew = vi.hoisted(() => ({ ms: 0 }))

vi.mock('@/infrastructure/music/deezer-client', async () => {
  const { deezerClientStub } = await import('./room-harness')

  return deezerClientStub()
})

vi.mock('@/infrastructure/clock', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/infrastructure/clock')>()

  return { nowMs: () => actual.nowMs() + skew.ms }
})

describe('who owns a room', () => {
  let harness: RoomHarness

  beforeEach(async () => {
    harness = await startRoomHarness()
  })

  afterEach(async () => {
    skew.ms = 0
    await harness.stop()
  })

  const loseTheConsole = async () => {
    const { code, host } = await harness.openRoom()
    const zoe = await harness.seat({ code, nickname: 'Zoe' })

    host.close()
    await waitFor(
      () => playerView(zoe)?.isHostConnected === false,
      'the room to lose its console'
    )
    skew.ms = HOST_RECLAIM_GRACE_MS + 1_000

    return { code, zoe }
  }

  it('[host-ownership] refuses a stranger holding the code alone once the grace has run out', async () => {
    const { code } = await loseTheConsole()
    const stranger = await harness.connect(code, hostServerMessageSchema)

    stranger.send({
      protocolVersion: PROTOCOL_VERSION,
      role: 'host',
      sessionId: 'a-stranger-session-id',
      type: 'hello'
    })

    expect(await stranger.whenClosed).toBe(1008)
    expect(errorsIn(stranger)[0]).toMatchObject({
      code: 'host_reconnecting',
      fatal: true
    })
  })

  it('[host-ownership] hands the room to a seated player once the grace has run out, seat and all', async () => {
    const { code, zoe } = await loseTheConsole()
    const seatId = playerView(zoe)?.youId
    const sessionId = sessionIdOf(zoe)

    // The same phone, moving from its seat to the console.
    zoe.close()
    const rescuer = await harness.connect(code, hostServerMessageSchema)

    rescuer.send({
      nickname: 'Zoe',
      protocolVersion: PROTOCOL_VERSION,
      role: 'host',
      sessionId,
      type: 'hello'
    })

    await waitFor(() => hostView(rescuer) !== null, 'the room to be taken')

    expect(errorsIn(rescuer)).toEqual([])
    expect(hostView(rescuer)?.youId).toBe(seatId)
  })

  it('[host-ownership] refuses a console arriving in the seconds after the room lost its own', async () => {
    const { code, host } = await harness.openRoom()
    const watcher = await harness.seat({ code, nickname: 'Zoe' })

    host.close()
    await waitFor(
      () => playerView(watcher)?.isHostConnected === false,
      'the room to lose its console'
    )

    const passerby = await harness.connect(code, hostServerMessageSchema)

    passerby.send({
      protocolVersion: PROTOCOL_VERSION,
      role: 'host',
      type: 'hello'
    })

    expect(await passerby.whenClosed).toBe(1008)
    expect(errorsIn(passerby)[0]).toMatchObject({
      code: 'host_reconnecting',
      fatal: true
    })
  })

  it('[host-ownership] hands the room to a screen holding the token, and ends the one that had it', async () => {
    const { code, host, hostToken } = await harness.openRoom()
    const television = await harness.connect(code, hostServerMessageSchema)

    television.send({
      hostToken,
      protocolVersion: PROTOCOL_VERSION,
      role: 'host',
      type: 'hello'
    })

    await waitFor(() => hostView(television) !== null, 'the token to be taken')
    await waitFor(
      () => errorsIn(host).length > 0,
      'the screen that had the room to be told'
    )

    expect(errorsIn(host)[0]).toMatchObject({
      code: 'host_already_connected',
      fatal: true
    })
  })

  it('[host-ownership] ends the displaced console on the server, whatever its client does with the refusal', async () => {
    const { code, host, hostToken } = await harness.openRoom()
    const television = await harness.connect(code, hostServerMessageSchema)

    television.send({
      hostToken,
      protocolVersion: PROTOCOL_VERSION,
      role: 'host',
      type: 'hello'
    })
    await waitFor(() => hostView(television) !== null, 'the token to be taken')
    await waitFor(
      () => errorsIn(host).length > 0,
      'the screen that had the room to be told'
    )

    const framesWhenTold = host.frames.length

    host.send({ type: 'host.closeRoom' })

    expect(await closedWithin(host)).toBe(1008)
    expect(errorsIn(television)).toEqual([])
    expect(host.frames).toHaveLength(framesWhenTold)
  })

  it('[host-ownership] refuses a token that is not the room own', async () => {
    const { code, host } = await harness.openRoom()
    const watcher = await harness.seat({ code, nickname: 'Zoe' })

    host.close()
    await waitFor(
      () => playerView(watcher)?.isHostConnected === false,
      'the room to lose its console'
    )

    const guesser = await harness.connect(code, hostServerMessageSchema)

    guesser.send({
      hostToken: 'ABCDABCD',
      protocolVersion: PROTOCOL_VERSION,
      role: 'host',
      type: 'hello'
    })

    expect(await guesser.whenClosed).toBe(1008)
    expect(errorsIn(guesser)[0]).toMatchObject({ code: 'host_reconnecting' })
  })
})
