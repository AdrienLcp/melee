import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'

import {
  type BoardSettings,
  POINTS_PER_CASE,
  TRACK_TIE_WINDOW_MS
} from '@melee/protocol/board'
import { DEFAULT_MODE_SETTINGS } from '@melee/protocol/room'
import { MOST_A_ROUND_PAYS } from '@melee/protocol/scoring'
import type {
  HostServerMessage,
  PlayerServerMessage
} from '@melee/protocol/server-message'

import { startRoomHarness } from './node-room-harness'
import {
  blindtestRound,
  errorsIn,
  FAST_GAME,
  halves,
  hostContent,
  hostView,
  type Peer,
  playerView,
  type RoomHarness,
  sleep,
  waitFor
} from './room-harness'

vi.mock('@/infrastructure/music/deezer-client', async () => {
  const { deezerClientStub } = await import('./room-harness')

  return deezerClientStub()
})

const TRACK: BoardSettings = {
  catchUp: false,
  kind: 'track',
  length: 10,
  strategy: 'onePointOneCase'
}

/** First home wins: a track and no round count, the finish ending the evening. */
const ON_A_TRACK = {
  ...FAST_GAME,
  board: TRACK,
  roundCount: null,
  teams: { count: 2, kind: 'drawn' as const }
}

/** A right answer judged on the buzzer pays the whole round, which walks this many cases. */
const A_RIGHT_ANSWER_WALKS = Math.floor(MOST_A_ROUND_PAYS / POINTS_PER_CASE)

const idOf = (player: Peer<PlayerServerMessage>): string =>
  playerView(player)?.youId ?? ''

/** The room's settings as they stand, on another board: what the console's strip sends. */
const layBoard = (host: Peer<HostServerMessage>, board: BoardSettings) => {
  const settings = hostView(host)?.settings

  if (settings !== undefined) {
    host.send({ settings: { ...settings, board }, type: 'host.updateSettings' })
  }
}

const isRefused = (host: Peer<HostServerMessage>, code: string): boolean =>
  errorsIn(host).some((error) => error.code === code)

