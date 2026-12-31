import { Result } from '@adrienlcp/result'

import type { ProtocolErrorCode } from '@melee/protocol/error-code'
import type { PlayerId, RoundId } from '@melee/protocol/identifiers'
import {
  PAIRS_WAVE_SIZE,
  type PairsBrawlRoundContent
} from '@melee/protocol/pairs-brawl'

import { bestHitsOf } from '@melee/core/lights/hits-pay'
import {
  dealPairsBoard,
  isPairsBoardCleared,
  PAIRS_END_HOLD_MS,
  PAIRS_HOLD_MS,
  PAIRS_MAX_MS,
  PAIRS_MISS_MS,
  type PairsPress,
  pairsCountFor,
  pairsWonOf,
  pressPairsCard,
  visiblePictureOf
} from '@melee/core/pairs/pairs-board'
import { boardWavesOf } from '@melee/core/room/board-waves'
import { countedPoints } from '@melee/core/scoring/counted-points'
import { isPerfectPay } from '@melee/core/scoring/perfect-pay'
import { pointsFor } from '@melee/core/scoring/verdict'

import { playingSeatIds } from '@/domain/room/console-seat'
import type { Room, Round } from '@/domain/room/room'
import { touch } from '@/domain/room/room-service'

type PairsBrawlContent = Extract<Round['content'], { kind: 'pairsbrawl' }>

/**
 * Server time of move nought, read off the round's own clock so a pause or the
 * console away stops the board and it resumes where it was. Before the clock
 * starts it is the countdown's end.
 */
const boardOpensAtOf = ({
  now,
  round
}: {
  now: number
  round: Round
}): number =>
  round.runningSince !== null
    ? round.runningSince - round.elapsedMs
    : round.elapsedMs === 0 && round.startsAt !== null
      ? round.startsAt
      : now - round.elapsedMs

/**
 * How long a press waits for others before every screen is sent the board:
 * short beside a card's three seconds, long enough that eight hands landing
 * together are one snapshot rather than eight.
 */
export const PAIRS_PUBLISH_TICK_MS = 40

export type PairsFlipRejection = Extract<
  ProtocolErrorCode,
  'not_your_turn' | 'stale_round' | 'wrong_phase'
>

const pairsOf = (round: Round | null): PairsBrawlContent | null =>
  round?.content.kind === 'pairsbrawl' ? round.content : null

/** A board with no card yet: dealt once the round knows its duel and its wave. */
export const pairsBrawlContent = (room: Room): PairsBrawlContent => ({
  board: { cards: [], hands: new Map() },
  clearedAtMs: null,
  holdMs: PAIRS_HOLD_MS,
  kind: 'pairsbrawl',
  missMs: PAIRS_MISS_MS,
  publishDueAt: null,
  seatIds: [],
  wave: {
    count: 1,
    index: room.openedEntries.filter((entry) => entry.kind === 'pairsbrawl')
      .length
  }
})

/**
 * Deals the round's board once `openRound` has drawn its duel: the duel's two
 * seats, or the wave whose turn it is — every seat when the room fits on one
 * board — and as many pairs as those seats call for.
 */
export const seatPairsBrawl = (room: Room): void => {
  const round = room.round
  const content = pairsOf(round)

  if (round === null || content === null) {
    return
  }

  const waves = boardWavesOf({
    seatIds: [...playingSeatIds(room)],
    size: PAIRS_WAVE_SIZE
  })
  const waveIndex = content.wave.index % waves.length
  const seatIds =
    round.duel === null
      ? (waves[waveIndex] ?? [])
      : round.duel.seatIds.filter((seatId) => room.players.has(seatId))

  content.seatIds = seatIds
  content.wave =
    round.duel === null
      ? { count: waves.length, index: waveIndex }
      : { count: 1, index: 0 }
  content.board = dealPairsBoard({
    pairs: pairsCountFor(seatIds.length),
    seatIds
  })
}

/** The seats on the board: the round waits for these and pays these alone. */
export const pairsBrawlSeatIds = (round: Round): Set<PlayerId> | null => {
  const content = pairsOf(round)

  return content === null ? null : new Set(content.seatIds)
}

/** Two minutes at most, or the last pair held a moment on the board. */
export const pairsBrawlOpenPhaseMs = (content: PairsBrawlContent): number =>
  content.clearedAtMs === null
    ? PAIRS_MAX_MS
    : Math.min(PAIRS_MAX_MS, content.clearedAtMs + PAIRS_END_HOLD_MS)

