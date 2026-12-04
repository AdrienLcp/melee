import { z } from 'zod'

import { playerIdSchema, serverTimeSchema } from './identifiers'

/**
 * How many lines one board holds. A room of more plays in waves of this
 * many at most, a round each in turn: a field made for twenty-four is either
 * too big for a phone to show or too crowded to steer in.
 */
export const TRAILS_WAVE_SIZE = 8

/** Up, right, down, left: a turn adds its side to it, modulo four. */
export const trailsDirectionSchema = z.number().int().min(0).max(3)

/** Left or right, relative to where the line heads: two buttons, read the same way on every screen. */
export const trailsSideSchema = z.union([z.literal(-1), z.literal(1)])

/** A cell of the board, counted from the top left. */
const cellIndexSchema = z.number().int().nonnegative()

/** Where a line stands before the first move, and where it heads. */
export const trailsStartSchema = z.object({
  direction: trailsDirectionSchema,
  playerId: playerIdSchema,
  x: cellIndexSchema,
  y: cellIndexSchema
})

/** The index of a move, from one: move `k` happens `k` steps after the board opens. */
export const trailsStepSchema = z.number().int().positive()

/**
 * A turn the server filed: the line turns to its side on that move. The
 * server picks the move from its own clock as the press lands — the press
 * carries none — and every screen plays the board from these alone.
 */
export const trailsTurnSchema = z.object({
  playerId: playerIdSchema,
  side: trailsSideSchema,
  step: trailsStepSchema
})

/** Which of the room's waves this board is, from nought, of how many; one wave is everyone. */
export const trailsWaveSchema = z.object({
  count: z.number().int().positive(),
  index: z.number().int().nonnegative()
})

/**
 * The round as every screen reads it, the wall, the console and every seat
 * alike: there is no answer to withhold. The board is deterministic — the
 * starts and the turns decide every move, every crash and the end — so the
 * snapshot is the whole of it and no frame is sent a step. `opensAt` is read
 * off the round's own clock, so a pause moves it on and each screen moves its
 * lines on its own clock estimate.
 */
export const trailsRoundContentSchema = z.object({
  columns: z.number().int().positive(),
  kind: z.literal('trails'),
  /** The move the board stops on with lines still running, who then share the top. */
  maxSteps: trailsStepSchema,
  /** Server time of move nought; move `k` is `opensAt + k × stepMs`. */
  opensAt: serverTimeSchema,
  rows: z.number().int().positive(),
  starts: z.array(trailsStartSchema).max(TRAILS_WAVE_SIZE),
  stepMs: z.number().int().positive(),
  /**
   * The move the board stopped on once the round closed — its end, or where
   * the host cut it short — and `null` while it runs.
   */
  stoppedAt: z.number().int().nonnegative().nullable(),
  /** Every turn filed so far, in the order they were filed. */
  turns: z.array(trailsTurnSchema),
  wave: trailsWaveSchema
})

export type TrailsDirection = z.infer<typeof trailsDirectionSchema>
export type TrailsSide = z.infer<typeof trailsSideSchema>
export type TrailsStart = z.infer<typeof trailsStartSchema>
export type TrailsTurn = z.infer<typeof trailsTurnSchema>
export type TrailsWave = z.infer<typeof trailsWaveSchema>
export type TrailsRoundContent = z.infer<typeof trailsRoundContentSchema>