describe('a room racing on a track', () => {
  let harness: RoomHarness

  beforeEach(async () => {
    harness = await startRoomHarness()
  })

  afterEach(async () => {
    await harness.stop()
  })

  const openTwoTeams = async ({
    board = TRACK,
    endsAtFinish = true,
    roundCount = null
  }: {
    board?: BoardSettings
    endsAtFinish?: boolean
    roundCount?: number | null
  } = {}) => {
    const { code, host } = await harness.openRoom({
      ...ON_A_TRACK,
      board,
      endsAtFinish,
      roundCount
    })
    const anna = await harness.seat({ code, nickname: 'Anna' })
    const ben = await harness.seat({ code, nickname: 'Ben' })
    const carl = await harness.seat({ code, nickname: 'Carl' })

    host.send({
      assignment: [[idOf(anna)], [idOf(ben), idOf(carl)]],
      type: 'host.drawTeams'
    })

    return { anna, ben, host }
  }

  const awaitClip = async (host: Peer<HostServerMessage>) => {
    await waitFor(() => hostView(host)?.phase === 'playing', 'the clip')
  }

  const revealAnnaRight = async ({
    anna,
    host
  }: Awaited<ReturnType<typeof openTwoTeams>>) => {
    await awaitClip(host)

    const roundId = hostView(host)?.round?.id ?? ''

    anna.send({ roundId, type: 'player.buzz' })
    await waitFor(() => hostView(host)?.phase === 'buzzed', 'the buzz')
    host.send({
      playerId: idOf(anna),
      roundId,
      type: 'host.judge',
      verdict: halves(true, true)
    })
    await waitFor(() => hostView(host)?.phase === 'revealed', 'the reveal')
  }

  it('[board] walks a team a case per thirty points at the reveal, and banks it', async () => {
    const room = await openTwoTeams()

    room.host.send({ type: 'host.startRound' })
    await awaitClip(room.host)

    expect(hostView(room.host)?.teams.map((team) => team.board)).toEqual([
      { case: 0, move: 0 },
      { case: 0, move: 0 }
    ])

    await revealAnnaRight(room)

    expect(playerView(room.ben)?.teams.map((team) => team.board)).toEqual([
      { case: A_RIGHT_ANSWER_WALKS, move: A_RIGHT_ANSWER_WALKS },
      { case: 0, move: 0 }
    ])
    expect(playerView(room.ben)?.players.map((player) => player.board)).toEqual(
      [null, null, null]
    )

    room.host.send({ type: 'host.nextRound' })
    await waitFor(
      () => hostView(room.host)?.phase === 'playing',
      'the next clip'
    )

    expect(hostView(room.host)?.teams[0]?.board).toEqual({
      case: A_RIGHT_ANSWER_WALKS,
      move: 0
    })
  })

  it('[board] lets the host correct a move under the reveal', async () => {
    const room = await openTwoTeams()

    room.host.send({ type: 'host.startRound' })
    await revealAnnaRight(room)
    room.host.send({
      change: { cases: -1, kind: 'cases' },
      target: { kind: 'team', teamId: 'team-1' },
      type: 'host.adjustScore'
    })
    await waitFor(
      () =>
        hostView(room.host)?.teams[0]?.board?.case === A_RIGHT_ANSWER_WALKS - 1,
      'the correction'
    )

    expect(hostView(room.host)?.teams[0]).toMatchObject({
      board: { case: A_RIGHT_ANSWER_WALKS - 1, move: A_RIGHT_ANSWER_WALKS }
    })
  })

  it('[board] refuses a correction in points on a track', async () => {
    const room = await openTwoTeams()

    room.host.send({
      change: { kind: 'points', points: MOST_A_ROUND_PAYS },
      target: { kind: 'team', teamId: 'team-1' },
      type: 'host.adjustScore'
    })
    await waitFor(
      () =>
        errorsIn(room.host).some((error) => error.code === 'invalid_message'),
      'the refusal'
    )

    expect(hostView(room.host)?.teams[0]?.score).toBe(0)
  })

  it('[board] ends the evening on the reveal a pawn reaches the last case', async () => {
    const room = await openTwoTeams()

    room.host.send({
      change: { cases: TRACK.length - 1, kind: 'cases' },
      target: { kind: 'team', teamId: 'team-1' },
      type: 'host.adjustScore'
    })
    room.host.send({ type: 'host.startRound' })
    await revealAnnaRight(room)

    expect(hostView(room.host)?.teams[0]?.board).toEqual({
      case: TRACK.length,
      move: 1
    })

    room.host.send({ type: 'host.nextRound' })
    await waitFor(
      () => hostView(room.host)?.phase === 'finished',
      'the final board'
    )
  })

  it('[board] plays on past the final board of a race, the pawns where they stood and the rounds counted on', async () => {
    const room = await openTwoTeams()

    room.host.send({
      change: { cases: TRACK.length - 1, kind: 'cases' },
      target: { kind: 'team', teamId: 'team-1' },
      type: 'host.adjustScore'
    })
    room.host.send({ type: 'host.startRound' })
    await revealAnnaRight(room)
    room.host.send({ type: 'host.nextRound' })
    await waitFor(
      () => hostView(room.host)?.phase === 'finished',
      'the final board'
    )

    room.host.send({ type: 'host.keepPlaying' })
    room.host.send({ type: 'host.startRound' })
    await waitFor(
      () => hostView(room.host)?.phase === 'countdown',
      'the next round'
    )

    const view = hostView(room.host)

    expect(view?.round?.index).toBe(2)
    expect(view?.settings.endsAtFinish).toBe(false)
    expect(view?.teams[0]?.board?.case).toBe(TRACK.length)
    expect(view?.teams[0]?.score).toBeGreaterThan(0)
  })

  it('[board] refuses to play on past a final board the finish did not end', async () => {
    const room = await openTwoTeams({ endsAtFinish: false, roundCount: 1 })

    room.host.send({ type: 'host.startRound' })
    await revealAnnaRight(room)
    room.host.send({ type: 'host.nextRound' })
    await waitFor(
      () => hostView(room.host)?.phase === 'finished',
      'the final board'
    )
    room.host.send({ type: 'host.keepPlaying' })
    await waitFor(
      () => errorsIn(room.host).some(({ code }) => code === 'wrong_phase'),
      'the refusal'
    )

    expect(hostView(room.host)?.phase).toBe('finished')
  })

  it('[board] tells a seat the reveal a pawn gets home on is the last', async () => {
    const room = await openTwoTeams()

    room.host.send({
      change: { cases: TRACK.length - A_RIGHT_ANSWER_WALKS - 1, kind: 'cases' },
      target: { kind: 'team', teamId: 'team-1' },
      type: 'host.adjustScore'
    })
    room.host.send({ type: 'host.startRound' })
    await revealAnnaRight(room)
    await waitFor(
      () => playerView(room.anna)?.phase === 'revealed',
      'the reveal on a seat'
    )

    expect(playerView(room.anna)?.round?.isFinal).toBe(false)

    room.host.send({ type: 'host.nextRound' })
    await revealAnnaRight(room)
    await waitFor(
      () => playerView(room.anna)?.round?.isFinal === true,
      'the last reveal on a seat'
    )
  })

  it('[board] keeps the last round of a count unmarked until its reveal', async () => {
    const room = await openTwoTeams({ endsAtFinish: false, roundCount: 1 })

    room.host.send({ type: 'host.startRound' })
    await awaitClip(room.host)
    await waitFor(
      () => playerView(room.anna)?.phase === 'playing',
      'the clip on a seat'
    )

    expect(playerView(room.anna)?.round?.isFinal).toBe(false)

    await revealAnnaRight(room)
    await waitFor(
      () => playerView(room.anna)?.round?.isFinal === true,
      'the last reveal on a seat'
    )
  })

  const sendATeamHome = async (
    room: Awaited<ReturnType<typeof openTwoTeams>>
  ) => {
    room.host.send({
      change: { cases: TRACK.length - 1, kind: 'cases' },
      target: { kind: 'team', teamId: 'team-1' },
      type: 'host.adjustScore'
    })
    room.host.send({ type: 'host.startRound' })
    await revealAnnaRight(room)
    room.host.send({ type: 'host.nextRound' })
    await waitFor(
      () => hostView(room.host)?.round?.index === 2,
      'the next round'
    )
  }

  it('[board] plays a counted evening on past a pawn home', async () => {
    const room = await openTwoTeams({ roundCount: 3 })

    await sendATeamHome(room)

    expect(hostView(room.host)?.teams[0]?.board?.case).toBe(TRACK.length)
  })

  it('[board] plays an endless evening on past a pawn home', async () => {
    const room = await openTwoTeams({ endsAtFinish: false })

    await sendATeamHome(room)

    expect(hostView(room.host)?.phase).not.toBe('finished')
  })

  it('[board] moves the finish under a round in play, the pawns where they stand', async () => {
    const room = await openTwoTeams()

    room.host.send({ type: 'host.startRound' })
    await revealAnnaRight(room)
    room.host.send({ type: 'host.nextRound' })
    await waitFor(() => hostView(room.host)?.round?.index === 2, 'round two')
    await awaitClip(room.host)
    layBoard(room.host, { ...TRACK, length: 20 })
    await waitFor(
      () => hostView(room.host)?.settings.board.kind === 'track',
      'the settings'
    )
    await waitFor(
      () => JSON.stringify(hostView(room.host)?.settings.board).includes('20'),
      'the longer track'
    )

    expect(hostView(room.host)?.teams[0]?.board).toEqual({
      case: A_RIGHT_ANSWER_WALKS,
      move: 0
    })
  })

  it('[board] lays a track mid-game on the cases a team already walked on points', async () => {
    const room = await openTwoTeams({ board: { kind: 'points' } })

    room.host.send({ type: 'host.startRound' })
    await revealAnnaRight(room)
    room.host.send({ type: 'host.nextRound' })
    await waitFor(() => hostView(room.host)?.round?.index === 2, 'round two')
    await revealAnnaRight(room)

    expect(hostView(room.host)?.teams.map((team) => team.board)).toEqual([
      null,
      null
    ])

    layBoard(room.host, TRACK)
    await waitFor(
      () => hostView(room.host)?.teams[0]?.board !== null,
      'the track'
    )

    // The first round's walk was banked unseen, the second is the one on
    // screen.
    expect(hostView(room.host)?.teams.map((team) => team.board)).toEqual([
      { case: 2 * A_RIGHT_ANSWER_WALKS, move: A_RIGHT_ANSWER_WALKS },
      { case: 0, move: 0 }
    ])
  })

  it('[board] refuses a finish a pawn already stands on', async () => {
    const room = await openTwoTeams({ board: { ...TRACK, length: 40 } })

    room.host.send({
      change: { cases: TRACK.length, kind: 'cases' },
      target: { kind: 'team', teamId: 'team-1' },
      type: 'host.adjustScore'
    })
    room.host.send({ type: 'host.startRound' })
    await awaitClip(room.host)

    expect(hostView(room.host)?.furthestCase).toBe(TRACK.length)

    layBoard(room.host, TRACK)
    await waitFor(() => isRefused(room.host, 'invalid_message'), 'the refusal')

    expect(hostView(room.host)?.settings.board).toMatchObject({ length: 40 })
  })

  it('[board] keeps the track under a round in play, and takes it up at the reveal', async () => {
    const room = await openTwoTeams()

    room.host.send({ type: 'host.startRound' })
    await awaitClip(room.host)
    layBoard(room.host, { kind: 'points' })
    await waitFor(() => isRefused(room.host, 'wrong_phase'), 'the refusal')
    await revealAnnaRight(room)
    layBoard(room.host, { kind: 'points' })
    await waitFor(
      () => hostView(room.host)?.settings.board.kind === 'points',
      'the points'
    )

    expect(hostView(room.host)?.teams.map((team) => team.board)).toEqual([
      null,
      null
    ])
    expect(hostView(room.host)?.teams[0]?.score).toBe(MOST_A_ROUND_PAYS)
  })

  it('[board] refuses a new board on the final board', async () => {
    const room = await openTwoTeams()

    room.host.send({ type: 'host.startRound' })
    await awaitClip(room.host)
    room.host.send({ type: 'host.endGame' })
    await waitFor(
      () => hostView(room.host)?.phase === 'finished',
      'the final board'
    )
    layBoard(room.host, { ...TRACK, length: 20 })
    await waitFor(() => isRefused(room.host, 'wrong_phase'), 'the refusal')

    expect(hostView(room.host)?.settings.board).toMatchObject({
      length: TRACK.length
    })
  })
})