/**
 * A press on a card, taken on arrival at board time `at`. A press that turns
 * nothing — a card somebody holds or won, two unlike still shown, the round
 * closed — is an outcome rather than a refusal: an honest thumb sends those,
 * and the next snapshot tells the seat who was there first. Only a press that
 * could never have been the seat's is refused.
 *
 * A turned card arms the next publish, and `isTurned` says the caller must
 * commit the room.
 */
export const registerPairsFlip = ({
  at,
  card,
  now,
  playerId,
  room,
  roundId
}: {
  /** How long the board has run on the round's own clock. */
  at: number
  card: number
  now: number
  playerId: PlayerId
  room: Room
  roundId: RoundId
}): Result<
  { armsPublish: boolean; isTurned: boolean; press: PairsPress | null },
  PairsFlipRejection
> => {
  const round = room.round
  const content = pairsOf(round)

  if (round === null || content === null) {
    return Result.failure('wrong_phase')
  }

  if (round.id !== roundId) {
    return Result.failure('stale_round')
  }

  if (!content.seatIds.includes(playerId)) {
    return Result.failure('not_your_turn')
  }

  if (room.phase !== 'playing' || content.clearedAtMs !== null) {
    return Result.success({ armsPublish: false, isTurned: false, press: null })
  }

  const press = pressPairsCard({
    at,
    board: content.board,
    holdMs: content.holdMs,
    index: card,
    missMs: content.missMs,
    playerId
  })

  if (press !== 'shown' && press !== 'pair' && press !== 'miss') {
    return Result.success({ armsPublish: false, isTurned: false, press })
  }

  if (press === 'pair' && isPairsBoardCleared(content.board)) {
    content.clearedAtMs = at
  }

  touch(room, now)

  const armsPublish = content.publishDueAt === null

  if (armsPublish) {
    content.publishDueAt = now + PAIRS_PUBLISH_TICK_MS
  }

  return Result.success({ armsPublish, isTurned: true, press })
}

/** When the presses since the last tick are due on every screen, or `null` with nothing new. */
export const pairsBrawlPublishDueAt = (room: Room): number | null =>
  pairsOf(room.round)?.publishDueAt ?? null

export const settlePairsBrawlPublish = (room: Room): void => {
  const content = pairsOf(room.round)

  if (content !== null) {
    content.publishDueAt = null
  }
}

/**
 * Pays every seat on the board its pairs over the round's best, a seat that
 * left the room excepted. The clock pays nothing: the race for each card is
 * already decided on arrival.
 */
export const payPairsBrawl = (room: Room): void => {
  const round = room.round
  const content = pairsOf(round)

  if (round === null || content === null) {
    return
  }

  const won = pairsWonOf(content.board)
  const seatIds = content.seatIds.filter((playerId) =>
    room.players.has(playerId)
  )
  const bestHits = bestHitsOf(seatIds.map((seatId) => won.get(seatId) ?? 0))

  content.publishDueAt = null
  round.awards = seatIds.map((playerId) => {
    const verdict = {
      bestHits,
      hits: won.get(playerId) ?? 0,
      kind: 'count' as const
    }
    const points = pointsFor(verdict)
    const participant = room.players.get(playerId)

    if (participant !== undefined) {
      participant.score += countedPoints(points)
    }

    return {
      isPerfect: isPerfectPay(points),
      isUnsent: false,
      playerId,
      points,
      scoredAfterMs: null,
      speedBonus: 0,
      verdict
    }
  })
}

/**
 * The same on every view, the wall, the console and every seat: a card face
 * down carries no picture, and a shown card the server time it turns back.
 * Once the round is revealed every face is turned up, the board being the
 * result.
 */
export const pairsBrawlContentView = ({
  at,
  content,
  now,
  round
}: {
  /** How long the board has run on the round's own clock. */
  at: number
  content: PairsBrawlContent
  now: number
  round: Round
}): PairsBrawlRoundContent => {
  const opensAt = boardOpensAtOf({ now, round })

  return {
    cards: content.board.cards.map((card) => {
      const isShown = card.heldBy !== null && at < card.shownUntil

      return {
        heldBy: isShown ? card.heldBy : null,
        picture: round.revealed ? card.picture : visiblePictureOf(card, at),
        shownUntil: isShown ? opensAt + card.shownUntil : null,
        wonBy: card.wonBy
      }
    }),
    holdMs: content.holdMs,
    isCleared: content.clearedAtMs !== null,
    kind: 'pairsbrawl',
    seatIds: [...content.seatIds],
    wave: { ...content.wave }
  }
}
