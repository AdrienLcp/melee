import { z } from 'zod'

import { flagFileSchema } from './question'

/** How many pieces a side of the board holds: a flag cut in three by three. */
export const SLIDING_TILES_SIZE = 3

/** How many cells the board holds, the hole among them. */
export const SLIDING_TILES_CELLS = SLIDING_TILES_SIZE * SLIDING_TILES_SIZE

/**
 * The piece missing from the board, the flag's bottom-right ninth: its cell
 * is the hole, and the piece drops in once the eight others are home.
 */
export const SLIDING_TILES_HOLE = SLIDING_TILES_CELLS - 1

const cellSchema = z
  .number()
  .int()
  .min(0)
  .max(SLIDING_TILES_CELLS - 1)

/**
 * A board: the flag cut into it, and the piece standing on each cell, read
 * row by row from the top-left — piece `n` being the flag's `n`th ninth in
 * the same order, `SLIDING_TILES_HOLE` the hole. Solved once every piece
 * stands on its own cell.
 */
export const slidingTilesBoardSchema = z.object({
  flag: flagFileSchema,
  tiles: z
    .array(cellSchema)
    .length(SLIDING_TILES_CELLS)
    .refine((tiles) => new Set(tiles).size === SLIDING_TILES_CELLS)
})

/** One move: the cell whose piece slides into the hole beside it. */
export const slidingTilesMoveSchema = z.object({ cell: cellSchema })

export type SlidingTilesBoard = z.infer<typeof slidingTilesBoardSchema>
export type SlidingTilesMove = z.infer<typeof slidingTilesMoveSchema>
