import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'

import { DEFAULT_PAIRS_BRAWL_SETTINGS } from '@melee/protocol/game'
import {
  DEFAULT_MODE_SETTINGS,
  DEFAULT_ROOM_SETTINGS,
  type RoomSettings
} from '@melee/protocol/room'
import type { PlayerServerMessage } from '@melee/protocol/server-message'

import { nowMs } from '@/infrastructure/clock'

import { startRoomHarness } from './node-room-harness'
import {
  errorsIn,
  hostView,
  type Peer,
  pairsBrawlRound,
  playerView,
  type RoomHarness,
  waitFor
} from './room-harness'

vi.mock('@/infrastructure/music/deezer-client', async () => {
  const { deezerClientStub } = await import('./room-harness')

  return deezerClientStub()
})

vi.mock('@/env', async (importOriginal) => {
  const { env } = await importOriginal<typeof import('@/env')>()

  return { env: { ...env, TRIAL_GAMES: true } }
})

/**
 * Three seconds a lone card and most of one for two unlike are a minute a
 * board across a suite: what is checked is who holds a card and who wins it,
 * not how long a card stays up.
 */
vi.mock('@melee/core/pairs/pairs-board', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@melee/core/pairs/pairs-board')>()),
  PAIRS_END_HOLD_MS: 20,
  PAIRS_HOLD_MS: 400,
  PAIRS_MISS_MS: 150
}))

/** On trial, so a settings frame reaches it on a deployment whose switch is on. */
const PAIRS_GAME: RoomSettings = {
  ...DEFAULT_ROOM_SETTINGS,
  countdownMs: 20,
  game: DEFAULT_PAIRS_BRAWL_SETTINGS,
  mode: DEFAULT_MODE_SETTINGS.flip,
  roundCount: null
}

let room: RoomHarness

beforeEach(async () => {
  room = await startRoomHarness()
})

afterEach(async () => {
  await room.stop()
})

const openPairs = async (nicknames: readonly string[]) => {
  const { code, host } = await room.openRoom(PAIRS_GAME)
  const seats: Peer<PlayerServerMessage>[] = []

  for (const nickname of nicknames) {
    seats.push(await room.seat({ code, nickname }))
  }

  host.send({ type: 'host.startRound' })
  await waitFor(() => hostView(host)?.phase === 'playing', 'the board')

  const round = hostView(host)?.round

  if (round == null) {
    throw new Error('The round vanished as it opened')
  }

  return { host, round, seats }
}

const cardSeen = (seat: Peer<PlayerServerMessage>, index: number) =>
  pairsBrawlRound(playerView(seat))?.cards[index]

describe('a board of pairs', () => {
  it('[pairs] shows a card to every screen as the first seat to arrive holds it, and no face down', async () => {
    const { host, round, seats } = await openPairs(['Alice', 'Bob'])
    const [alice, bob] = seats

    if (alice === undefined || bob === undefined) {
      throw new Error('Two seats were opened')
    }

    const opened = pairsBrawlRound(playerView(bob))

    expect(opened?.cards).toHaveLength(20)
    expect(opened?.cards.every((card) => card.picture === null)).toBe(true)
    expect(hostView(host)?.currentContent).toEqual({ kind: 'pairsbrawl' })

    alice.send({ card: 0, roundId: round.id, type: 'pairsbrawl.flip' })
    bob.send({ card: 0, roundId: round.id, type: 'pairsbrawl.flip' })
    await waitFor(
      () => cardSeen(bob, 0)?.heldBy != null,
      'the card on the other seat'
    )

    const board = pairsBrawlRound(playerView(bob))

    expect(board?.cards[0]?.heldBy).toBe(playerView(alice)?.youId)
    expect(board?.cards[0]?.picture).not.toBeNull()
    expect(board?.cards[0]?.shownUntil).not.toBeNull()
    expect(board?.cards.slice(1).every((card) => card.picture === null)).toBe(
      true
    )
    expect(errorsIn(bob)).toEqual([])
  })

  it('[pairs] ends on the last pair and pays each seat its pairs over the best', async () => {
    const { host, round, seats } = await openPairs(['Alice', 'Bob'])
    const [alice] = seats

    if (alice === undefined) {
      throw new Error('A seat was opened')
    }

    const cardCount = pairsBrawlRound(playerView(alice))?.cards.length ?? 0
    const seen = new Map<number, number>()
    const flip = async (index: number): Promise<number> => {
      alice.send({ card: index, roundId: round.id, type: 'pairsbrawl.flip' })
      await waitFor(
        () => cardSeen(alice, index)?.picture != null,
        `card ${index} turned`
      )

      return cardSeen(alice, index)?.picture ?? -1
    }
    const isWon = (index: number) => cardSeen(alice, index)?.wonBy != null
    const partnerOf = (index: number, picture: number) =>
      [...seen].find(
        ([other, seenPicture]) =>
          other !== index && seenPicture === picture && !isWon(other)
      )?.[0]
    const cardsUp = () =>
      pairsBrawlRound(playerView(alice))?.cards.some(
        (card) =>
          card.heldBy != null &&
          card.wonBy == null &&
          (card.shownUntil ?? 0) > nowMs()
      ) ?? false

    for (let index = 0; index < cardCount; index++) {
      if (isWon(index)) {
        continue
      }

      await waitFor(() => !cardsUp(), 'the board settled', 2000)

      const picture = await flip(index)

      seen.set(index, picture)

      const partner = partnerOf(index, picture)

      if (partner !== undefined) {
        await flip(partner)
        await waitFor(() => isWon(index), `the pair at ${index}`)
        continue
      }

      const next = index + 1

      if (next < cardCount && !isWon(next)) {
        seen.set(next, await flip(next))
      }
    }

    await waitFor(() => hostView(host)?.phase === 'revealed', 'the reveal')

    const awards = hostView(host)?.round?.awards ?? []
    const aliceId = playerView(alice)?.youId

    expect(pairsBrawlRound(playerView(alice))?.isCleared).toBe(true)
    expect(awards.find((award) => award.playerId === aliceId)).toMatchObject({
      isPerfect: true,
      verdict: { bestHits: cardCount / 2, hits: cardCount / 2, kind: 'count' }
    })
    expect(awards.find((award) => award.playerId !== aliceId)?.points).toBe(0)
  })

  it('[pairs] puts nine seats on the board in two waves and refuses a press from the wave watching', async () => {
    const nicknames = Array.from({ length: 9 }, (_, index) => `Seat ${index}`)
    const { round, seats } = await openPairs(nicknames)
    const [first] = seats

    if (first === undefined) {
      throw new Error('Nine seats were opened')
    }

    const board = pairsBrawlRound(playerView(first))
    const onBoard = new Set(board?.seatIds)
    const watching = seats.find(
      (seat) => !onBoard.has(playerView(seat)?.youId ?? '')
    )

    expect(board?.wave).toEqual({ count: 2, index: 0 })
    expect(onBoard.size).toBe(5)
    expect(board?.cards).toHaveLength(28)

    watching?.send({ card: 3, roundId: round.id, type: 'pairsbrawl.flip' })

    await waitFor(
      () =>
        watching !== undefined &&
        errorsIn(watching).some(({ code }) => code === 'not_your_turn'),
      'the refusal'
    )
  })
})
