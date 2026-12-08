import { describe, expect, it } from 'vite-plus/test'

import type { PlayerId } from '@melee/protocol/identifiers'

import {
  dealPairsBoard,
  isPairsBoardCleared,
  PAIRS_HOLD_MS,
  PAIRS_MISS_MS,
  type PairsBoard,
  pairsCountFor,
  pairsWonOf,
  pressPairsCard,
  visiblePictureOf
} from './pairs-board'

const ana: PlayerId = 'ana'
const bea: PlayerId = 'bea'

/** Cards 0 and 2 are a pair, 1 and 3 another. */
const boardOf = (pictures: readonly number[]): PairsBoard => ({
  cards: pictures.map((picture) => ({
    heldBy: null,
    picture,
    shownUntil: 0,
    wonBy: null
  })),
  hands: new Map([
    [ana, { first: null, second: null }],
    [bea, { first: null, second: null }]
  ])
})

describe('pairs board', () => {
  it('[pairs] deals two cards of each picture, as many pairs as asked', () => {
    const board = dealPairsBoard({ pairs: 12, seatIds: [ana, bea] })
    const counts = new Map<number, number>()

    for (const card of board.cards) {
      counts.set(card.picture, (counts.get(card.picture) ?? 0) + 1)
    }

    expect(board.cards).toHaveLength(24)
    expect([...counts.values()].every((count) => count === 2)).toBe(true)
    expect(board.hands.size).toBe(2)
  })

  it('[pairs] grows the board with the seats, from ten pairs to sixteen', () => {
    expect([1, 2, 3, 4, 5, 6, 7, 8].map(pairsCountFor)).toEqual([
      10, 10, 12, 12, 14, 14, 16, 16
    ])
  })

  it('[pairs] banks two alike for the seat that turned them', () => {
    const board = boardOf([0, 1, 0, 1])

    expect(pressPairsCard({ at: 10, board, index: 0, playerId: ana })).toBe(
      'shown'
    )
    expect(pressPairsCard({ at: 20, board, index: 2, playerId: ana })).toBe(
      'pair'
    )
    expect(pairsWonOf(board).get(ana)).toBe(1)
    expect(board.cards[0]?.heldBy).toBeNull()
  })

  it('[pairs] refuses a card another seat holds, then frees it once it turns back', () => {
    const board = boardOf([0, 1, 0, 1])

    pressPairsCard({ at: 0, board, index: 0, playerId: ana })

    expect(pressPairsCard({ at: 40, board, index: 0, playerId: bea })).toBe(
      'held'
    )
    expect(
      pressPairsCard({ at: PAIRS_HOLD_MS, board, index: 0, playerId: bea })
    ).toBe('shown')
    expect(board.hands.get(ana)?.first).toBeNull()
  })

  it('[pairs] gives a card to the first press to arrive, even forty milliseconds apart', () => {
    const board = boardOf([0, 1, 0, 1])

    pressPairsCard({ at: 0, board, index: 0, playerId: ana })
    pressPairsCard({ at: 5, board, index: 1, playerId: bea })

    expect(pressPairsCard({ at: 100, board, index: 2, playerId: ana })).toBe(
      'pair'
    )
    expect(pressPairsCard({ at: 140, board, index: 2, playerId: bea })).toBe(
      'won'
    )
  })

  it('[pairs] shows two unlike for a moment, the seat taking no press meanwhile', () => {
    const board = boardOf([0, 1, 0, 1])

    pressPairsCard({ at: 0, board, index: 0, playerId: ana })

    expect(pressPairsCard({ at: 10, board, index: 1, playerId: ana })).toBe(
      'miss'
    )
    expect(pressPairsCard({ at: 20, board, index: 2, playerId: ana })).toBe(
      'busy'
    )
    expect(
      pressPairsCard({
        at: 10 + PAIRS_MISS_MS,
        board,
        index: 2,
        playerId: ana
      })
    ).toBe('shown')
    expect(board.cards[0]?.heldBy).toBeNull()
    expect(board.cards[1]?.heldBy).toBeNull()
  })

  it('[pairs] never sends the picture of a card face down', () => {
    const board = boardOf([0, 1, 0, 1])

    pressPairsCard({ at: 0, board, index: 1, playerId: ana })

    const [down, shown] = board.cards

    expect(down === undefined ? 'none' : visiblePictureOf(down, 0)).toBeNull()
    expect(shown === undefined ? null : visiblePictureOf(shown, 10)).toBe(1)
    expect(
      shown === undefined ? 'none' : visiblePictureOf(shown, PAIRS_HOLD_MS)
    ).toBeNull()
  })

  it('[pairs] is cleared once every pair is won', () => {
    const board = boardOf([0, 1, 0, 1])

    pressPairsCard({ at: 0, board, index: 0, playerId: ana })
    pressPairsCard({ at: 1, board, index: 2, playerId: ana })

    expect(isPairsBoardCleared(board)).toBe(false)

    pressPairsCard({ at: 2, board, index: 1, playerId: bea })
    pressPairsCard({ at: 3, board, index: 3, playerId: bea })

    expect(isPairsBoardCleared(board)).toBe(true)
  })
})
