import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'

import {
  DEFAULT_QUIZ_SETTINGS,
  DEFAULT_SLATE_SETTINGS
} from '@melee/protocol/game'
import {
  openWallPairingResponseSchema,
  wallPairingPollResponseSchema
} from '@melee/protocol/http'
import type { HostToken } from '@melee/protocol/identifiers'
import {
  DEFAULT_MODE_SETTINGS,
  DEFAULT_ROOM_SETTINGS,
  type RoomSettings
} from '@melee/protocol/room'
import { API_ROUTES, fillRoute } from '@melee/protocol/routes'
import {
  hostServerMessageSchema,
  type WallServerMessage,
  wallServerMessageSchema
} from '@melee/protocol/server-message'
import { PROTOCOL_VERSION } from '@melee/protocol/version'

import { MAX_WALL_KEYS } from '@/domain/room/room-walls'
import { fetchHostTrack } from '@/infrastructure/music/deezer-client'

import { startRoomHarness } from './node-room-harness'
import {
  CATALOGUE,
  errorsIn,
  FAST_GAME,
  hostContent,
  hostQuestion,
  hostView,
  type Peer,
  playerView,
  QUESTIONS,
  type RoomHarness,
  waitFor
} from './room-harness'

vi.mock('@/infrastructure/questions/question-bank', async () => {
  const { questionBankStub } = await import('./room-harness')

  return questionBankStub()
})

vi.mock('@/infrastructure/music/deezer-client', async () => {
  const { deezerClientStub } = await import('./room-harness')

  return deezerClientStub()
})

const TYPED_QUIZ: RoomSettings = {
  ...DEFAULT_ROOM_SETTINGS,
  countdownMs: 20,
  game: { ...DEFAULT_QUIZ_SETTINGS, roundDurationMs: 5_000 },
  mode: DEFAULT_MODE_SETTINGS.typed,
  roundCount: 3
}

const SLATE: RoomSettings = {
  ...DEFAULT_ROOM_SETTINGS,
  countdownMs: 20,
  game: { ...DEFAULT_SLATE_SETTINGS, itemCount: 3 },
  mode: DEFAULT_MODE_SETTINGS.typed,
  roundCount: 1
}

const SLOW_COUNTDOWN: RoomSettings = { ...FAST_GAME, countdownMs: 5_000 }

const KEY_SECRET = 'Clé du chef: vinaigre'

const wallView = (wall: Peer<WallServerMessage>) => {
  for (const { message } of wall.frames.toReversed()) {
    if (message.type === 'room.updated' || message.type === 'welcome') {
      return message.view
    }
  }

  return null
}

const transcriptOf = (peer: { frames: { raw: string }[] }): string =>
  peer.frames.map(({ raw }) => raw).join('')

