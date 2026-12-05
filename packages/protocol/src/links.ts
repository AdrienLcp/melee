import { z } from 'zod'

/** The fewest and the most cells a side of a links board holds. */
export const LINKS_LEAST_SIZE = 5
export const LINKS_MOST_SIZE = 7

/** The most pairs of dots a board holds, each numbered and inked on screen. */
export const LINKS_MOST_PAIRS = 8

const MOST_CELLS = LINKS_MOST_SIZE * LINKS_MOST_SIZE

const cellSchema = z
  .number()
  .int()
  .min(0)
  .max(MOST_CELLS - 1)

/**
 * A board: a square of `size` cells a side, read row by row from the
 * top-left, the pairs of dots to join, and each pair's path drawn so far —
 * the cells it goes through from one of its two dots, empty while nothing is
 * drawn. Solved once every path joins its two dots and the paths together
 * cover every cell; two paths never share a cell.
 */
export const linksBoardSchema = z
  .object({
    ends: z
      .array(z.tuple([cellSchema, cellSchema]))
      .min(2)
      .max(LINKS_MOST_PAIRS),
    paths: z.array(z.array(cellSchema).max(MOST_CELLS)).max(LINKS_MOST_PAIRS),
    size: z.number().int().min(LINKS_LEAST_SIZE).max(LINKS_MOST_SIZE)
  })
  .refine(
    (board) =>
      board.paths.length === board.ends.length &&
      board.ends.flat().every((cell) => cell < board.size * board.size) &&
      board.paths.flat().every((cell) => cell < board.size * board.size) &&
      new Set(board.ends.flat()).size === board.ends.length * 2
  )

/**
 * One move: a pair's whole path, drawn from one of its dots through
 * neighbouring cells, replacing the one it had. A path drawn across another
 * pair's cuts it where they meet. An empty path rubs the pair's out.
 */
export const linksMoveSchema = z.object({
  pair: z
    .number()
    .int()
    .min(0)
    .max(LINKS_MOST_PAIRS - 1),
  path: z.array(cellSchema).max(MOST_CELLS)
})

export type LinksBoard = z.infer<typeof linksBoardSchema>
export type LinksMove = z.infer<typeof linksMoveSchema>
