import { describe, expect, it } from 'vitest'

import type { PipesBoard } from '@melee/protocol/pipes'

import { boardsAlong, PIPES_KIT } from './puzzle-kits'

const DEALT: PipesBoard = {
  size: 3,
  source: 4,
  tiles: [2, 14, 8, 6, 15, 8, 1, 3, 8]
}

describe('puzzle kits', () => {
  it('[puzzles] sends a pipes board back to the deal with presses that only turn clockwise', () => {
    const moves = [0, 0, 5, 6, 6, 6, 6].map((tile) => ({ tile }))
    const undoing = PIPES_KIT.undoing(moves)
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
})
