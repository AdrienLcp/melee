import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'

import type { EstimateDeckItem } from '@melee/protocol/deck'
import { DEFAULT_ESTIMATE_SETTINGS } from '@melee/protocol/game'
import type { HostToken } from '@melee/protocol/identifiers'
import {
  DEFAULT_MODE_SETTINGS,
  DEFAULT_ROOM_SETTINGS,
  type RoomSettings,
  type RoundContent,
  type RoundView
} from '@melee/protocol/room'
import { MOST_A_ROUND_PAYS, type Verdict } from '@melee/protocol/scoring'
import {
  type PlayerServerMessage,
  type WallServerMessage,
  wallServerMessageSchema
} from '@melee/protocol/server-message'
import { PROTOCOL_VERSION } from '@melee/protocol/version'

import { startRoomHarness } from './node-room-harness'
import {
  basePointsFor,
  errorsIn,
  hostView,
  leanAndWait,
  type Peer,
  playerView,
  type RoomHarness,
  waitFor
} from './room-harness'

/** Distinctive enough that a raw frame carrying it can only be carrying the answer. */
const TRUTH = 123_456_789

/** Three times off either way pays nothing. */
const NOTHING_FROM_RATIO = 3

/** The whole round on the truth, falling with the logarithm of the miss to nothing at three times off. */
const paidForMiss = (verdict: Verdict | undefined) =>
  verdict?.kind === 'number'
    ? Math.max(
        0,
        Math.round(
          MOST_A_ROUND_PAYS *
            (1 -
              Math.abs(Math.log(verdict.ratio)) / Math.log(NOTHING_FROM_RATIO))
        )
      )
    : null

const NAMES = { en: 'Atlantis', fr: 'Atlantis', pt: 'Atlântida' }

/** France's outline in `public/silhouettes/`, which the mocked row borrows. */
const FRANCE_OUTLINE = '0b5911a2c922.svg'

vi.mock('@/infrastructure/questions/quantity-bank', async (importOriginal) => ({
  ...(await importOriginal<
    typeof import('@/infrastructure/questions/quantity-bank')
  >()),
  drawQuantity: () => ({
    countryCode: 'FRA',
    entity: 'Q0',
    family: 'population.country',
    homeCountry: null,
    liesIn: [],
    names: NAMES,
    value: TRUTH,
    wellKnownIn: []
  })
}))

const ESTIMATE: RoomSettings = {
  ...DEFAULT_ROOM_SETTINGS,
  countdownMs: 20,
  game: DEFAULT_ESTIMATE_SETTINGS,
  mode: DEFAULT_MODE_SETTINGS.number,
  roundCount: 3
}

const estimateRound = (
  view: { round: RoundView | null } | null
): Extract<RoundContent, { kind: 'estimate' }> | null => {
  const content = view?.round?.content

  return content?.kind === 'estimate' ? content : null
}

const transcriptOf = (frames: { raw: string }[]): string =>
  frames.map(({ raw }) => raw).join('')

const wallView = (wall: Peer<WallServerMessage>) => {
  for (const { message } of wall.frames.toReversed()) {
    if (message.type === 'room.updated' || message.type === 'welcome') {
      return message.view
    }
  }

  return null
}

let harness: RoomHarness

beforeEach(async () => {
  harness = await startRoomHarness()
})

afterEach(async () => {
  await harness.stop()
})

const pairedWall = async ({
  code,
  hostToken
}: {
  code: string
  hostToken: HostToken
}): Promise<Peer<WallServerMessage>> => {
  const wall = await harness.connect(code, wallServerMessageSchema)

  wall.send({
    hostToken,
    protocolVersion: PROTOCOL_VERSION,
    role: 'wall',
    type: 'hello'
  })
  await waitFor(() => wallView(wall) !== null, 'the wall to be welcomed')

  return wall
}

const roundInPlay = async () => {
  const { code, host, hostToken } = await harness.openRoom(ESTIMATE)
  const wall = await pairedWall({ code, hostToken })
  const zoe = await harness.seat({ code, nickname: 'Zoe' })
  const max = await harness.seat({ code, nickname: 'Max' })
  const lou = await harness.seat({ code, nickname: 'Lou' })

  host.send({ type: 'host.startRound' })
  await waitFor(
    () => playerView(zoe)?.phase === 'playing',
    'the question to go up'
  )

  return {
    host,
    lou,
    max,
    roundId: playerView(zoe)?.round?.id ?? '',
    wall,
    zoe
  }
}

