import { z } from 'zod'

import { playerIdSchema, serverTimeSchema } from './identifiers'

/**
 * A take: the seat, the server time it landed and what the pot paid it there,
 * in `POINT`s. The pay is carried rather than worked out on every screen,
 * because it is what the server paid and a screen's curve is only its own.
 */
export const rushTakeSchema = z.object({
  atServerTime: serverTimeSchema,
  playerId: playerIdSchema,
  points: z.number().int().nonnegative()
})

/**
 * The round as every screen reads it, the wall, the console and every seat
 * alike. `climbsFrom` and `climbMs` are the curve: like the reflex race's
 * `flipsAt`, every screen draws the pot on its own clock estimate, so the
 * room's Wi-Fi never shows as a stutter. The burst is the round's answer and
 * stays `null` on every screen until the reveal, a seatless console's
 * included, because the console is a screen the room reads.
 */
export const rushRoundContentSchema = z.object({
  /** Where the pot burst, in `POINT`s, and `null` until the reveal. */
  burst: z.number().int().positive().nullable(),
  /** How long the pot takes to climb to the whole round. */
  climbMs: z.number().int().positive(),
  /** Server time the pot starts climbing, and `null` until the round's clock has a start. */
  climbsFrom: serverTimeSchema.nullable(),
  kind: z.literal('rush'),
  /**
   * The seat left in once every other had taken, who gets nothing, and `null`
   * while the round runs or when the pot burst first. Set at the reveal.
   */
  lastInId: playerIdSchema.nullable(),
  /** Every take, in arrival order: who has taken is the tension of the round, not a leak. */
  takes: z.array(rushTakeSchema)
})

export type RushTake = z.infer<typeof rushTakeSchema>
export type RushRoundContent = z.infer<typeof rushRoundContentSchema>
