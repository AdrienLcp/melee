import { z } from 'zod'

/** The fewest and the most cells a side of a pipes board holds. */
export const PIPES_LEAST_SIZE = 3
export const PIPES_MOST_SIZE = 7

/**
 * The sides a tile opens on, one bit each, clockwise from the top: a tile is
 * the sum of its openings, `5` a straight standing up, `3` a corner joining
 * the top to the right. Nought is no tile: every tile joins something.
 */
export const PIPES_NORTH = 1
export const PIPES_EAST = 2
export const PIPES_SOUTH = 4
export const PIPES_WEST = 8

const tileSchema = z.number().int().min(1).max(15)

/**
 * A board: a square of tiles read row by row from the top-left, each as it is
 * turned now, and the tile the water comes from. Solved once every opening
 * meets its neighbour's and every tile is joined to the source; a turn keeps a
 * tile's shape, so a board is its solution turned.
 */
export const pipesBoardSchema = z
  .object({
    size: z.number().int().min(PIPES_LEAST_SIZE).max(PIPES_MOST_SIZE),
    source: z
      .number()
      .int()
      .min(0)
      .max(PIPES_MOST_SIZE * PIPES_MOST_SIZE - 1),
    tiles: z
      .array(tileSchema)
      .min(PIPES_LEAST_SIZE * PIPES_LEAST_SIZE)
      .max(PIPES_MOST_SIZE * PIPES_MOST_SIZE)
  })
  .refine(
    (board) =>
      board.tiles.length === board.size * board.size &&
      board.source < board.tiles.length
  )

/** One press: a tile turned a quarter clockwise. */
export const pipesMoveSchema = z.object({
  tile: z
    .number()
    .int()
    .min(0)
    .max(PIPES_MOST_SIZE * PIPES_MOST_SIZE - 1)
})

export type PipesBoard = z.infer<typeof pipesBoardSchema>
export type PipesMove = z.infer<typeof pipesMoveSchema>
