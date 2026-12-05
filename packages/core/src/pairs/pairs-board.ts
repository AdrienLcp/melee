import type { PlayerId } from '@melee/protocol/identifiers'
import {
  PAIRS_PICTURE_COUNT,
  type PairsPicture
} from '@melee/protocol/pairs-brawl'

import { shuffled } from '../helpers/random'

/** How long a lone card stays shown before it turns back: nobody keeps a card to block the others. */
export const PAIRS_HOLD_MS = 3000

/** How long two cards that are not alike stay shown, for the table to see them, before they turn back. */
export const PAIRS_MISS_MS = 900

/** The longest a board runs with pairs left; what is left then is nobody's. */
export const PAIRS_MAX_MS = 120_000

/** How long the last pair stays on the board before the reveal covers it. */
export const PAIRS_END_HOLD_MS = 1200

/**
 * The board grows with the seats, so two are not an hour on a board made for
 * eight: ten pairs for one or two, two more every two seats, sixteen from
 * seven — four rows on the wall, four columns on a phone, at every size.
 */
export const pairsCountFor = (seats: number): number =>
  Math.min(PAIRS_PICTURE_COUNT, 8 + 2 * Math.max(1, Math.ceil(seats / 2)))

/**
 * One card, timed on the board's own clock — the milliseconds the round has
 * run — so a pause holds a shown card where it was.
 */
export type PairsCard = {
  heldBy: PlayerId | null
  picture: PairsPicture
  /** Board time the card turns back, read only while `heldBy` is set. */
  shownUntil: number
  wonBy: PlayerId | null
}

/** What one seat holds up: a first card, and a second while two unlike are shown. */
export type PairsHand = { first: number | null; second: number | null }

export type PairsBoard = {
  cards: PairsCard[]
  hands: Map<PlayerId, PairsHand>
}

/** `pairs` pictures drawn from the box, two cards of each, shuffled. */
export const dealPairsBoard = ({
  pairs,
  seatIds
}: {
  pairs: number
  seatIds: readonly PlayerId[]
}): PairsBoard => {
  const pictures = shuffled(
    Array.from({ length: PAIRS_PICTURE_COUNT }, (_, picture) => picture)
  ).slice(0, pairs)

  return {
    cards: shuffled([...pictures, ...pictures]).map((picture) => ({
      heldBy: null,
      picture,
      shownUntil: 0,
      wonBy: null
    })),
    hands: new Map(
      seatIds.map((seatId) => [seatId, { first: null, second: null }])
    )
  }
}

const turnBack = (board: PairsBoard, index: number | null): void => {
  const card = index === null ? undefined : board.cards[index]

  if (card !== undefined && card.wonBy === null) {
    card.heldBy = null
  }
}

/** Turns back every card whose time is up, at board time `at`. */
export const settlePairsBoard = (board: PairsBoard, at: number): void => {
  for (const hand of board.hands.values()) {
    const first = hand.first === null ? undefined : board.cards[hand.first]

    if (first === undefined || at < first.shownUntil) {
      continue
    }

    turnBack(board, hand.first)
    turnBack(board, hand.second)
    hand.first = null
    hand.second = null
  }
}

/**
 * What a press did. `shown`, `pair` and `miss` turned a card; `held` and
 * `won` met a card somebody else holds or already won; `busy` came while
 * two unlike were still shown; `same` pressed the seat's own card again.
 */
export type PairsPress =
  | 'busy'
  | 'held'
  | 'miss'
  | 'pair'
  | 'same'
  | 'shown'
  | 'won'

/**
 * A press on `index` by `playerId` at board time `at`, taken on arrival: the
 * first to arrive on a free card shows it, and nobody else can turn it while
 * it is shown. Changes the board in place.
 */
export const pressPairsCard = ({
  at,
  board,
  holdMs = PAIRS_HOLD_MS,
  index,
  missMs = PAIRS_MISS_MS,
  playerId
}: {
  at: number
  board: PairsBoard
  /** How long a lone card stays shown, stamped on the round as it opens. */
  holdMs?: number
  index: number
  /** How long two unlike stay shown, stamped on the round as it opens. */
  missMs?: number
  playerId: PlayerId
}): PairsPress | null => {
  const hand = board.hands.get(playerId)
  const card = board.cards[index]

  if (hand === undefined || card === undefined) {
    return null
  }

  settlePairsBoard(board, at)

  if (hand.second !== null) {
    return 'busy'
  }

  if (hand.first === index) {
    return 'same'
  }

  if (card.wonBy !== null) {
    return 'won'
  }

  if (card.heldBy !== null) {
    return 'held'
  }

  const first = hand.first === null ? undefined : board.cards[hand.first]

  card.heldBy = playerId

  if (first === undefined) {
    card.shownUntil = at + holdMs
    hand.first = index

    return 'shown'
  }

  if (first.picture === card.picture) {
    first.wonBy = playerId
    card.wonBy = playerId
    first.heldBy = null
    card.heldBy = null
    hand.first = null

    return 'pair'
  }

  first.shownUntil = at + missMs
  card.shownUntil = at + missMs
  hand.second = index

  return 'miss'
}

/** Whether every pair of the board is won. */
export const isPairsBoardCleared = (board: PairsBoard): boolean =>
  board.cards.every((card) => card.wonBy !== null)

/** The pairs each seat won. */
export const pairsWonOf = (board: PairsBoard): Map<PlayerId, number> => {
  const won = new Map<PlayerId, number>()

  for (const card of board.cards) {
    if (card.wonBy !== null) {
      won.set(card.wonBy, (won.get(card.wonBy) ?? 0) + 0.5)
    }
  }

  return won
}

/**
 * The picture a screen may be sent at board time `at`: a card won, or shown
 * and not yet turned back. A card face down travels with none — the faces are
 * the answer.
 */
export const visiblePictureOf = (
  card: PairsCard,
  at: number
): PairsPicture | null =>
  card.wonBy !== null || (card.heldBy !== null && at < card.shownUntil)
    ? card.picture
    : null
