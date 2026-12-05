import type { LinksBoard, LinksMove } from '@melee/protocol/links'
import type { OneStrokeBoard, OneStrokeMove } from '@melee/protocol/one-stroke'
import type { PipesBoard, PipesMove } from '@melee/protocol/pipes'
import type { SlidingBoard, SlidingMove } from '@melee/protocol/sliding-blocks'
import type {
  SlidingTilesBoard,
  SlidingTilesMove
} from '@melee/protocol/sliding-tiles'
import type { TilingBoard, TilingMove } from '@melee/protocol/tiling'

import { isLinksSolved, linksMoved } from './links/board'
import { dealLinksBoard } from './links/deal'
import {
  LINKS_MOST_SOLUTIONS,
  linksMovesTo,
  linksSolutionsOf,
  shortestLinksWay
} from './links/solver'
import { isOneStrokeSolved, strokeMoved } from './one-stroke/board'
import { dealOneStrokeBoard } from './one-stroke/deal'
import { shortestStrokeWay, strokeDistance } from './one-stroke/solver'
import { isPipesSolved, turned } from './pipes/board'
import { dealPipesBoard } from './pipes/deal'
import { pipesSolutionsOf, pressesTo, shortestPipesWay } from './pipes/solver'
import type { PuzzleRules } from './puzzle-rules'
import { isSolved, slid } from './sliding-blocks/board'
import { dealSlidingBoard } from './sliding-blocks/deal'
import { reachOf, shortestWay } from './sliding-blocks/solver'
import { isSlidingTilesSolved, tilesShiftedOn } from './sliding-tiles/board'
import { dealSlidingTilesBoard } from './sliding-tiles/deal'
import { shortestSlidingTilesWay, tilesDistance } from './sliding-tiles/solver'
import { isTilingSolved, tilingMoved } from './tiling/board'
import { dealTilingBoard } from './tiling/deal'
import {
  shortestTilingWay,
  TILING_MOST_SOLUTIONS,
  tilingMovesTo,
  tilingSolutionsOf
} from './tiling/solver'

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

export const TILING_RULES: PuzzleRules<TilingBoard, TilingMove> = {
  deal: (difficulty) => dealTilingBoard({ difficulty }),
  distanceFrom: (dealt) => {
    const solutions = tilingSolutionsOf({
      board: dealt,
      most: TILING_MOST_SOLUTIONS
    })

    return (board) => tilingMovesTo({ board, solutions })
  },
  isSolved: isTilingSolved,
  moved: tilingMoved,
  shortestWay: shortestTilingWay
}

export const ONE_STROKE_RULES: PuzzleRules<OneStrokeBoard, OneStrokeMove> = {
  deal: (difficulty) => dealOneStrokeBoard({ difficulty }),
  distanceFrom: (dealt) => {
    const figure = dealt.lines.join(' ')

    return (board) =>
      board.lines.join(' ') === figure ? strokeDistance(board) : null
  },
  isSolved: isOneStrokeSolved,
  moved: strokeMoved,
  shortestWay: shortestStrokeWay
}

export const SLIDING_TILES_RULES: PuzzleRules<
  SlidingTilesBoard,
  SlidingTilesMove
> = {
  deal: (difficulty) => dealSlidingTilesBoard({ difficulty }),
  distanceFrom: (dealt) => (board) =>
    board.flag === dealt.flag ? tilesDistance(board.tiles) : null,
  isSolved: isSlidingTilesSolved,
  moved: tilesShiftedOn,
  shortestWay: shortestSlidingTilesWay
}

export const LINKS_RULES: PuzzleRules<LinksBoard, LinksMove> = {
  deal: (difficulty) => dealLinksBoard({ difficulty }),
  distanceFrom: (dealt) => {
    const solutions =
      linksSolutionsOf({ board: dealt, most: LINKS_MOST_SOLUTIONS }) ?? []
    const dots = dealt.ends.join(' ')

    return (board) =>
      board.ends.join(' ') === dots ? linksMovesTo({ board, solutions }) : null
  },
  isSolved: isLinksSolved,
  moved: linksMoved,
  shortestWay: shortestLinksWay
}
