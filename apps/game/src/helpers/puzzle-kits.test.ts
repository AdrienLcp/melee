import { describe, expect, it } from 'vite-plus/test'

import type { PipesBoard } from '@melee/protocol/pipes'
import type { SlidingBoard } from '@melee/protocol/sliding-blocks'
import type { SlidingTilesBoard } from '@melee/protocol/sliding-tiles'
import type { TilingBoard } from '@melee/protocol/tiling'

import {
  boardsAlong,
  PIPES_KIT,
  SLIDING_KIT,
  SLIDING_TILES_KIT,
  TILING_KIT,
  takesServedBack
} from './puzzle-kits'

const DEALT: PipesBoard = {
  size: 3,
  source: 4,
  tiles: [2, 14, 8, 6, 15, 8, 1, 3, 8]
}

describe('puzzle kits', () => {
  it('[puzzles] sends a pipes board back to the deal with presses that only turn clockwise', () => {
    const moves = [0, 0, 5, 6, 6, 6, 6].map((tile) => ({ tile }))
    const undoing = PIPES_KIT.undoing({ moves, start: DEALT })
    const played = boardsAlong({ board: DEALT, kit: PIPES_KIT, way: moves }).at(
      -1
    )
    const back =
      played === undefined
        ? undefined
        : boardsAlong({ board: played, kit: PIPES_KIT, way: undoing }).at(-1)

    expect(undoing).toHaveLength(5)
    expect(back).toEqual(DEALT)
  })

  it('[puzzles] sends a tiling board back to where it was taken, the pieces bumped included', () => {
    const start: TilingBoard = {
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
    const moves = [{ at: { column: 0, row: 0, turns: 1 }, piece: 1 }]
    const played = boardsAlong({
      board: start,
      kit: TILING_KIT,
      way: moves
    }).at(-1)
    const undoing =
      played === undefined ? [] : TILING_KIT.undoing({ moves, start })
    const back =
      played === undefined
        ? undefined
        : boardsAlong({ board: played, kit: TILING_KIT, way: undoing }).at(-1)

    expect(played?.pieces[0]?.at).toBeNull()
    expect(back).toEqual(start)
  })

  it('[puzzles] slides a taquin back to the deal, the last slide undone first', () => {
    const start: SlidingTilesBoard = {
      flag: '000000000000.svg',
      tiles: [0, 1, 2, 3, 4, 5, 6, 7, 8]
    }
    const moves = [{ cell: 7 }, { cell: 4 }, { cell: 3 }]
    const played = boardsAlong({
      board: start,
      kit: SLIDING_TILES_KIT,
      way: moves
    }).at(-1)
    const undoing = SLIDING_TILES_KIT.undoing({ moves, start })
    const back =
      played === undefined
        ? undefined
        : boardsAlong({
            board: played,
            kit: SLIDING_TILES_KIT,
            way: undoing
          }).at(-1)

    expect(played?.tiles).toEqual([0, 1, 2, 8, 3, 5, 6, 4, 7])
    expect(undoing).toEqual([{ cell: 4 }, { cell: 7 }, { cell: 8 }])
    expect(back).toEqual(start)
  })

  it('[puzzles] keeps the board in hand ahead of the server, and drops it on a refusal or a solve the server never counted', () => {
    const served: SlidingBoard = {
      blocks: [{ axis: 'row', column: 2, length: 2, row: 2 }]
    }
    const slid: SlidingBoard = {
      blocks: [{ axis: 'row', column: 3, length: 2, row: 2 }]
    }
    const solved: SlidingBoard = {
      blocks: [{ axis: 'row', column: 4, length: 2, row: 2 }]
    }
    const kit = SLIDING_KIT
    const refused = { seen: 1, served: 1 }

    expect(
      takesServedBack({ boards: [served, slid], kit, refused, served })
    ).toBe(false)
    expect(takesServedBack({ boards: [slid], kit, refused, served })).toBe(true)
    expect(
      takesServedBack({ boards: [served, slid, solved], kit, refused, served })
    ).toBe(true)
    expect(
      takesServedBack({
        boards: [served, slid],
        kit,
        refused: { seen: 1, served: 2 },
        served
      })
    ).toBe(true)
  })
})
