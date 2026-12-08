import { describe, expect, it } from 'vite-plus/test'

import type { SlidingBoard } from '@melee/protocol/sliding-blocks'

import { isSameBoard, slideRangeOf, undoneMove } from './sliding-play'

const board: SlidingBoard = {
  blocks: [
    { axis: 'row', column: 1, length: 2, row: 2 },
    { axis: 'column', column: 4, length: 3, row: 1 },
    { axis: 'column', column: 0, length: 2, row: 0 }
  ]
}

describe('sliding play', () => {
  it('[puzzles] holds a drag between the edge and the next block', () => {
    expect(slideRangeOf({ block: 0, board })).toEqual({ least: -1, most: 1 })
    expect(slideRangeOf({ block: 1, board })).toEqual({ least: -1, most: 2 })
    expect(slideRangeOf({ block: 2, board })).toEqual({ least: 0, most: 4 })
  })

  it('[puzzles] tells a moved board from the one it left', () => {
    const moved: SlidingBoard = {
      blocks: [
        { axis: 'row', column: 2, length: 2, row: 2 },
        { axis: 'column', column: 4, length: 3, row: 1 },
        { axis: 'column', column: 0, length: 2, row: 0 }
      ]
    }

    expect(isSameBoard({ one: board, other: board })).toBe(true)
    expect(isSameBoard({ one: board, other: moved })).toBe(false)
  })

  it('[puzzles] undoes a move by sliding the block back as far', () => {
    expect(undoneMove({ block: 3, by: -2 })).toEqual({ block: 3, by: 2 })
  })
})