const guess = ({
  roundId,
  seat,
  value
}: {
  roundId: string
  seat: Peer<PlayerServerMessage>
  value: number
}) =>
  seat.send({
    answer: { guess: value, kind: 'number' },
    roundId,
    type: 'player.answer'
  })

describe('an estimate round through the seam', () => {
  it('[estimate] asks every seat the question and hands the value to the console alone', async () => {
    const { host, wall, zoe } = await roundInPlay()
    const round = estimateRound(playerView(zoe))

    expect(round?.question).toEqual({
      family: 'population.country',
      kind: 'bank',
      names: NAMES,
      photo: null,
      silhouette: FRANCE_OUTLINE
    })
    expect(round?.value).toBeNull()
    expect(round?.revealedGuesses).toBeNull()
    expect(round?.yourGuess).toBeNull()
    expect(hostView(host)?.currentContent).toEqual({
      kind: 'estimate',
      value: TRUTH
    })
    expect(wallView(wall)?.currentContent).toEqual({ kind: 'estimate' })
  })

  it('[estimate] sends no frame carrying the value or another seat’s guess before the reveal, to a seat or the wall', async () => {
    const { lou, max, roundId, wall, zoe } = await roundInPlay()

    guess({ roundId, seat: max, value: 777_000_001 })
    await waitFor(
      () => estimateRound(playerView(max))?.yourGuess === 777_000_001,
      'the guess to land'
    )

    for (const seat of [zoe, lou]) {
      expect(transcriptOf(seat.frames)).not.toContain(String(TRUTH))
      expect(transcriptOf(seat.frames)).not.toContain('777000001')
    }
    expect(transcriptOf(max.frames)).not.toContain(String(TRUTH))
    expect(transcriptOf(wall.frames)).not.toContain(String(TRUTH))
    expect(transcriptOf(wall.frames)).not.toContain('777000001')
  })

  it('[estimate] refuses a second guess and a guess of nought', async () => {
    const { roundId, zoe } = await roundInPlay()

    guess({ roundId, seat: zoe, value: 0 })
    await waitFor(() => errorsIn(zoe).length === 1, 'nought refused')
    guess({ roundId, seat: zoe, value: 100 })
    await waitFor(
      () => estimateRound(playerView(zoe))?.yourGuess === 100,
      'the guess to land'
    )
    guess({ roundId, seat: zoe, value: 200 })
    await waitFor(() => errorsIn(zoe).length === 2, 'the second guess refused')

    expect(errorsIn(zoe).map(({ code }) => code)).toEqual([
      'invalid_message',
      'already_buzzed'
    ])
    expect(estimateRound(playerView(zoe))?.yourGuess).toBe(100)
  })

  it('[estimate] pays the number left in a field as it stood, flagged unsent, and a guess sent after a lean as sent', async () => {
    const { host, lou, max, roundId, zoe } = await roundInPlay()

    await leanAndWait({
      answer: { guess: TRUTH * 2, kind: 'number' },
      roundId,
      seat: zoe
    })
    await leanAndWait({
      answer: { guess: TRUTH, kind: 'number' },
      roundId,
      seat: zoe
    })
    await leanAndWait({
      answer: { guess: TRUTH * 5, kind: 'number' },
      roundId,
      seat: max
    })
    guess({ roundId, seat: max, value: TRUTH })
    await waitFor(
      () => (playerView(lou)?.round?.answers.length ?? 0) === 1,
      'the sent guess to land'
    )
    host.send({ roundId, type: 'host.reveal' })
    await waitFor(() => hostView(host)?.phase === 'revealed', 'the reveal')

    const awardOf = (seat: Peer<PlayerServerMessage>) =>
      hostView(host)?.round?.awards.find(
        (award) => award.playerId === playerView(seat)?.youId
      )

    expect(awardOf(zoe)).toMatchObject({
      isPerfect: true,
      isUnsent: true,
      speedBonus: 0,
      verdict: { kind: 'number', ratio: 1 }
    })
    expect(awardOf(max)).toMatchObject({
      isUnsent: false,
      verdict: { kind: 'number', ratio: 1 }
    })
    expect(awardOf(lou)).toBeUndefined()
  })

  it('[estimate] pays each guess for how far it fell, with no speed bonus, and nothing three times off', async () => {
    const { host, lou, max, roundId, zoe } = await roundInPlay()

    guess({ roundId, seat: zoe, value: TRUTH * 1.01 })
    guess({ roundId, seat: max, value: TRUTH / 2 })
    guess({ roundId, seat: lou, value: TRUTH * 11 })
    await waitFor(() => playerView(zoe)?.phase === 'revealed', 'the reveal')

    const view = hostView(host)
    const idOf = (seat: Peer<PlayerServerMessage>) =>
      playerView(seat)?.youId ?? null
    const awardOf = (seat: Peer<PlayerServerMessage>) =>
      view?.round?.awards.find((award) => award.playerId === idOf(seat))
    const ratioOf = (seat: Peer<PlayerServerMessage>) => {
      const verdict = awardOf(seat)?.verdict

      return verdict?.kind === 'number' ? verdict.ratio : null
    }

    expect(ratioOf(zoe)).toBeCloseTo(1.01)
    expect(ratioOf(max)).toBeCloseTo(0.5)
    expect(ratioOf(lou)).toBeCloseTo(11)
    expect(basePointsFor({ playerId: idOf(zoe), view })).toBe(
      paidForMiss(awardOf(zoe)?.verdict)
    )
    expect(basePointsFor({ playerId: idOf(max), view })).toBe(
      paidForMiss(awardOf(max)?.verdict)
    )
    expect(basePointsFor({ playerId: idOf(zoe), view })).toBeGreaterThan(
      basePointsFor({ playerId: idOf(max), view }) ?? 0
    )
    expect(basePointsFor({ playerId: idOf(lou), view })).toBe(0)
    expect([zoe, max, lou].map((seat) => awardOf(seat)?.speedBonus)).toEqual([
      0, 0, 0
    ])

    const revealed = estimateRound(playerView(lou))

    expect(revealed?.value).toBe(TRUTH)
    expect(
      revealed?.revealedGuesses?.map(({ guess }) => guess).toSorted()
    ).toEqual([TRUTH * 1.01, TRUTH / 2, TRUTH * 11].toSorted())
  })
})

