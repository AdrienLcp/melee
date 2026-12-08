import { describe, expect, it } from 'vite-plus/test'

import type { TilingBoard } from '@melee/protocol/tiling'

import {
  firstPlacementOf,
  isInsideShape,
  tilingLayoutOf
} from './tiling-layout'

const BOARD: TilingBoard = {
  columns: 3,
  pieces: [
    {
      at: { column: 0, row: 0, turns: 0 },
      cells: [
        { column: 0, row: 0 },
        { column: 1, row: 0 },
        { column: 2, row: 0 }
      ]
    },
    {
      at: null,
      cells: [
        { column: 0, row: 0 },
        { column: 0, row: 1 },
        { column: 1, row: 1 }
      ]
    }
  ],
  rows: 3,
  shape: [0, 1, 2, 3, 6, 7]
}

describe('the tiling layout', () => {
  it('[tiling] centres a narrow frame over a tray of three slots a row', () => {
    const layout = tilingLayoutOf(BOARD)

    expect(layout.width).toBe(6)
    expect(layout.frameColumn).toBe(1.5)
    expect(layout.trayRows).toBe(1)
    expect(layout.slots).toEqual([
      { column: 1, row: 3.5 },
      { column: 3, row: 3.5 }
    ])
    expect(layout.trayScale).toBe(0.6)
  })

  it('[tiling] lays a piece from the tray where it fits and nothing lies, before over another', () => {
    expect(firstPlacementOf({ board: BOARD, piece: 1, turns: 0 })).toEqual({
      column: 0,
      row: 1,
      turns: 0
    })
    expect(firstPlacementOf({ board: BOARD, piece: 1, turns: 1 })).toEqual({
      column: 0,
      row: 0,
      turns: 1
    })
    expect(
      isInsideShape({
        at: { column: 1, row: 1, turns: 0 },
        board: BOARD,
        cells: BOARD.pieces[1]?.cells ?? []
      })
    ).toBe(false)
  })
})
