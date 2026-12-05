import { z } from 'zod'

/** The fewest and the most dots a side of a one-stroke lattice holds. */
export const ONE_STROKE_LEAST_SIZE = 3
export const ONE_STROKE_MOST_SIZE = 5

const MOST_DOTS = ONE_STROKE_MOST_SIZE * ONE_STROKE_MOST_SIZE

/**
 * The most lines a figure draws: every side and both diagonals of every
 * square of the largest lattice.
 */
export const ONE_STROKE_MOST_LINES =
  2 * ONE_STROKE_MOST_SIZE * (ONE_STROKE_MOST_SIZE - 1) +
  2 * (ONE_STROKE_MOST_SIZE - 1) * (ONE_STROKE_MOST_SIZE - 1)

const dotSchema = z
  .number()
  .int()
  .min(0)
  .max(MOST_DOTS - 1)

/** A line between two dots of the lattice, the lower one first. */
const lineSchema = z
  .tuple([dotSchema, dotSchema])
  .refine(([from, to]) => from < to)

/**
 * A board: the figure, lines between neighbouring dots of a lattice of `size`
 * dots a side, read row by row from the top-left, and the stroke drawn so far,
 * the dots it went through in order. The lines are sorted, so their order says
 * nothing of the way through them. Solved once the stroke has gone over every
 * line; a stroke never goes over a line twice.
 */
export const oneStrokeBoardSchema = z
  .object({
    lines: z.array(lineSchema).min(1).max(ONE_STROKE_MOST_LINES),
    size: z.number().int().min(ONE_STROKE_LEAST_SIZE).max(ONE_STROKE_MOST_SIZE),
    stroke: z.array(dotSchema).max(ONE_STROKE_MOST_LINES + 1)
  })
  .refine(
    (board) =>
      board.lines.every(([, to]) => to < board.size * board.size) &&
      board.stroke.every((dot) => dot < board.size * board.size)
  )

/**
 * One move: the pen taken to a dot — set down there when the stroke is empty,
 * drawn along a line from the stroke's end otherwise — or, with `null`, the
 * stroke's last line rubbed out, the pen lifted once nothing is left.
 */
export const oneStrokeMoveSchema = z.object({
  to: dotSchema.nullable()
})

export type OneStrokeBoard = z.infer<typeof oneStrokeBoardSchema>
export type OneStrokeMove = z.infer<typeof oneStrokeMoveSchema>