describe('the wall', () => {
  let harness: RoomHarness

  beforeEach(async () => {
    harness = await startRoomHarness()
  })

  afterEach(async () => {
    await harness.stop()
  })

  const openWall = async ({
    code,
    hostToken,
    wallKey
  }: {
    code: string
    hostToken: HostToken | undefined
    wallKey?: string
  }): Promise<Peer<WallServerMessage>> => {
    const wall = await harness.connect(code, wallServerMessageSchema)

    wall.send({
      hostToken,
      protocolVersion: PROTOCOL_VERSION,
      role: 'wall',
      type: 'hello',
      wallKey
    })

    return wall
  }

  const pairedWall = async (options: {
    code: string
    hostToken: HostToken | undefined
    wallKey?: string
  }): Promise<Peer<WallServerMessage>> => {
    const wall = await openWall(options)

    await waitFor(() => wallView(wall) !== null, 'the wall to be welcomed')

    return wall
  }

  it('[wall] is paired over http by the device holding the token, and handed a key of its own', async () => {
    const { code, host, hostToken } = await harness.openRoom()
    const origin = `http://${harness.origin}`
    const opened = openWallPairingResponseSchema.parse(
      await (
        await fetch(`${origin}${API_ROUTES.walls}`, { method: 'POST' })
      ).json()
    )
    const { pairingCode } = opened
    const poll = () =>
      fetch(`${origin}${fillRoute(API_ROUTES.wall, { pairingCode })}`, {
        body: JSON.stringify({ secret: opened.secret }),
        headers: { 'content-type': 'application/json' },
        method: 'POST'
      })
    const vouch = (token: string) =>
      fetch(`${origin}${fillRoute(API_ROUTES.wallPair, { pairingCode })}`, {
        body: JSON.stringify({ hostToken: token, roomCode: code }),
        headers: { 'content-type': 'application/json' },
        method: 'POST'
      })

    expect(await (await poll()).json()).toEqual({ status: 'waiting' })
    expect((await vouch('ABCDABCD')).status).toBe(403)
    expect((await vouch(hostToken)).status).toBe(204)

    const collected = wallPairingPollResponseSchema.parse(
      await (await poll()).json()
    )

    expect(collected).toMatchObject({ roomCode: code, status: 'paired' })
    expect(JSON.stringify(collected)).not.toContain(hostToken)
    expect((await poll()).status).toBe(404)

    const wallKey = collected.status === 'paired' ? collected.wallKey : ''
    const wall = await pairedWall({ code, hostToken: undefined, wallKey })

    host.send({ type: 'host.dismissWall' })
    await waitFor(() => errorsIn(wall).length > 0, 'the wall to be let go')

    // Letting the screen go is final: its key no longer opens the room.
    const comingBack = await openWall({ code, hostToken: undefined, wallKey })

    expect(await comingBack.whenClosed).toBe(1008)
    expect(errorsIn(comingBack)[0]).toMatchObject({
      code: 'wall_not_paired',
      fatal: true
    })
  })

  it('[wall] keeps a paired wall when the host mistypes a pairing code', async () => {
    const { code, hostToken } = await harness.openRoom()
    const origin = `http://${harness.origin}`
    const opened = openWallPairingResponseSchema.parse(
      await (
        await fetch(`${origin}${API_ROUTES.walls}`, { method: 'POST' })
      ).json()
    )
    const pairingPath = (pairingCode: string) =>
      `${origin}${fillRoute(API_ROUTES.wallPair, { pairingCode })}`
    const vouch = (pairingCode: string) =>
      fetch(pairingPath(pairingCode), {
        body: JSON.stringify({ hostToken, roomCode: code }),
        headers: { 'content-type': 'application/json' },
        method: 'POST'
      })

    expect((await vouch(opened.pairingCode)).status).toBe(204)

    const collected = wallPairingPollResponseSchema.parse(
      await (
        await fetch(
          `${origin}${fillRoute(API_ROUTES.wall, { pairingCode: opened.pairingCode })}`,
          {
            body: JSON.stringify({ secret: opened.secret }),
            headers: { 'content-type': 'application/json' },
            method: 'POST'
          }
        )
      ).json()
    )
    const wallKey = collected.status === 'paired' ? collected.wallKey : ''
    const last = opened.pairingCode.endsWith('A') ? 'B' : 'A'
    const mistyped = `${opened.pairingCode.slice(0, -1)}${last}`

    for (let attempt = 0; attempt < MAX_WALL_KEYS; attempt++) {
      expect((await vouch(mistyped)).status).toBe(404)
    }

    const wall = await pairedWall({ code, hostToken: undefined, wallKey })

    expect(wallView(wall)).not.toBeNull()
  })

  it('[wall] never takes the pairing secret from the address, which the request log keeps', async () => {
    const origin = `http://${harness.origin}`
    const opened = openWallPairingResponseSchema.parse(
      await (
        await fetch(`${origin}${API_ROUTES.walls}`, { method: 'POST' })
      ).json()
    )
    const path = fillRoute(API_ROUTES.wall, {
      pairingCode: opened.pairingCode
    })

    expect(
      (await fetch(`${origin}${path}?secret=${opened.secret}`)).status
    ).toBe(404)
  })

  it('[wall] refuses a screen that does not hold the room token', async () => {
    const { code } = await harness.openRoom()
    const stranger = await openWall({ code, hostToken: undefined })

    expect(await stranger.whenClosed).toBe(1008)
    expect(errorsIn(stranger)[0]).toMatchObject({
      code: 'wall_not_paired',
      fatal: true
    })
  })

  it('[wall] plays the clip and is never told what it is', async () => {
    const { code, host, hostToken } = await harness.openRoom(FAST_GAME)
    const wall = await pairedWall({ code, hostToken })

    await harness.seat({ code, nickname: 'Zoe' })
    host.send({ type: 'host.startRound' })
    await waitFor(
      () => wallView(wall)?.phase === 'playing',
      'the clip to start on the wall'
    )

    const content = wallView(wall)?.currentContent

    expect(content?.kind === 'blindtest' && content.audioUrl).toBeTruthy()
    expect(hostContent(host)?.track).not.toBeNull()

    for (const track of CATALOGUE) {
      expect(transcriptOf(wall)).not.toContain(JSON.stringify(track.title))
      expect(transcriptOf(wall)).not.toContain(JSON.stringify(track.artist))
    }
  })

  it('[wall] never holds a quiz answer before the room does', async () => {
    const { code, host, hostToken } = await harness.openRoom(TYPED_QUIZ)
    const wall = await pairedWall({ code, hostToken })

    await harness.seat({ code, nickname: 'Zoe' })
    await harness.seat({ code, nickname: 'Max' })
    host.send({ type: 'host.startRound' })
    await waitFor(
      () => wallView(wall)?.phase === 'playing',
      'the question to open'
    )
    await waitFor(() => hostQuestion(host) !== null, 'the host to hold it')

    for (const { answer, note } of QUESTIONS) {
      for (const secret of [
        ...Object.values(answer),
        ...(note === null ? [] : [note])
      ]) {
        expect(transcriptOf(wall)).not.toContain(secret)
      }
    }
  })

  it('[wall] holds no candidate of a staked round before the reveal, whatever the seats took', async () => {
    const { code, host, hostToken } = await harness.openRoom({
      ...TYPED_QUIZ,
      mode: DEFAULT_MODE_SETTINGS.staked
    })
    const wall = await pairedWall({ code, hostToken })
    const zoe = await harness.seat({ code, nickname: 'Zoe' })

    await harness.seat({ code, nickname: 'Max' })
    host.send({ type: 'host.startRound' })
    await waitFor(
      () => wallView(wall)?.phase === 'playing',
      'the question to open'
    )

    const roundId = wallView(wall)?.round?.id ?? ''

    zoe.send({ roundId, stake: 'square', type: 'player.stake' })
    await waitFor(
      () => (wallView(wall)?.round?.stakes.length ?? 0) === 1,
      'the stake on the wall'
    )

    const question = hostQuestion(host)

    for (const candidate of [question?.answer, ...(question?.decoys ?? [])]) {
      expect(transcriptOf(wall)).not.toContain(
        JSON.stringify(candidate?.en ?? '')
      )
    }
  })

  it('[wall] never holds the slate key the host noted', async () => {
    const { code, host, hostToken } = await harness.openRoom(SLATE)
    const wall = await pairedWall({ code, hostToken })

    await harness.seat({ code, nickname: 'Ana' })
    host.send({ type: 'host.startRound' })
    await waitFor(
      () => hostView(host)?.round?.content.kind === 'slate',
      'the sheets to be handed out'
    )

    const roundId = hostView(host)?.round?.id ?? ''

    host.send({
      itemIndex: 0,
      key: KEY_SECRET,
      roundId,
      type: 'host.setItemKey'
    })
    await waitFor(() => {
      const content = hostView(host)?.currentContent

      return content?.kind === 'slate' && content.keys[0] === KEY_SECRET
    }, 'the key to be noted')

    expect(transcriptOf(wall)).not.toContain(KEY_SECRET)
  })

  it('[wall] may send no host frame', async () => {
    const { code, hostToken } = await harness.openRoom(FAST_GAME)
    const wall = await pairedWall({ code, hostToken })

    wall.send({ type: 'host.startRound' })
    await waitFor(() => errorsIn(wall).length > 0, 'the refusal')

    expect(errorsIn(wall)[0]).toMatchObject({
      code: 'host_only_action',
      fatal: false
    })
    expect(wallView(wall)?.phase).toBe('lobby')
  })

  it('[wall] tells the console it is there, and when it goes', async () => {
    const { code, host, hostToken } = await harness.openRoom()

    expect(hostView(host)?.isWallConnected).toBe(false)

    const wall = await pairedWall({ code, hostToken })

    await waitFor(
      () => hostView(host)?.isWallConnected === true,
      'the console to learn of the wall'
    )

    wall.close()
    await waitFor(
      () => hostView(host)?.isWallConnected === false,
      'the console to be the speaker again'
    )
  })

  it('[wall] lets one wall of several play the sound, and hands it on when that one goes', async () => {
    const { code, host, hostToken } = await harness.openRoom()
    const first = await pairedWall({ code, hostToken })
    const second = await pairedWall({ code, hostToken })

    await waitFor(
      () => hostView(host)?.wallCount === 2,
      'the console to count both walls'
    )
    expect(wallView(first)?.isSpeaker).toBe(true)
    expect(wallView(second)?.isSpeaker).toBe(false)

    first.close()
    await waitFor(
      () => wallView(second)?.isSpeaker === true,
      'the second wall to take the sound'
    )
    expect(hostView(host)?.wallCount).toBe(1)
  })

  it('[wall] numbers each wall and plays from the one the console picks', async () => {
    const { code, host, hostToken } = await harness.openRoom()
    const first = await pairedWall({ code, hostToken })
    const second = await pairedWall({ code, hostToken })

    await waitFor(
      () => hostView(host)?.walls.length === 2,
      'the console to list both walls'
    )
    expect(wallView(first)?.wallNumber).toBe(1)
    expect(wallView(second)?.wallNumber).toBe(2)

    const secondId = hostView(host)?.walls.find((wall) => wall.number === 2)?.id

    if (secondId === undefined) {
      throw new Error('the second wall is not listed')
    }

    host.send({
      speaker: { kind: 'wall', wallId: secondId },
      type: 'host.chooseSpeaker'
    })
    await waitFor(
      () => wallView(second)?.isSpeaker === true,
      'the picked wall to take the sound'
    )
    expect(wallView(first)?.isSpeaker).toBe(false)

    host.send({ speaker: { kind: 'console' }, type: 'host.chooseSpeaker' })
    await waitFor(
      () => hostView(host)?.walls.every((wall) => !wall.isSpeaker) === true,
      'the console to take the sound back'
    )
    expect(wallView(first)?.isSpeaker).toBe(false)
    expect(wallView(second)?.isSpeaker).toBe(false)
  })

  it('[wall] tells every screen when the host has them all sound', async () => {
    const { code, host, hostToken } = await harness.openRoom()
    const wall = await pairedWall({ code, hostToken })
    const zoe = await harness.seat({ code, nickname: 'Zoe' })

    await waitFor(() => wallView(wall) !== null, 'the wall to be welcomed')
    expect(playerView(zoe)?.soundsEverywhere).toBe(false)

    host.send({ speaker: { kind: 'everywhere' }, type: 'host.chooseSpeaker' })
    await waitFor(
      () => playerView(zoe)?.soundsEverywhere === true,
      'the player to be told every screen sounds'
    )
    expect(hostView(host)?.soundsEverywhere).toBe(true)
    expect(wallView(wall)?.soundsEverywhere).toBe(true)
    expect(wallView(wall)?.isSpeaker).toBe(true)

    host.send({ speaker: { kind: 'console' }, type: 'host.chooseSpeaker' })
    await waitFor(
      () => playerView(zoe)?.soundsEverywhere === false,
      'the player to be told one screen sounds'
    )
  })

  it('[wall] hands a picked wall that leaves on to the next, never to silence', async () => {
    const { code, host, hostToken } = await harness.openRoom()
    const first = await pairedWall({ code, hostToken })
    const second = await pairedWall({ code, hostToken })

    await waitFor(
      () => hostView(host)?.walls.length === 2,
      'the console to list both walls'
    )

    const secondId = hostView(host)?.walls.find((wall) => wall.number === 2)?.id

    if (secondId === undefined) {
      throw new Error('the second wall is not listed')
    }

    host.send({
      speaker: { kind: 'wall', wallId: secondId },
      type: 'host.chooseSpeaker'
    })
    await waitFor(
      () => wallView(second)?.isSpeaker === true,
      'the picked wall to take the sound'
    )

    second.close()
    await waitFor(
      () => wallView(first)?.isSpeaker === true,
      'the remaining wall to take the sound'
    )
  })

  it('[wall] carries the volume the console sets to the walls', async () => {
    const { code, host, hostToken } = await harness.openRoom()
    const wall = await pairedWall({ code, hostToken })

    await waitFor(() => wallView(wall) !== null, 'the wall to be welcomed')
    expect(wallView(wall)?.volume).toBeNull()

    host.send({ type: 'host.setVolume', volume: 0 })
    await waitFor(
      () => wallView(wall)?.volume === 0,
      'the wall to be told the volume'
    )
    expect(hostView(host)?.volume).toBe(0)
  })

  it('[wall] is sent away by the console, which is the speaker again', async () => {
    const { code, host, hostToken } = await harness.openRoom()
    const wall = await pairedWall({ code, hostToken })

    await waitFor(
      () => hostView(host)?.isWallConnected === true,
      'the console to learn of the wall'
    )
    host.send({ type: 'host.dismissWall' })

    await waitFor(() => errorsIn(wall).length > 0, 'the wall to be told')
    expect(errorsIn(wall)[0]).toMatchObject({
      code: 'wall_dismissed',
      fatal: true
    })
    await waitFor(
      () => hostView(host)?.isWallConnected === false,
      'the console to be the speaker again'
    )
  })

  it('[wall] tells every seat it is there, so a phone knows to draw the board', async () => {
    const { code, hostToken } = await harness.openRoom()
    const zoe = await harness.seat({ code, nickname: 'Zoe' })

    expect(playerView(zoe)?.isWallConnected).toBe(false)

    const wall = await pairedWall({ code, hostToken })

    await waitFor(
      () => playerView(zoe)?.isWallConnected === true,
      'the seat to learn of the wall'
    )

    wall.close()
    await waitFor(
      () => playerView(zoe)?.isWallConnected === false,
      'the seat to draw the board again'
    )
  })

  it('[wall] keeps the room frozen while only the wall is left', async () => {
    const { code, host, hostToken } = await harness.openRoom(FAST_GAME)
    const wall = await pairedWall({ code, hostToken })
    const zoe = await harness.seat({ code, nickname: 'Zoe' })

    host.close()
    await waitFor(
      () => wallView(wall)?.isHostConnected === false,
      'the wall to see the console go'
    )

    const second = await pairedWall({ code, hostToken })

    expect(wallView(second)?.isHostConnected).toBe(false)
    expect(playerView(zoe)?.isHostConnected).toBe(false)
  })

  it('[wall] is not displaced by a console taking the room with the token', async () => {
    const { code, hostToken } = await harness.openRoom()
    const wall = await pairedWall({ code, hostToken })
    const takeover = await harness.connect(code, hostServerMessageSchema)

    takeover.send({
      hostToken,
      protocolVersion: PROTOCOL_VERSION,
      role: 'host',
      type: 'hello'
    })
    await waitFor(() => hostView(takeover) !== null, 'the takeover')

    expect(errorsIn(wall)).toHaveLength(0)
  })
  const playingRoundId = async (host: Parameters<typeof hostView>[0]) => {
    await waitFor(
      () => hostView(host)?.phase === 'playing',
      'the clip to start'
    )

    const roundId = hostView(host)?.round?.id

    if (roundId === undefined) {
      throw new Error('no round is on screen')
    }

    return roundId
  }

  it('[wall] tells the console the clip it sounds is silent, and when it plays again', async () => {
    const { code, host, hostToken } = await harness.openRoom(FAST_GAME)
    const wall = await pairedWall({ code, hostToken })

    await harness.seat({ code, nickname: 'Zoe' })
    host.send({ type: 'host.startRound' })

    const roundId = await playingRoundId(host)

    wall.send({ fault: 'unreachable', roundId, type: 'speaker.reportClip' })
    await waitFor(
      () => hostView(host)?.silentClip != null,
      'the console to hear the clip is silent'
    )
    expect(hostView(host)?.silentClip).toEqual({
      cause: 'unreachable',
      roundId,
      wallNumber: 1
    })

    wall.send({ fault: null, roundId, type: 'speaker.reportClip' })
    await waitFor(
      () => hostView(host)?.silentClip === null,
      'the console to hear the clip again'
    )
  })

  const SAMPLE_URL = 'https://cdnt-preview.dzcdn.net/api/1/1/sample.mp3'

  const soundTestsIn = (wall: Peer<WallServerMessage>) =>
    wall.frames
      .map(({ message }) => message)
      .filter(
        (message) =>
          message.type === 'wall.testSound' ||
          message.type === 'wall.stopSoundTest'
      )

  it('[sound-check] hands the sample to the wall that sounds, and its outcome back to the console', async () => {
    const { code, host, hostToken } = await harness.openRoom(FAST_GAME)
    const speaking = await pairedWall({ code, hostToken })
    const silent = await pairedWall({ code, hostToken })

    host.send({ type: 'host.testSound', url: SAMPLE_URL })
    await waitFor(
      () => soundTestsIn(speaking).length === 1,
      'the speaking wall to be handed the sample'
    )

    const [handed] = soundTestsIn(speaking)

    if (handed?.type !== 'wall.testSound') {
      throw new Error('the wall was not handed a sample')
    }

    expect(handed.url).toBe(SAMPLE_URL)
    expect(soundTestsIn(silent)).toEqual([])

    speaking.send({
      checkId: handed.checkId,
      outcome: 'unreachable',
      type: 'speaker.reportSoundCheck'
    })
    await waitFor(
      () => hostView(host)?.soundCheck != null,
      'the console to hear how the sample went'
    )
    expect(hostView(host)?.soundCheck).toEqual({
      checkId: handed.checkId,
      outcome: 'unreachable'
    })

    host.send({ type: 'host.stopSoundTest' })
    await waitFor(
      () => soundTestsIn(speaking).length === 2,
      'the speaking wall to be told to stop'
    )
    expect(soundTestsIn(speaking).at(-1)).toEqual({
      type: 'wall.stopSoundTest'
    })
  })

  it('[sound-check] keeps no report from a wall that is not the speaker, or for another check', async () => {
    const { code, host, hostToken } = await harness.openRoom(FAST_GAME)
    const speaking = await pairedWall({ code, hostToken })
    const silent = await pairedWall({ code, hostToken })

    host.send({ type: 'host.testSound', url: SAMPLE_URL })
    await waitFor(
      () => soundTestsIn(speaking).length === 1,
      'the speaking wall to be handed the sample'
    )

    const [handed] = soundTestsIn(speaking)
    const checkId = handed?.type === 'wall.testSound' ? handed.checkId : 0

    silent.send({ checkId, outcome: 'heard', type: 'speaker.reportSoundCheck' })
    speaking.send({
      checkId: checkId + 1,
      outcome: 'heard',
      type: 'speaker.reportSoundCheck'
    })

    for (const wall of [silent, speaking]) {
      wall.send({ clientSentAt: 0, type: 'time.ping' })
      await waitFor(
        () => wall.frames.some(({ message }) => message.type === 'time.pong'),
        'the wall to be answered past its report'
      )
    }

    host.send({ type: 'host.setVolume', volume: 0.5 })
    await waitFor(
      () => hostView(host)?.volume === 0.5,
      'the console to see the room once more'
    )
    expect(hostView(host)?.soundCheck).toBeNull()

    speaking.send({
      checkId,
      outcome: 'blocked',
      type: 'speaker.reportSoundCheck'
    })
    await waitFor(
      () => hostView(host)?.soundCheck != null,
      'the console to hear the speaker'
    )
    expect(hostView(host)?.soundCheck?.outcome).toBe('blocked')
  })

  it('[sound-check] refuses a sample off Deezer and a test once the game is on', async () => {
    const { code, host, hostToken } = await harness.openRoom(FAST_GAME)
    const wall = await pairedWall({ code, hostToken })

    host.send({
      type: 'host.testSound',
      url: 'https://elsewhere.example/a.mp3'
    })
    await waitFor(
      () => errorsIn(host).length === 1,
      'the console to be refused the sample'
    )
    expect(errorsIn(host)[0]?.code).toBe('invalid_message')

    await harness.seat({ code, nickname: 'Zoe' })
    host.send({ type: 'host.startRound' })
    await waitFor(() => hostView(host)?.phase !== 'lobby', 'the round to open')
    host.send({ type: 'host.testSound', url: SAMPLE_URL })
    await waitFor(
      () => errorsIn(host).length === 2,
      'the console to be refused the test'
    )
    expect(errorsIn(host)[1]?.code).toBe('wrong_phase')
    expect(soundTestsIn(wall)).toEqual([])
  })

  it('[wall] is not listened to on a clip another screen sounds', async () => {
    const { code, host, hostToken } = await harness.openRoom(FAST_GAME)
    const speaking = await pairedWall({ code, hostToken })
    const silent = await pairedWall({ code, hostToken })

    await harness.seat({ code, nickname: 'Zoe' })
    host.send({ type: 'host.startRound' })

    const roundId = await playingRoundId(host)

    silent.send({ fault: 'stalled', roundId, type: 'speaker.reportClip' })
    speaking.send({
      fault: 'stalled',
      roundId: 'r-gone',
      type: 'speaker.reportClip'
    })
    host.send({ fault: 'blocked', roundId, type: 'speaker.reportClip' })
    speaking.send({ fault: 'stalled', roundId, type: 'speaker.reportClip' })
    await waitFor(
      () => hostView(host)?.silentClip != null,
      'the speaking wall to be heard'
    )
    expect(hostView(host)?.silentClip).toEqual({
      cause: 'stalled',
      roundId,
      wallNumber: 1
    })
    expect(errorsIn(silent)).toEqual([])
  })

  const countingDown = async (host: Parameters<typeof hostContent>[0]) => {
    await waitFor(
      () => hostView(host)?.phase === 'countdown',
      'the countdown to start'
    )

    const view = hostView(host)
    const content = hostContent(host)

    if (view?.round == null || content?.track == null) {
      throw new Error('no clip is counting down')
    }

    return { roundId: view.round.id, track: content.track }
  }

  it('[clip] reloads a clip that would not load before its round, on a fresh preview URL', async () => {
    const { code, host } = await harness.openRoom(SLOW_COUNTDOWN)

    await harness.seat({ code, nickname: 'Zoe' })
    host.send({ type: 'host.startRound' })

    const { roundId, track } = await countingDown(host)

    vi.mocked(fetchHostTrack).mockResolvedValueOnce({
      data: {
        ...track,
        film: null,
        previewUrl: 'https://cdnt-preview.dzcdn.net/fresh/1.mp3'
      },
      status: 'success'
    })
    host.send({ fault: 'unreachable', roundId, type: 'speaker.reportClip' })
    await waitFor(
      () =>
        hostContent(host)?.audioUrl ===
        'https://cdnt-preview.dzcdn.net/fresh/1.mp3',
      'the fresh preview URL'
    )

    expect(hostView(host)?.round?.id).toBe(roundId)
    expect(hostContent(host)?.track?.id).toBe(track.id)
    expect(hostView(host)?.silentClip).toBeNull()
  })

  it('[clip] draws another track when the same preview URL comes back', async () => {
    const { code, host } = await harness.openRoom(SLOW_COUNTDOWN)

    await harness.seat({ code, nickname: 'Zoe' })
    host.send({ type: 'host.startRound' })

    const { roundId, track } = await countingDown(host)

    host.send({ fault: 'unreachable', roundId, type: 'speaker.reportClip' })
    await waitFor(
      () => hostContent(host)?.track?.id !== track.id,
      'another track'
    )

    expect(hostView(host)?.round?.id).toBe(roundId)
    expect(hostView(host)?.phase).toBe('countdown')
    expect(hostView(host)?.silentClip).toBeNull()
  })

  it('[clip] tells the console once the replacement would not load either', async () => {
    const { code, host } = await harness.openRoom(SLOW_COUNTDOWN)

    await harness.seat({ code, nickname: 'Zoe' })
    host.send({ type: 'host.startRound' })

    const { roundId, track } = await countingDown(host)

    host.send({ fault: 'unreachable', roundId, type: 'speaker.reportClip' })
    await waitFor(
      () => hostContent(host)?.track?.id !== track.id,
      'another track'
    )

    const replacement = hostContent(host)?.track?.id

    host.send({ fault: 'unreachable', roundId, type: 'speaker.reportClip' })
    await waitFor(
      () => hostView(host)?.silentClip != null,
      'the console to hear the clip is silent'
    )

    expect(hostContent(host)?.track?.id).toBe(replacement)
  })

  it('[clip] keeps the track a round is already playing', async () => {
    const { code, host } = await harness.openRoom(FAST_GAME)

    await harness.seat({ code, nickname: 'Zoe' })
    host.send({ type: 'host.startRound' })

    const roundId = await playingRoundId(host)
    const track = hostContent(host)?.track?.id

    host.send({ fault: 'unreachable', roundId, type: 'speaker.reportClip' })
    await waitFor(
      () => hostView(host)?.silentClip != null,
      'the console to hear the clip is silent'
    )

    expect(hostContent(host)?.track?.id).toBe(track)
  })

  it('[wall] forgets a silent clip once the sound moves to another screen', async () => {
    const { code, host, hostToken } = await harness.openRoom(FAST_GAME)
    const wall = await pairedWall({ code, hostToken })

    await harness.seat({ code, nickname: 'Zoe' })
    host.send({ type: 'host.startRound' })

    const roundId = await playingRoundId(host)

    wall.send({ fault: 'blocked', roundId, type: 'speaker.reportClip' })
    await waitFor(
      () => hostView(host)?.silentClip != null,
      'the console to hear the clip is silent'
    )

    host.send({ speaker: { kind: 'console' }, type: 'host.chooseSpeaker' })
    await waitFor(
      () => hostView(host)?.walls.every((one) => !one.isSpeaker) === true,
      'the console to take the sound back'
    )
    expect(hostView(host)?.silentClip).toBeNull()

    host.send({ fault: 'stalled', roundId, type: 'speaker.reportClip' })
    await waitFor(
      () => hostView(host)?.silentClip != null,
      'the console to report its own clip'
    )
    expect(hostView(host)?.silentClip?.wallNumber).toBeNull()
  })

  const identifiesIn = (wall: Peer<WallServerMessage>) =>
    wall.frames.filter(({ message }) => message.type === 'wall.identify')

  it('[wall] tells the console its shape, and flashes its number on every wall the console asks', async () => {
    const { code, host, hostToken } = await harness.openRoom()
    const first = await pairedWall({ code, hostToken })
    const second = await pairedWall({ code, hostToken })

    await waitFor(
      () => hostView(host)?.walls.length === 2,
      'the console to list both walls'
    )
    expect(hostView(host)?.walls.map((wall) => wall.aspect)).toEqual([
      null,
      null
    ])

    first.send({ aspect: 1.7777, type: 'wall.reportShape' })
    second.send({ aspect: 0.5625, type: 'wall.reportShape' })
    await waitFor(
      () =>
        hostView(host)
          ?.walls.map((wall) => wall.aspect)
          .toString() === '1.78,0.56',
      'the console to hear both shapes'
    )

    host.send({ type: 'host.identifyWalls' })
    await waitFor(
      () =>
        identifiesIn(first).length === 1 && identifiesIn(second).length === 1,
      'both walls to be asked to say which they are'
    )
  })

  it('[wall] is not asked to identify by anybody but the console', async () => {
    const { code, hostToken } = await harness.openRoom()
    const wall = await pairedWall({ code, hostToken })

    wall.send({ type: 'host.identifyWalls' })
    await waitFor(
      () => errorsIn(wall).length > 0,
      'the wall to be refused a console frame'
    )
    expect(identifiesIn(wall)).toEqual([])
  })
})
