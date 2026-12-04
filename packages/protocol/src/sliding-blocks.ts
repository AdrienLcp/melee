import { z } from 'zod'

/** How many cells a side of the board holds. */
export const SLIDING_BLOCKS_SIZE = 6

/** The row the door is cut into, on the board's right edge, counted from the top. */
export const SLIDING_BLOCKS_DOOR_ROW = 2

/** The most blocks a board holds, the marked one included. */
export const SLIDING_BLOCKS_MOST_BLOCKS = 14

const cellSchema = z
  .number()
  .int()
  .min(0)
  .max(SLIDING_BLOCKS_SIZE - 1)

/**
 * A block: the cell of its top-left end, its length and the axis it lies on,
 * which is the only axis it moves along. `row` lies left to right.
 */
export const slidingBlockSchema = z.object({
  axis: z.enum(['row', 'column']),
  column: cellSchema,
  length: z.union([z.literal(2), z.literal(3)]),
  row: cellSchema
})

/**
 * A board: its blocks, the first being the marked one, which lies on the
 * door's row and leaves through it. A block keeps its index for the whole
 * board, so a move names a block by it.
 */
export const slidingBoardSchema = z.object({
  blocks: z.array(slidingBlockSchema).min(1).max(SLIDING_BLOCKS_MOST_BLOCKS)
})

/**
 * One move: a block slid along its axis by `by` cells, towards the bottom or
 * the right when positive. A slide of any length is one move, the count every
 * difficulty and every way covered is measured in.
 */
export const slidingMoveSchema = z.object({
  block: z
    .number()
    .int()
    .min(0)
    .max(SLIDING_BLOCKS_MOST_BLOCKS - 1),
  by: z
    .number()
    .int()
    .min(1 - SLIDING_BLOCKS_SIZE)
    .max(SLIDING_BLOCKS_SIZE - 1)
    .refine((by) => by !== 0)
})

export type SlidingBlock = z.infer<typeof slidingBlockSchema>
export type SlidingBoard = z.infer<typeof slidingBoardSchema>
export type SlidingMove = z.infer<typeof slidingMoveSchema>
