import {
  SLIDING_BLOCKS_DOOR_ROW,
  SLIDING_BLOCKS_MOST_BLOCKS,
  SLIDING_BLOCKS_SIZE,
  type SlidingBlock,
  type SlidingBoard
} from '@melee/protocol/sliding-blocks'

import { randomUnit } from '../../helpers/random'
import { type Reach, reachOf } from './solver'

export type SlidingDifficulty = 'easy' | 'medium' | 'hard'

/**
 * How many moves the shortest way to the door takes at each difficulty, both
 * ends included: a round's three boards, the first cleared in a quarter of a
 * minute and the last a few minutes in. Opening guesses, to be tuned on
 * Adrien's evening.
 */
export const SLIDING_BLOCKS_MOVES: Record<
  SlidingDifficulty,
  { least: number; most: number }
> = {
  easy: { least: 4, most: 6 },
  hard: { least: 14, most: 22 },
  medium: { least: 8, most: 12 }
}

/**
 * How many blocks a draw places besides the marked one. Fewer leave the board
 * open and every puzzle short; more jam it until nothing moves.
 */
const BLOCKS_BESIDES_MARKED = { least: 9, most: 13 } as const

/** A block is three long this often, two long otherwise. */
const LONG_BLOCK_SHARE = 0.3

/** How many places a draw tries for one block before leaving it out. */
const PLACE_ATTEMPTS = 30

/**
 * How many boards a deal walks before giving up. Measured on a hard deal: a
 * few dozen to a few hundred.
 */
export const SLIDING_BLOCKS_DEAL_ATTEMPTS = 3_000

/** How many changes a climb tries from one draw before drawing afresh. */
const CLIMB_STEPS = 150

export type DealtSlidingBoard = {
  board: SlidingBoard
  /** The fewest moves from the board to the door: its difficulty, and the way covered's yardstick. */
  shortest: number
}

const SIZE = SLIDING_BLOCKS_SIZE

const integerBelow = ({
  bound,
  units
}: {
  bound: number
  units: () => number
}): number => Math.floor(units() * bound)

const cellsOf = (block: SlidingBlock): number[] =>
  Array.from({ length: block.length }, (_, step) =>
    block.axis === 'row'
      ? block.row * SIZE + block.column + step
      : (block.row + step) * SIZE + block.column
  )

/** A block of random axis, length and place, or `null` when it found no room in a few tries. */
const placedBlock = ({
  blocks,
  units
}: {
  blocks: readonly SlidingBlock[]
  units: () => number
}): SlidingBlock | null => {
  const taken = new Set(blocks.flatMap(cellsOf))

  for (let attempt = 0; attempt < PLACE_ATTEMPTS; attempt++) {
    const axis = units() < 0.5 ? 'row' : 'column'
    const length = units() < LONG_BLOCK_SHARE ? 3 : 2
    const along = integerBelow({ bound: SIZE - length + 1, units })
    const across = integerBelow({ bound: SIZE, units })
    const block: SlidingBlock =
      axis === 'row'
        ? { axis, column: along, length, row: across }
        : { axis, column: across, length, row: along }

    // A block lying on the door's row could never leave the marked one's way.
    if (
      !(axis === 'row' && across === SLIDING_BLOCKS_DOOR_ROW) &&
      cellsOf(block).every((cell) => !taken.has(cell))
    ) {
      return block
    }
  }

  return null
}

const withBlockAdded = ({
  blocks,
  units
}: {
  blocks: SlidingBlock[]
  units: () => number
}): SlidingBlock[] => {
  const block = placedBlock({ blocks, units })

  return block ? [...blocks, block] : blocks
}

/** A random board: the marked block on the door's row, then blocks dropped where they fit. */
const drawBoard = (units: () => number): SlidingBoard => {
  const wanted =
    BLOCKS_BESIDES_MARKED.least +
    integerBelow({
      bound: BLOCKS_BESIDES_MARKED.most - BLOCKS_BESIDES_MARKED.least + 1,
      units
    })
  let blocks: SlidingBlock[] = [
    {
      axis: 'row',
      column: integerBelow({ bound: SIZE - 2, units }),
      length: 2,
      row: SLIDING_BLOCKS_DOOR_ROW
    }
  ]

  for (let placed = 0; placed < wanted; placed++) {
    blocks = withBlockAdded({ blocks, units })
  }

  return { blocks }
}

/**
 * The board with one change: a block taken away, one added, or one moved to a
 * new place. Never the marked block, and never past the most blocks a board
 * holds.
 */
const changed = ({
  board,
  units
}: {
  board: SlidingBoard
  units: () => number
}): SlidingBoard => {
  const [marked, ...others] = board.blocks
  const draw = units()

  if (!marked) {
    return board
  }

  const removed = others.toSpliced(
    integerBelow({ bound: others.length, units }),
    1
  )

  if (draw < 1 / 3 && others.length > BLOCKS_BESIDES_MARKED.least) {
    return { blocks: [marked, ...removed] }
  }

  if (draw < 2 / 3 && board.blocks.length < SLIDING_BLOCKS_MOST_BLOCKS) {
    return { blocks: withBlockAdded({ blocks: board.blocks, units }) }
  }

  return { blocks: withBlockAdded({ blocks: [marked, ...removed], units }) }
}

/** How far the farthest board of a reach is from the door: what a climb raises. */
const scoreOf = (reach: Reach | null): number => reach?.farthest ?? -1

/**
 * A board whose shortest way to the door falls within the difficulty's range,
 * or `null` after `SLIDING_BLOCKS_DEAL_ATTEMPTS` walks. A random draw is
 * almost always a few moves from solved, so a deal climbs: it changes one
 * block at a time and keeps any change that leaves the farthest board of the
 * reach no nearer, until that board is far enough. The board dealt is one of
 * the reach's, at the difficulty's distance — the farthest in range, so a
 * hard board is as hard as its draw allows.
 */
export const dealSlidingBoard = ({
  difficulty,
  units = randomUnit
}: {
  difficulty: SlidingDifficulty
  units?: () => number
}): DealtSlidingBoard | null => {
  const { least, most } = SLIDING_BLOCKS_MOVES[difficulty]
  let walks = 0
  let board = drawBoard(units)
  let reach = reachOf(board)
  let climbed = 0

  while (walks < SLIDING_BLOCKS_DEAL_ATTEMPTS) {
    if (reach?.farthest != null && reach.farthest >= least) {
      const shortest = Math.min(reach.farthest, most)
      const candidates = reach.boardsAt(shortest)
      const chosen =
        candidates[integerBelow({ bound: candidates.length, units })]

      if (chosen) {
        return { board: chosen, shortest }
      }
    }

    const nextBoard =
      climbed < CLIMB_STEPS ? changed({ board, units }) : drawBoard(units)
    const nextReach = reachOf(nextBoard)

    walks++
    climbed = climbed < CLIMB_STEPS ? climbed + 1 : 0

    if (climbed === 0 || scoreOf(nextReach) >= scoreOf(reach)) {
      board = nextBoard
      reach = nextReach
    }
  }

  return null
}

/**
 * How much of the way a seat covered on the board in hand at the bell, from
 * nothing to one: its distance to the door at the deal against its distance
 * now. A seat that played itself further away covered nothing, never less.
 */
export const wayCovered = ({
  atBell,
  atDeal
}: {
  atBell: number
  atDeal: number
}): number =>
  atDeal <= 0 ? 1 : Math.min(Math.max((atDeal - atBell) / atDeal, 0), 1)
