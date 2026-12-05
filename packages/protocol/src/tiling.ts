import { z } from 'zod'

/** The most cells a side of a tiling board's frame holds. */
export const TILING_MOST_SIDE = 7

/** The fewest and the most cells a piece is cut from. */
export const TILING_LEAST_PIECE_CELLS = 3
export const TILING_MOST_PIECE_CELLS = 5

/** The fewest and the most pieces a board deals. */
export const TILING_LEAST_PIECES = 2
export const TILING_MOST_PIECES = 6

const coordinateSchema = z
  .number()
  .int()
  .min(0)
  .max(TILING_MOST_SIDE - 1)

const cellIndexSchema = z
  .number()
  .int()
  .min(0)
  .max(TILING_MOST_SIDE * TILING_MOST_SIDE - 1)

/** A cell of a piece, counted from the top-left of the piece's own box. */
export const tilingCellSchema = z.object({
  column: coordinateSchema,
  row: coordinateSchema
})

/**
 * Where a piece lies in the frame: turned `turns` quarters clockwise from how
 * it was dealt, the top-left of its box on `row` and `column`.
 */
export const tilingPlacementSchema = z.object({
  column: coordinateSchema,
  row: coordinateSchema,
  turns: z.number().int().min(0).max(3)
})

/** A piece as dealt, and where it lies now: `null` in the tray. */
export const tilingPieceSchema = z.object({
  at: tilingPlacementSchema.nullable(),
  cells: z
    .array(tilingCellSchema)
    .min(TILING_LEAST_PIECE_CELLS)
    .max(TILING_MOST_PIECE_CELLS)
})

/**
 * A board: a frame of `rows` by `columns`, the cells of it the shape fills
 * (read row by row from the top-left), and the pieces that fill it exactly.
 * Solved once every piece lies in the shape, none over another; the pieces
 * hold as many cells as the shape does.
 */
export const tilingBoardSchema = z
  .object({
    columns: z.number().int().min(1).max(TILING_MOST_SIDE),
    pieces: z
      .array(tilingPieceSchema)
      .min(TILING_LEAST_PIECES)
      .max(TILING_MOST_PIECES),
    rows: z.number().int().min(1).max(TILING_MOST_SIDE),
    shape: z
      .array(cellIndexSchema)
      .min(TILING_LEAST_PIECES * TILING_LEAST_PIECE_CELLS)
      .max(TILING_MOST_PIECES * TILING_MOST_PIECE_CELLS)
  })
  .refine(
    (board) =>
      new Set(board.shape).size === board.shape.length &&
      board.shape.every((cell) => cell < board.rows * board.columns)
  )

/**
 * One move: a piece laid in the frame — whatever lies under it goes back to
 * the tray — or, with `at` null, sent back to the tray itself.
 */
export const tilingMoveSchema = z.object({
  at: tilingPlacementSchema.nullable(),
  piece: z
    .number()
    .int()
    .min(0)
    .max(TILING_MOST_PIECES - 1)
})

export type TilingBoard = z.infer<typeof tilingBoardSchema>
export type TilingCell = z.infer<typeof tilingCellSchema>
export type TilingMove = z.infer<typeof tilingMoveSchema>
export type TilingPiece = z.infer<typeof tilingPieceSchema>
export type TilingPlacement = z.infer<typeof tilingPlacementSchema>
