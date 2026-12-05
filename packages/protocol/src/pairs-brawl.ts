import { z } from 'zod'

import { playerIdSchema, serverTimeSchema } from './identifiers'

/**
 * How many seats one board holds. A room of more plays in waves of this many
 * at most, a round each in turn: a board of thirty-two cards fought over by
 * twenty-four hands is a board nobody gets a card from.
 */
export const PAIRS_WAVE_SIZE = 8

/** How many pictures the box holds; a board deals some of them, two of each. */
export const PAIRS_PICTURE_COUNT = 16

/** The most cards one board deals: every picture, twice. */
export const PAIRS_MAX_CARDS = PAIRS_PICTURE_COUNT * 2

/** Which picture a card bears, an index into the box every screen draws. */
export const pairsPictureSchema = z
  .number()
  .int()
  .min(0)
  .max(PAIRS_PICTURE_COUNT - 1)

/** A card of the board, counted from the top left. */
export const pairsCardIndexSchema = z
  .number()
  .int()
  .min(0)
  .max(PAIRS_MAX_CARDS - 1)

/**
 * One card as a screen sees it. The picture is the answer: it travels only on
 * a card shown when the snapshot was taken, or won — never on a card face
 * down, so no screen holds a face it was not shown.
 */
export const pairsCardViewSchema = z.object({
  /** The seat showing it, while `shownUntil` has not passed. */
  heldBy: playerIdSchema.nullable(),
  picture: pairsPictureSchema.nullable(),
  /** Server time the shown card turns back; every screen turns it on its own clock. */
  shownUntil: serverTimeSchema.nullable(),
  wonBy: playerIdSchema.nullable()
})

/** Which of the room's waves this board is, from nought, of how many; one wave is everyone. */
export const pairsWaveSchema = z.object({
  count: z.number().int().positive(),
  index: z.number().int().nonnegative()
})

/**
 * The round as every screen reads it, the wall, the console and every seat
 * alike: what is withheld — the pictures face down — is withheld from all.
 */
export const pairsBrawlRoundContentSchema = z.object({
  cards: z.array(pairsCardViewSchema).max(PAIRS_MAX_CARDS),
  /** How long a lone card stays shown, for the bar under it. */
  holdMs: z.number().int().positive(),
  /** Whether every pair is won: the board holds its last pair before the reveal. */
  isCleared: z.boolean(),
  kind: z.literal('pairsbrawl'),
  /** The seats on the board, in the order the roster lists them. */
  seatIds: z.array(playerIdSchema).max(PAIRS_WAVE_SIZE),
  wave: pairsWaveSchema
})

export type PairsPicture = z.infer<typeof pairsPictureSchema>
export type PairsCardView = z.infer<typeof pairsCardViewSchema>
export type PairsWave = z.infer<typeof pairsWaveSchema>
export type PairsBrawlRoundContent = z.infer<
  typeof pairsBrawlRoundContentSchema
>
