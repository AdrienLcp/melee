import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'

import { DEFAULT_TRACK_SETTINGS } from '@melee/protocol/board'
import { DEFAULT_QUIZ_SETTINGS } from '@melee/protocol/game'
import {
  DEFAULT_MODE_SETTINGS,
  DEFAULT_ROOM_SETTINGS,
  type RoomSettings,
  type Stake
} from '@melee/protocol/room'
import { POINT } from '@melee/protocol/scoring'
import type { PlayerServerMessage } from '@melee/protocol/server-message'

import { startRoomHarness } from './node-room-harness'
import {
  basePointsFor,
  errorsIn,
  FAST_GAME,
  hostContent,
  hostQuestion,
  hostView,
  type Peer,
  playerView,
  quizRound,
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

const STAKED_QUIZ: RoomSettings = {
  ...DEFAULT_ROOM_SETTINGS,
  countdownMs: 20,
  game: { ...DEFAULT_QUIZ_SETTINGS, roundDurationMs: 5_000 },
  mode: DEFAULT_MODE_SETTINGS.staked,
  roundCount: 3
}

const STAKED_BLINDTEST: RoomSettings = {
  ...FAST_GAME,
  mode: DEFAULT_MODE_SETTINGS.staked
}

const transcriptOf = (peer: { frames: { raw: string }[] }): string =>
  peer.frames.map(({ raw }) => raw).join('')

/** A quoted string as it stands in a frame, so `Une` is not found inside `Lune`. */
const quoted = (text: string) => JSON.stringify(text)

/** The seat a test opened at `index`, failing the test when it is not there. */
const seatAt = (seats: Peer<PlayerServerMessage>[], index: number) => {
  const seat = seats[index]

  if (seat === undefined) {
    throw new Error(`No seat at ${index}`)
  }

  return seat
}

const roundIdOf = (seat: Peer<PlayerServerMessage>) =>
  playerView(seat)?.round?.id ?? ''

describe('a staked round', () => {
  let harness: Awaited<ReturnType<typeof startRoomHarness>>

  beforeEach(async () => {
    harness = await startRoomHarness()
  })

  afterEach(async () => {
    await harness.stop()
  })

  const roundInPlay = async (settings: RoomSettings, nicknames: string[]) => {
    const { code, host, hostToken } = await harness.openRoom(settings)
    const seats: Peer<PlayerServerMessage>[] = []

    for (const nickname of nicknames) {
      seats.push(await harness.seat({ code, nickname }))
    }

    host.send({ type: 'host.startRound' })
    await waitFor(
      () => seats.every((seat) => playerView(seat)?.phase === 'playing'),
      'the round to open'
    )

    return { code, host, hostToken, seats }
  }

  const stakeAndWait = async (
    seat: Peer<PlayerServerMessage>,
    stake: Stake
  ) => {
    const youId = playerView(seat)?.youId

    seat.send({ roundId: roundIdOf(seat), stake, type: 'player.stake' })
    await waitFor(
      () =>
        playerView(seat)?.round?.stakes.some(
          ({ playerId }) => playerId === youId
        ) === true,
      'the stake to land'
    )
  }

  it('[ledger] names the proposals with how many took each, a typed digit never counted as one', async () => {
    const { host, seats } = await roundInPlay(STAKED_QUIZ, ['Zoe', 'Ada'])
    const [zoe, ada] = [seatAt(seats, 0), seatAt(seats, 1)]
    const roundId = roundIdOf(zoe)

    await stakeAndWait(zoe, 'square')
    await stakeAndWait(ada, 'cash')
    zoe.send({
      answer: { choiceIndex: 1, kind: 'choice' },
      roundId,
      type: 'player.answer'
    })
    ada.send({
      answer: { guess: '2', kind: 'typed' },
      roundId,
      type: 'player.answer'
    })
    await waitFor(() => harness.reports.roundRows.has(roundId), 'the round row')

    const row = harness.reports.roundRows.get(roundId)

    expect(row?.choiceCounts).toBeNull()
    expect(row?.pay?.proposals?.counts).toEqual([0, 1, 0, 0])
    expect(row?.pay?.proposals?.labels).toHaveLength(4)
    expect(row?.pay?.proposals?.labels[row.pay.proposals.correct]).toBe(
      hostQuestion(host)?.answer.fr
    )
  })

  it('[staked] pays a right duo, square and cash answer by the table, the top step to cash alone', async () => {
    const { host, seats } = await roundInPlay(STAKED_QUIZ, [
      'Zoe',
      'Max',
      'Ada'
    ])
    const [zoe, max, ada] = [
      seatAt(seats, 0),
      seatAt(seats, 1),
      seatAt(seats, 2)
    ]
    const answer = hostQuestion(host)?.answer.en ?? ''

    await stakeAndWait(zoe, 'duo')
    await stakeAndWait(max, 'square')
    await stakeAndWait(ada, 'cash')

    const rightAmong = (seat: Peer<PlayerServerMessage>) =>
      quizRound(playerView(seat))?.choices.findIndex(
        ({ en }) => en === answer
      ) ?? -1

    zoe.send({
      answer: { choiceIndex: rightAmong(zoe), kind: 'choice' },
      roundId: roundIdOf(zoe),
      type: 'player.answer'
    })
    max.send({
      answer: { choiceIndex: rightAmong(max), kind: 'choice' },
      roundId: roundIdOf(max),
      type: 'player.answer'
    })
    ada.send({
      answer: { guess: answer, kind: 'typed' },
      roundId: roundIdOf(ada),
      type: 'player.answer'
    })
    await waitFor(() => hostView(host)?.phase === 'revealed', 'the reveal')

    const view = hostView(host)
    const paidTo = (seat: Peer<PlayerServerMessage>) =>
      basePointsFor({ playerId: playerView(seat)?.youId ?? null, view }) ?? 0
    const isPerfect = (seat: Peer<PlayerServerMessage>) =>
      view?.round?.awards.find(
        ({ playerId }) => playerId === playerView(seat)?.youId
      )?.isPerfect

    // One point of rounding apart at most: the share cuts the clock's half and the answer's.
    expect(Math.abs(paidTo(zoe) - 36 * POINT)).toBeLessThanOrEqual(1)
    expect(Math.abs(paidTo(max) - 54 * POINT)).toBeLessThanOrEqual(1)
    expect(paidTo(ada)).toBe(90 * POINT)
    expect([isPerfect(zoe), isPerfect(max), isPerfect(ada)]).toEqual([
      false,
      false,
      true
    ])

    // Right is right in the ledger, whatever help it took.
    const roundId = view?.round?.id ?? ''

    await waitFor(() => harness.reports.roundRows.has(roundId), 'the round row')
    expect(harness.reports.roundRows.get(roundId)?.correct).toBe(3)
  })

  it('[staked] walks a right duo, alone right, one case on the track', async () => {
    const { host, seats } = await roundInPlay(
      { ...STAKED_QUIZ, board: DEFAULT_TRACK_SETTINGS },
      ['Zoe', 'Max']
    )
    const [zoe, max] = [seatAt(seats, 0), seatAt(seats, 1)]
    const answer = hostQuestion(host)?.answer.en ?? ''

    await stakeAndWait(zoe, 'duo')
    await stakeAndWait(max, 'cash')
    zoe.send({
      answer: {
        choiceIndex:
          quizRound(playerView(zoe))?.choices.findIndex(
            ({ en }) => en === answer
          ) ?? -1,
        kind: 'choice'
      },
      roundId: roundIdOf(zoe),
      type: 'player.answer'
    })
    max.send({
      answer: { guess: 'Nowhere near it', kind: 'typed' },
      roundId: roundIdOf(max),
      type: 'player.answer'
    })
    await waitFor(() => hostView(host)?.phase === 'revealed', 'the reveal')

    const moveOf = (seat: Peer<PlayerServerMessage>) =>
      hostView(host)?.players.find(({ id }) => id === playerView(seat)?.youId)
        ?.board?.move

    expect([moveOf(zoe), moveOf(max)]).toEqual([1, 0])
  })

  it('[staked] keeps each seat’s stake, pay and walk in the ledger, as the room saw them', async () => {
    const { host, seats } = await roundInPlay(
      { ...STAKED_QUIZ, board: DEFAULT_TRACK_SETTINGS },
      ['Zoe', 'Max', 'Ada']
    )
    const [zoe, max, ada] = [
      seatAt(seats, 0),
      seatAt(seats, 1),
      seatAt(seats, 2)
    ]
    const answer = hostQuestion(host)?.answer.en ?? ''
    const pick = (seat: Peer<PlayerServerMessage>) => {
      seat.send({
        answer: {
          choiceIndex:
            quizRound(playerView(seat))?.choices.findIndex(
              ({ en }) => en === answer
            ) ?? -1,
          kind: 'choice'
        },
        roundId: roundIdOf(seat),
        type: 'player.answer'
      })
    }

    await stakeAndWait(zoe, 'duo')
    await stakeAndWait(max, 'square')
    await stakeAndWait(ada, 'cash')
    pick(zoe)
    pick(max)
    ada.send({
      answer: { guess: answer, kind: 'typed' },
      roundId: roundIdOf(ada),
      type: 'player.answer'
    })
    await waitFor(() => hostView(host)?.phase === 'revealed', 'the reveal')

    const view = hostView(host)
    const roundId = view?.round?.id ?? ''

    await waitFor(() => harness.reports.roundRows.has(roundId), 'the round row')

    const pay = harness.reports.roundRows.get(roundId)?.pay
    const seen = [zoe, max, ada].map((seat) => {
      const youId = playerView(seat)?.youId
      const player = view?.players.find(({ id }) => id === youId)

      return {
        cases: player?.board?.move,
        points: view?.round?.awards.find(({ playerId }) => playerId === youId)
          ?.points
      }
    })

    expect(pay?.board).toBe('track')
    expect(pay?.seats.map(({ stake }) => stake)).toEqual([
      'duo',
      'square',
      'cash'
    ])
    expect(
      pay?.seats.map(({ awards, cases }) => ({
        cases,
        points: awards[0]?.points
      }))
    ).toEqual(seen)
    expect(seen.map(({ cases }) => cases)).toEqual([1, 2, 3])
    expect(pay?.seats.every(({ caseBefore }) => caseBefore === 0)).toBe(true)
  })

  it('[staked] gives a cash line one try, banking the half it holds', async () => {
    const { host, seats } = await roundInPlay(STAKED_BLINDTEST, ['Zoe', 'Max'])
    const zoe = seatAt(seats, 0)
    const title = hostContent(host)?.track?.title ?? ''

    await stakeAndWait(zoe, 'cash')
    zoe.send({
      answer: { guess: title, kind: 'typed' },
      roundId: roundIdOf(zoe),
      type: 'player.answer'
    })
    zoe.send({
      answer: { guess: hostContent(host)?.track?.artist ?? '', kind: 'typed' },
      roundId: roundIdOf(zoe),
      type: 'player.answer'
    })
    await waitFor(
      () => errorsIn(zoe).length === 1,
      'the second line to be refused'
    )
    expect(errorsIn(zoe)[0]?.code).toBe('already_buzzed')

    host.send({ roundId: roundIdOf(zoe), type: 'host.reveal' })
    await waitFor(() => hostView(host)?.phase === 'revealed', 'the reveal')

    const award = hostView(host)?.round?.awards.find(
      ({ playerId }) => playerId === playerView(zoe)?.youId
    )

    // A half dared in cash is paid as a right square, and races like one.
    expect(award?.points).toBeGreaterThanOrEqual(54 * POINT)
    expect(award?.points).toBeLessThanOrEqual(60 * POINT)
    expect(award?.isPerfect).toBe(false)
  })

  it('[staked] changes a duo pick between its two, read back by its place among them', async () => {
    const { host, seats } = await roundInPlay(STAKED_QUIZ, ['Zoe', 'Max'])
    const zoe = seatAt(seats, 0)
    const answer = hostQuestion(host)?.answer.en ?? ''

    await stakeAndWait(zoe, 'duo')

    const duo = quizRound(playerView(zoe))?.choices ?? []
    const right = duo.findIndex(({ en }) => en === answer)

    for (const choiceIndex of [1 - right, right]) {
      zoe.send({
        answer: { choiceIndex, kind: 'choice' },
        roundId: roundIdOf(zoe),
        type: 'player.answer'
      })
      await waitFor(
        () => playerView(zoe)?.round?.yourPick === choiceIndex,
        'the pick to land'
      )
      expect(playerView(zoe)?.yourVerdict).toBeNull()
    }

    host.send({ roundId: roundIdOf(zoe), type: 'host.reveal' })
    await waitFor(() => hostView(host)?.phase === 'revealed', 'the reveal')

    expect(
      basePointsFor({
        playerId: playerView(zoe)?.youId ?? null,
        view: hostView(host)
      })
    ).toBeGreaterThan(0)
  })

  it('[staked] refuses a second stake, and an answer the stake does not allow', async () => {
    const { seats } = await roundInPlay(STAKED_QUIZ, ['Zoe', 'Max'])
    const [zoe, max] = [seatAt(seats, 0), seatAt(seats, 1)]

    max.send({
      answer: { choiceIndex: 0, kind: 'choice' },
      roundId: roundIdOf(max),
      type: 'player.answer'
    })
    await stakeAndWait(zoe, 'cash')
    zoe.send({ roundId: roundIdOf(zoe), stake: 'square', type: 'player.stake' })
    zoe.send({
      answer: { choiceIndex: 0, kind: 'choice' },
      roundId: roundIdOf(zoe),
      type: 'player.answer'
    })
    await waitFor(() => errorsIn(zoe).length === 2, 'both to be refused')
    await waitFor(() => errorsIn(max).length === 1, 'the blind pick refused')

    expect(errorsIn(zoe).map(({ code }) => code)).toEqual([
      'already_buzzed',
      'invalid_message'
    ])
    expect(errorsIn(max)[0]?.code).toBe('invalid_message')
    expect(playerView(zoe)?.round?.stakes.map(({ stake }) => stake)).toEqual([
      'cash'
    ])
  })

  it('[staked] refuses a stake in a round that is not staked', async () => {
    const { seats } = await roundInPlay(
      { ...STAKED_QUIZ, mode: DEFAULT_MODE_SETTINGS.choice },
      ['Zoe']
    )
    const zoe = seatAt(seats, 0)

    zoe.send({ roundId: roundIdOf(zoe), stake: 'duo', type: 'player.stake' })
    await waitFor(() => errorsIn(zoe).length === 1, 'the stake refused')

    expect(errorsIn(zoe)[0]?.code).toBe('invalid_message')
  })

  it('[staked] sends a seat its stake’s candidates alone, and every screen the four at the reveal', async () => {
    const { host, seats } = await roundInPlay(STAKED_QUIZ, [
      'Zoe',
      'Max',
      'Ada'
    ])
    const [zoe, max, ada] = [
      seatAt(seats, 0),
      seatAt(seats, 1),
      seatAt(seats, 2)
    ]
    const question = hostQuestion(host)
    const candidates = [question?.answer, ...(question?.decoys ?? [])].map(
      (text) => text?.en ?? ''
    )

    // An unseated console holds the four from the start, as it holds the answer.
    expect(quizRound(hostView(host))?.choices).toHaveLength(4)
    expect(quizRound(playerView(zoe))?.choices).toEqual([])

    await stakeAndWait(zoe, 'cash')
    await stakeAndWait(max, 'duo')
    await stakeAndWait(ada, 'square')

    const duo = quizRound(playerView(max))?.choices.map(({ en }) => en) ?? []

    expect(duo).toHaveLength(2)
    expect(duo).toContain(question?.answer.en)
    expect(quizRound(playerView(ada))?.choices).toHaveLength(4)

    for (const candidate of candidates) {
      expect(transcriptOf(zoe)).not.toContain(quoted(candidate))
    }

    for (const candidate of candidates.filter((one) => !duo.includes(one))) {
      expect(transcriptOf(max)).not.toContain(quoted(candidate))
    }

    host.send({ roundId: roundIdOf(zoe), type: 'host.reveal' })
    await waitFor(
      () => playerView(zoe)?.phase === 'revealed',
      'the reveal on the cash seat'
    )

    expect(quizRound(playerView(zoe))?.choices).toHaveLength(4)
  })
})