describe('a room racing every seat on a track', () => {
  let harness: RoomHarness

  beforeEach(async () => {
    harness = await startRoomHarness()
  })

  afterEach(async () => {
    await harness.stop()
  })

  const openTwoSeats = async (mode = FAST_GAME.mode) => {
    const { code, host } = await harness.openRoom({
      ...FAST_GAME,
      board: TRACK,
      mode,
      roundCount: null
    })
    const anna = await harness.seat({ code, nickname: 'Anna' })
    const ben = await harness.seat({ code, nickname: 'Ben' })

    return { anna, ben, code, host }
  }

  const boardsOf = (host: Peer<HostServerMessage>) =>
    Object.fromEntries(
      (hostView(host)?.players ?? []).map((player) => [
        player.nickname,
        player.board
      ])
    )

  const revealRight = async ({
    host,
    player
  }: {
    host: Peer<HostServerMessage>
    player: Peer<PlayerServerMessage>
  }) => {
    await waitFor(() => hostView(host)?.phase === 'playing', 'the clip')

    const roundId = hostView(host)?.round?.id ?? ''

    player.send({ roundId, type: 'player.buzz' })
    await waitFor(() => hostView(host)?.phase === 'buzzed', 'the buzz')
    host.send({
      playerId: idOf(player),
      roundId,
      type: 'host.judge',
      verdict: halves(true, true)
    })
    await waitFor(() => hostView(host)?.phase === 'revealed', 'the reveal')
  }

  it('[board] walks the seat a judged buzz paid, a pawn per seat', async () => {
    const { anna, ben, host } = await openTwoSeats()

    host.send({ type: 'host.startRound' })
    await revealRight({ host, player: anna })

    expect(hostView(host)?.teams).toEqual([])
    expect(boardsOf(host)).toEqual({
      Anna: { case: A_RIGHT_ANSWER_WALKS, move: A_RIGHT_ANSWER_WALKS },
      Ben: { case: 0, move: 0 }
    })
    expect(playerView(ben)?.players.map((player) => player.board)).toEqual([
      { case: A_RIGHT_ANSWER_WALKS, move: A_RIGHT_ANSWER_WALKS },
      { case: 0, move: 0 }
    ])

    host.send({ type: 'host.nextRound' })
    await waitFor(() => hostView(host)?.phase === 'playing', 'the next clip')

    expect(boardsOf(host).Anna).toEqual({ case: A_RIGHT_ANSWER_WALKS, move: 0 })
  })

  it('[board] walks the clearly quicker of two right picks a case further', async () => {
    const { anna, ben, host } = await openTwoSeats(DEFAULT_MODE_SETTINGS.choice)

    host.send({ type: 'host.startRound' })
    await waitFor(() => playerView(anna)?.phase === 'playing', 'the clip')

    const roundId = playerView(anna)?.round?.id ?? ''
    const right = (blindtestRound(playerView(anna))?.choices ?? []).findIndex(
      (choice) => choice.title === hostContent(host)?.track?.title
    )
    const pick = {
      answer: { choiceIndex: right, kind: 'choice' as const },
      roundId,
      type: 'player.answer' as const
    }

    anna.send(pick)
    await sleep(TRACK_TIE_WINDOW_MS + 200)
    ben.send(pick)
    await waitFor(() => hostView(host)?.phase === 'revealed', 'the reveal')

    expect(boardsOf(host)).toEqual({
      Anna: { case: A_RIGHT_ANSWER_WALKS + 1, move: A_RIGHT_ANSWER_WALKS + 1 },
      Ben: { case: A_RIGHT_ANSWER_WALKS, move: A_RIGHT_ANSWER_WALKS }
    })
  })

  it('[board] starts a seat that arrives mid-round on the start', async () => {
    const { anna, code, host } = await openTwoSeats()

    host.send({ type: 'host.startRound' })
    await waitFor(() => hostView(host)?.phase === 'playing', 'the clip')
    await harness.seat({ code, nickname: 'Carl' })
    await revealRight({ host, player: anna })

    expect(boardsOf(host).Carl).toEqual({ case: 0, move: 0 })
  })

  it('[board] takes a pawn off the track with the seat that leaves', async () => {
    const { anna, ben, host } = await openTwoSeats()

    host.send({ type: 'host.startRound' })
    await revealRight({ host, player: anna })
    ben.send({ type: 'player.leave' })
    await waitFor(
      () => hostView(host)?.players.length === 1,
      "Ben's seat to go"
    )

    expect(boardsOf(host)).toEqual({
      Anna: { case: A_RIGHT_ANSWER_WALKS, move: A_RIGHT_ANSWER_WALKS }
    })
  })

  it('[board] lets the host move a seat, and puts every pawn back on the start to play again', async () => {
    const { anna, host } = await openTwoSeats()

    host.send({
      change: { cases: 3, kind: 'cases' },
      target: { kind: 'seat', playerId: idOf(anna) },
      type: 'host.adjustScore'
    })
    await waitFor(
      () => boardsOf(host).Anna?.case === 3,
      'the correction to move the pawn'
    )
    host.send({ type: 'host.startRound' })
    await waitFor(() => hostView(host)?.phase === 'playing', 'the clip')
    host.send({ type: 'host.endGame' })
    await waitFor(() => hostView(host)?.phase === 'finished', 'the board')

    expect(boardsOf(host).Anna).toEqual({ case: 3, move: 0 })

    host.send({ type: 'host.playAgain' })
    await waitFor(() => hostView(host)?.phase === 'lobby', 'the lobby')

    expect(boardsOf(host).Anna).toEqual({ case: 0, move: 0 })
  })

  const openTwoSeatsOnPoints = async () => {
    const { code, host } = await harness.openRoom({
      ...FAST_GAME,
      board: { kind: 'points' },
      roundCount: null
    })
    const anna = await harness.seat({ code, nickname: 'Anna' })
    const ben = await harness.seat({ code, nickname: 'Ben' })

    return { anna, ben, host }
  }

  it('[board] lays a track mid-game on the cases the points already walked', async () => {
    const { anna, host } = await openTwoSeatsOnPoints()

    host.send({ type: 'host.startRound' })
    await revealRight({ host, player: anna })

    expect(boardsOf(host)).toEqual({ Anna: null, Ben: null })
    expect(hostView(host)?.furthestCase).toBe(A_RIGHT_ANSWER_WALKS)

    layBoard(host, TRACK)
    await waitFor(() => boardsOf(host).Anna?.case !== undefined, 'the track')

    expect(boardsOf(host)).toEqual({
      Anna: { case: A_RIGHT_ANSWER_WALKS, move: A_RIGHT_ANSWER_WALKS },
      Ben: { case: 0, move: 0 }
    })

    host.send({ type: 'host.nextRound' })
    await waitFor(() => hostView(host)?.round?.index === 2, 'round two')

    expect(boardsOf(host).Anna).toEqual({ case: A_RIGHT_ANSWER_WALKS, move: 0 })
  })

  it('[board] carries a correction in points onto the track laid after it, and one in cases back', async () => {
    const { anna, ben, host } = await openTwoSeatsOnPoints()

    host.send({
      change: { kind: 'points', points: MOST_A_ROUND_PAYS },
      target: { kind: 'seat', playerId: idOf(anna) },
      type: 'host.adjustScore'
    })
    await waitFor(
      () => hostView(host)?.furthestCase === A_RIGHT_ANSWER_WALKS,
      'the correction'
    )
    layBoard(host, TRACK)
    await waitFor(() => boardsOf(host).Anna?.case !== undefined, 'the track')

    expect(boardsOf(host).Anna).toEqual({ case: A_RIGHT_ANSWER_WALKS, move: 0 })

    host.send({
      change: { cases: 2, kind: 'cases' },
      target: { kind: 'seat', playerId: idOf(ben) },
      type: 'host.adjustScore'
    })
    await waitFor(() => boardsOf(host).Ben?.case === 2, 'the walk')
    layBoard(host, { kind: 'points' })
    await waitFor(() => boardsOf(host).Ben === null, 'the points')

    expect(
      hostView(host)?.players.find((player) => player.id === idOf(ben))?.score
    ).toBe(2 * POINTS_PER_CASE)
  })

  it('[board] ends the game on the reveal a seat reaches the last case', async () => {
    const { anna, host } = await openTwoSeats()

    host.send({
      change: { cases: TRACK.length - 1, kind: 'cases' },
      target: { kind: 'seat', playerId: idOf(anna) },
      type: 'host.adjustScore'
    })
    host.send({ type: 'host.startRound' })
    await revealRight({ host, player: anna })
    host.send({ type: 'host.nextRound' })
    await waitFor(() => hostView(host)?.phase === 'finished', 'the final board')
  })
})
