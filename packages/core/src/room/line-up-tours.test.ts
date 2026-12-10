import { describe, expect, it } from 'vite-plus/test'

import {
  cardsOfOrder,
  composedOrder,
  passesOf,
  rowsWithinTours
} from './line-up-tours'

describe('passesOf', () => {
  it('[line-up-tours] plays every card, then every card on two passes or more', () => {
    expect(passesOf([2, 1, 3])).toEqual([0, 1, 2, 0, 2, 2])
  })
})

describe('rowsWithinTours', () => {
  it('[line-up-tours] drops the rows of an entry past its passes, counted from the first', () => {
    expect(rowsWithinTours({ rows: [0, 1, 0, 1, 0], tours: [2] })).toEqual([
      0, 1, 0
    ])
  })
})

describe('composedOrder', () => {
  it('[line-up-tours] plays the cards in their laid order, each pass after the last', () => {
    expect(composedOrder({ cards: [2, 0, 1], tours: [2, 1, 3] })).toEqual([
      2, 0, 1, 2, 0, 2
    ])
  })
})

describe('cardsOfOrder', () => {
  it('[line-up-tours] lays the entries as their first rows come, then the ones with none', () => {
    expect(cardsOfOrder({ entries: 4, order: [2, 0, 2, null, 0, 7] })).toEqual([
      2, 0, 1, 3
    ])
  })
})
