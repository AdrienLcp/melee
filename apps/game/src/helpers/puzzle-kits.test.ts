import { describe, expect, it } from 'vitest'

import type { LinksBoard } from '@melee/protocol/links'
import type { OneStrokeBoard } from '@melee/protocol/one-stroke'
import type { PipesBoard } from '@melee/protocol/pipes'
import type { SlidingTilesBoard } from '@melee/protocol/sliding-tiles'
import type { TilingBoard } from '@melee/protocol/tiling'

import {
  boardsAlong,
  LINKS_KIT,
  ONE_STROKE_KIT,
  PIPES_KIT,
  SLIDING_TILES_KIT,
  TILING_KIT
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

  it('[puzzles] sends a one-stroke board back to where it was taken, the lines rubbed out redrawn', () => {
    const start: OneStrokeBoard = {
      lines: [
        [0, 1],
        [1, 2],
        [1, 4],
        [2, 4]
      ],
      size: 3,
      stroke: [0, 1, 2]
    }
    const moves = [{ to: null }, { to: 4 }, { to: 2 }]
    const played = boardsAlong({
      board: start,
      kit: ONE_STROKE_KIT,
      way: moves
    }).at(-1)
    const undoing = ONE_STROKE_KIT.undoing({ moves, start })
    const back =
      played === undefined
        ? undefined
        : boardsAlong({ board: played, kit: ONE_STROKE_KIT, way: undoing }).at(
            -1
          )

    expect(played?.stroke).toEqual([0, 1, 4, 2])
    expect(undoing).toEqual([{ to: null }, { to: null }, { to: 2 }])
    expect(back).toEqual(start)
  })

  it('[puzzles] sends a links board back to where it was taken, a path cut short redrawn', () => {
    const start: LinksBoard = {
      ends: [
        [0, 4],
        [5, 9],
        [10, 14],
        [15, 19],
        [20, 24]
      ],
      paths: [[], [], [], [15, 16, 17], []],
      size: 5
    }
    const moves = [
      { pair: 0, path: [0, 1, 2] },
      { pair: 2, path: [10, 11, 16, 21] }
    ]
    const played = boardsAlong({ board: start, kit: LINKS_KIT, way: moves }).at(
      -1
    )
    const undoing = LINKS_KIT.undoing({ moves, start })
    const back =
      played === undefined
        ? undefined
        : boardsAlong({ board: played, kit: LINKS_KIT, way: undoing }).at(-1)

    expect(played?.paths[3]).toEqual([])
    expect(undoing).toEqual([
      { pair: 0, path: [] },
      { pair: 2, path: [] },
      { pair: 3, path: [15, 16, 17] }
    ])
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
})