/** Distinctive enough that a raw frame carrying it can only be carrying the deck's answer. */
const DRIVEN = 7_654_321

const FAMILY_ESTIMATE: RoomSettings = {
  ...ESTIMATE,
  lineUp: [DEFAULT_ESTIMATE_SETTINGS],
  lineUpAt: 0
}

const familyRoom = async (items: EstimateDeckItem[]) => {
  const { code, host } = await harness.openRoom(FAMILY_ESTIMATE)
  const zoe = await harness.seat({ code, nickname: 'Zoe' })

  await harness.seat({ code, nickname: 'Max' })
  host.send({ decks: [{ game: 'estimate', items }], type: 'host.setDecks' })

  return { host, zoe }
}

describe('an estimate deck', () => {
  it('[estimate] deals the deck first, its value withheld until the reveal, then the bank', async () => {
    const { host, zoe } = await familyRoom([
      {
        prompt: 'How many kilometres did we drive this summer?',
        unit: 'km',
        value: DRIVEN
      }
    ])

    await waitFor(
      () => hostView(host)?.deckSummaries[0] != null,
      'the deck to load'
    )
    host.send({ type: 'host.startRound' })
    await waitFor(
      () => playerView(zoe)?.phase === 'playing',
      'the question to go up'
    )

    expect(estimateRound(playerView(zoe))?.question).toEqual({
      kind: 'own',
      prompt: 'How many kilometres did we drive this summer?',
      unit: 'km'
    })
    expect(transcriptOf(zoe.frames)).not.toContain(String(DRIVEN))
    expect(hostView(host)?.currentContent).toEqual({
      kind: 'estimate',
      value: DRIVEN
    })

    const roundId = playerView(zoe)?.round?.id ?? ''

    host.send({ roundId, type: 'host.reveal' })
    await waitFor(() => playerView(zoe)?.phase === 'revealed', 'the reveal')

    expect(estimateRound(playerView(zoe))?.value).toBe(DRIVEN)

    host.send({ type: 'host.nextRound' })
    await waitFor(
      () =>
        playerView(zoe)?.phase === 'playing' &&
        playerView(zoe)?.round?.id !== roundId,
      'the bank to take over'
    )

    expect(estimateRound(playerView(zoe))?.question).toEqual({
      family: 'population.country',
      kind: 'bank',
      names: NAMES,
      photo: null,
      silhouette: FRANCE_OUTLINE
    })
    expect(hostView(host)?.deckSummaries).toEqual([{ played: 1, size: 1 }])
  })

  it('[estimate] refuses a deck whose bare whole number reads as a year', async () => {
    const { host } = await familyRoom([
      { prompt: 'When did we buy the house?', unit: null, value: 1999 }
    ])

    await waitFor(
      () => errorsIn(host).some(({ code }) => code === 'invalid_message'),
      'the year-like deck to be refused'
    )
    expect(hostView(host)?.deckSummaries).toEqual([null])
  })
})
