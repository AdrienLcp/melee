import type { PipesBoard, PipesMove } from '@melee/protocol/pipes'
import type { SlidingBoard, SlidingMove } from '@melee/protocol/sliding-blocks'

import { isPipesSolved, turned } from './pipes/board'
import { dealPipesBoard } from './pipes/deal'
import { pipesSolutionsOf, pressesTo, shortestPipesWay } from './pipes/solver'
import type { PuzzleRules } from './puzzle-rules'
import { isSolved, slid } from './sliding-blocks/board'
import { dealSlidingBoard } from './sliding-blocks/deal'
import { reachOf, shortestWay } from './sliding-blocks/solver'

export const SLIDING_BLOCKS_RULES: PuzzleRules<SlidingBoard, SlidingMove> = {
  deal: (difficulty) => dealSlidingBoard({ difficulty }),
  distanceFrom: (dealt) => {
    const reach = reachOf(dealt)

    return (board) => reach?.distanceOf(board) ?? null
  },
  isSolved,
  moved: slid,
  shortestWay
}

export const PIPES_RULES: PuzzleRules<PipesBoard, PipesMove> = {
  deal: (difficulty) => dealPipesBoard({ difficulty }),
  distanceFrom: (dealt) => {
    const [solution] = pipesSolutionsOf({ board: dealt, most: 1 })

    return (board) =>
      solution === undefined ? null : pressesTo({ board, solution })
  },
  isSolved: isPipesSolved,
  moved: turned,
  shortestWay: shortestPipesWay
}
