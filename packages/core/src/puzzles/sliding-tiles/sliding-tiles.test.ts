import { describe, expect, it } from 'vite-plus/test'

import {
  type SlidingTilesBoard,
  slidingTilesBoardSchema
} from '@melee/protocol/sliding-tiles'

import { seededUnits } from '../../helpers/random'
import { PUZZLE_DIFFICULTIES } from '../puzzle-rules'
import { SLIDING_TILES_RULES } from '../rules'
import { isSlidingTilesSolved, movableCellsOf, tilesShiftedOn } from './board'
import {
  dealSlidingTilesBoard,
  SLIDING_TILES_RANGES,
  tileFlagsOf
} from './deal'
import {
  areTilesSolvable,
  shortestSlidingTilesWay,
  tilesDistance
} from './solver'
import { TILE_FLAGS } from './tile-flags'

const FLAG = TILE_FLAGS[0] ?? '000000000000.svg'

/**
 * Two slides from solved — the hole walked left twice along the bottom row:
 *
 *   1 2 3
 *   4 5 6
 *   . 7 8
 */
const TWO_OFF: SlidingTilesBoard = {
  flag: FLAG,
  tiles: [0, 1, 2, 3, 4, 5, 8, 6, 7]
}

const played = (board: SlidingTilesBoard, cells: number[]) =>
  cells.reduce<SlidingTilesBoard | null>(
    (last, cell) =>
      last === null ? null : tilesShiftedOn({ board: last, move: { cell } }),
    board
  )

describe('a sliding tiles board', () => {
  it('[sliding-tiles] slides a piece beside the hole into it, and nothing else', () => {
    expect(movableCellsOf(TWO_OFF.tiles)).toEqual([3, 7])
    expect(
      tilesShiftedOn({ board: TWO_OFF, move: { cell: 7 } })?.tiles
    ).toEqual([0, 1, 2, 3, 4, 5, 6, 8, 7])
    expect(tilesShiftedOn({ board: TWO_OFF, move: { cell: 8 } })).toBeNull()
    expect(tilesShiftedOn({ board: TWO_OFF, move: { cell: 4 } })).toBeNull()
  })

  it('[sliding-tiles] is solved once every piece stands on its own cell', () => {
    const solved = played(TWO_OFF, [7, 8])

    expect(isSlidingTilesSolved(TWO_OFF)).toBe(false)
    expect(solved === null ? false : isSlidingTilesSolved(solved)).toBe(true)
  })

  it('[sliding-tiles] finds the shortest way home, and none for two pieces swapped by hand', () => {
    expect(shortestSlidingTilesWay(TWO_OFF)).toEqual([{ cell: 7 }, { cell: 8 }])
    expect(tilesDistance([0, 1, 2, 3, 4, 5, 6, 7, 8])).toBe(0)
    expect(areTilesSolvable([1, 0, 2, 3, 4, 5, 6, 7, 8])).toBe(false)
    expect(tilesDistance([1, 0, 2, 3, 4, 5, 6, 7, 8])).toBeNull()
  })

  it('[sliding-tiles] measures the farthest board, 31 slides, inside a frame', () => {
    const started = performance.now()

    // 8 6 7 / 2 5 4 / 3 . 1, one of the two boards farthest from home.
    expect(tilesDistance([7, 5, 6, 1, 4, 3, 2, 8, 0])).toBe(31)
    expect(performance.now() - started).toBeLessThan(1000)
  })
})

describe('a sliding tiles deal', () => {
  it('[sliding-tiles] deals each difficulty in its range, from flags of its own third', () => {
    const units = seededUnits(7)

    for (const difficulty of PUZZLE_DIFFICULTIES) {
      for (let deal = 0; deal < 15; deal++) {
        const dealt = dealSlidingTilesBoard({ difficulty, units })
        const { least, most } = SLIDING_TILES_RANGES[difficulty]

        expect(dealt).not.toBeNull()
        expect(slidingTilesBoardSchema.safeParse(dealt?.board).success).toBe(
          true
        )
        expect(dealt?.shortest).toBeGreaterThanOrEqual(least)
        expect(dealt?.shortest).toBeLessThanOrEqual(most)
        expect(tileFlagsOf(difficulty)).toContain(dealt?.board.flag)
        expect(shortestSlidingTilesWay(dealt?.board ?? TWO_OFF)?.length).toBe(
          dealt?.shortest
        )
      }
    }
  })

  it('[sliding-tiles] never cuts one flag in two thirds', () => {
    const [easy, medium, hard] = PUZZLE_DIFFICULTIES.map(tileFlagsOf)
    const all = [...(easy ?? []), ...(medium ?? []), ...(hard ?? [])]

    expect(new Set(all).size).toBe(TILE_FLAGS.length)
    expect(
      Math.min(...[easy, medium, hard].map((third) => third?.length ?? 0))
    ).toBeGreaterThanOrEqual(5)
  })

  it('[sliding-tiles] pays the way covered from the deal, and nothing for another flag', () => {
    const distanceOf = SLIDING_TILES_RULES.distanceFrom(TWO_OFF)
    const halfway = played(TWO_OFF, [7])

    expect(distanceOf(TWO_OFF)).toBe(2)
    expect(halfway === null ? null : distanceOf(halfway)).toBe(1)
    expect(distanceOf({ ...TWO_OFF, flag: TILE_FLAGS[1] ?? FLAG })).toBeNull()
  })

  it('[sliding-tiles] deals a hard board within a Worker budget', () => {
    const started = performance.now()

    for (let deal = 0; deal < 20; deal++) {
      dealSlidingTilesBoard({ difficulty: 'hard' })
    }

    expect((performance.now() - started) / 20).toBeLessThan(150)
  })
})
