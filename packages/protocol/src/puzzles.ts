import { z } from 'zod'

import { playerIdSchema } from './identifiers'
import { slidingBoardSchema, slidingMoveSchema } from './sliding-blocks'

/**
 * What the puzzles game deals, one puzzle a round. Sliding blocks alone for now:
 * each puzzle after it brings its board and its move in a module of its own,
 * and the second one is what names the shape they share.
 */
export const puzzleKinds = ['slidingBlocks'] as const

export const puzzleKindSchema = z.enum(puzzleKinds)

/** The puzzles a room ticked, each once; with several, the rounds take them in turn. */
export const puzzleSetSchema = z
  .array(puzzleKindSchema)
  .min(1)
  .refine((puzzles) => new Set(puzzles).size === puzzles.length)

/** How many boards a round deals, easy to hard, the same for every seat. */
export const PUZZLE_BOARD_COUNT = 3

/**
 * The share of the round each board pays, easy to hard: a seat clearing the
 * easy one alone banks a fifth, and the hard one is half of the round.
 * Opening guesses, to be tuned on Adrien's evening.
 */
export const PUZZLE_BOARD_SHARES = [0.2, 0.3, 0.5] as const

/**
 * How long the boards stay open. One board takes a seat fifteen seconds and
 * another three minutes; three of them keep the fast busy and let everyone
 * clear one.
 */
export const MIN_PUZZLES_ROUND_MS = 60_000
export const MAX_PUZZLES_ROUND_MS = 300_000
export const DEFAULT_PUZZLES_ROUND_MS = 180_000

/** Five rounds: each is three minutes of boards, so five make a quarter of an hour. */
export const DEFAULT_PUZZLES_ROUND_COUNT = 5

export const puzzlesRoundMsSchema = z
  .number()
  .int()
  .min(MIN_PUZZLES_ROUND_MS)
  .max(MAX_PUZZLES_ROUND_MS)

/** A board of the round by its place, from the easy one at nought. */
export const puzzleBoardIndexSchema = z
  .number()
  .int()
  .min(0)
  .max(PUZZLE_BOARD_COUNT - 1)

/** How many boards a seat has cleared, which is also the board it is on until it has cleared them all. */
export const puzzleClearedSchema = z
  .number()
  .int()
  .min(0)
  .max(PUZZLE_BOARD_COUNT)

/** Which board a seat is on, the one thing of its race every screen reads. */
export const puzzleSeatSchema = z.object({
  cleared: puzzleClearedSchema,
  playerId: playerIdSchema
})

/**
 * The reader's own race: the board in hand as it stands, after every slide
 * the server took. `null` once all three are cleared, and while the next one
 * is still being dealt — the round opens on the easy board and deals the two
 * others behind its frame.
 */
export const yourPuzzleSchema = z.object({
  board: slidingBoardSchema.nullable(),
  cleared: puzzleClearedSchema
})

/** A duelling seat's board in hand, which a duel puts on every screen. */
export const duelPuzzleBoardSchema = z.object({
  board: slidingBoardSchema.nullable(),
  playerId: playerIdSchema
})

/**
 * The reveal's replay: the round's last board as it was dealt, and its
 * shortest way to the door. Never on a screen before the reveal — a board's
 * way is its solution.
 */
export const puzzleReplaySchema = z.object({
  board: slidingBoardSchema,
  way: z.array(slidingMoveSchema)
})

/**
 * The round as a seat, the wall and the console read it. Which board each seat
 * is on is public; a board is the reader's own alone, the boards of a duel
 * excepted, which the room watches.
 */
export const puzzlesRoundContentSchema = z.object({
  /** The two duelling seats' boards, on every screen; `null` when everyone plays. */
  duelBoards: z.array(duelPuzzleBoardSchema).nullable(),
  kind: z.literal('puzzles'),
  puzzle: puzzleKindSchema,
  /** `null` until the reveal. */
  replay: puzzleReplaySchema.nullable(),
  /** Every seat the round opened on, a seat with nothing cleared included. */
  seats: z.array(puzzleSeatSchema),
  /** `null` without a seat in the round. */
  you: yourPuzzleSchema.nullable()
})

export type PuzzleKind = z.infer<typeof puzzleKindSchema>
export type PuzzleSeat = z.infer<typeof puzzleSeatSchema>
export type YourPuzzle = z.infer<typeof yourPuzzleSchema>
export type PuzzleReplay = z.infer<typeof puzzleReplaySchema>
export type PuzzlesRoundContent = z.infer<typeof puzzlesRoundContentSchema>
