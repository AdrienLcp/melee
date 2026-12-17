import { z } from 'zod'

import { playerIdSchema } from './identifiers'
import { localizedTextSchema } from './locale'
import { silhouetteFileSchema } from './question'

/**
 * Where the figure stands inside its file's 100 × 100 grid, measured once in
 * a real browser: `[x, y, width, height]`. Every screen draws the figure
 * cropped to it, so the drawn height is the figure's height and nothing else.
 */
export const scaleBoxSchema = z.tuple([
  z.number().nonnegative(),
  z.number().nonnegative(),
  z.number().positive(),
  z.number().positive()
])

/**
 * A figure as every screen draws it: the drawing, its box and its name. Its
 * real size never travels before the reveal, because two sizes are the
 * answer.
 */
export const scaleFigureSchema = z.object({
  box: scaleBoxSchema,
  file: silhouetteFileSchema,
  names: localizedTextSchema
})

/**
 * The farthest either way a seat may set the figure against the reference.
 * Past sixteen times a figure on a phone is a few pixels tall, and no pair is
 * dealt anywhere near it.
 */
export const MAX_SCALE_ANSWER_RATIO = 16

/**
 * What a seat sends: the figure's drawn height over the reference's, on the
 * scale it set. Never metres, which the screen does not know.
 */
export const sizeRatioSchema = z
  .number()
  .min(1 / MAX_SCALE_ANSWER_RATIO)
  .max(MAX_SCALE_ANSWER_RATIO)

export const MIN_SCALE_ROUND_MS = 10_000
export const MAX_SCALE_ROUND_MS = 60_000

/** Twenty seconds: time to pull the figure up, back, and settle it. */
export const DEFAULT_SCALE_ROUND_MS = 20_000

/** The lengths the console offers. */
export const SCALE_ROUND_MS = [15_000, 20_000, 30_000] as const

export const scaleRoundMsSchema = z
  .number()
  .int()
  .min(MIN_SCALE_ROUND_MS)
  .max(MAX_SCALE_ROUND_MS)

/** The size one seat sent, hidden until the reveal: a size seen on another screen is an answer to copy. */
export const sentSizeSchema = z.object({
  playerId: playerIdSchema,
  ratio: sizeRatioSchema
})

/**
 * A figure's size as a table knows it: a giraffe by its height, a bus by its
 * length. The stage compares drawn heights, so a length is never what the
 * ratio is taken on, only what the reveal prints.
 */
export const statedSizeSchema = z.object({
  measure: z.enum(['height', 'length']),
  metres: z.number().positive()
})

export type ScaleBox = z.infer<typeof scaleBoxSchema>
export type ScaleFigure = z.infer<typeof scaleFigureSchema>
export type SentSize = z.infer<typeof sentSizeSchema>
export type StatedSize = z.infer<typeof statedSizeSchema>

/**
 * The round as every screen reads it. Both figures are public from the first
 * frame, because nothing in a drawing states its size; the true ratio and
 * both real sizes are the answer and stay `null` until the reveal, on every
 * screen alike.
 */
export const scaleRoundContentSchema = z.object({
  kind: z.literal('scale'),
  /** The figure that stands still. */
  reference: scaleFigureSchema,
  /** Both real sizes as a table knows them, and `null` until the reveal. */
  revealedMetres: z
    .object({ reference: statedSizeSchema, target: statedSizeSchema })
    .nullable(),
  /** The target's true height over the reference's, and `null` until the reveal. */
  revealedRatio: z.number().positive().nullable(),
  /** Every seat's size, and `null` until the reveal. */
  revealedSizes: z.array(sentSizeSchema).nullable(),
  /** The figure every seat resizes. */
  target: scaleFigureSchema,
  /** The reader's own size once sent, and `null` before or without a seat. What a reload comes back to. */
  yourRatio: sizeRatioSchema.nullable()
})

export type ScaleRoundContent = z.infer<typeof scaleRoundContentSchema>
