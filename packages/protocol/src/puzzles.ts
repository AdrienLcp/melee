import { z } from 'zod'

import { playerIdSchema } from './identifiers'
import { linksBoardSchema, linksMoveSchema } from './links'
import { oneStrokeBoardSchema, oneStrokeMoveSchema } from './one-stroke'
import { pipesBoardSchema, pipesMoveSchema } from './pipes'
import { slidingBoardSchema, slidingMoveSchema } from './sliding-blocks'
import {
  slidingTilesBoardSchema,
  slidingTilesMoveSchema
} from './sliding-tiles'
import { tilingBoardSchema, tilingMoveSchema } from './tiling'

/**
 * What the puzzles game deals, one puzzle a round. Each brings its board and
 * its move in a module of its own; what they share is the round below, one
 * arm a puzzle, and `PuzzleRules` in core.
 */
export const puzzleKinds = [
  'slidingBlocks',
  'pipes',
  'tiling',
  'oneStroke',
  'links',
  'slidingTiles'
] as const

export const puzzleKindSchema = z.enum(puzzleKinds)

export type PuzzleKind = z.infer<typeof puzzleKindSchema>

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
 * The round as a seat, the wall and the console read it, for one puzzle's
 * board and move. Which board each seat is on is public; a board is the
 * reader's own alone, the boards of a duel excepted, which the room watches.
 */
const puzzleRoundOf = <
  TPuzzle extends PuzzleKind,
  TBoard extends z.ZodType,
  TMove extends z.ZodType
>({
  board,
  move,
  puzzle
}: {
  board: TBoard
  move: TMove
  puzzle: TPuzzle
}) =>
  z.object({
    /** The two duelling seats' boards in hand, on every screen; `null` when everyone plays. */
    duelBoards: z
      .array(z.object({ board: board.nullable(), playerId: playerIdSchema }))
      .nullable(),
    kind: z.literal('puzzles'),
    puzzle: z.literal(puzzle),
    /**
     * The reveal's replay: the round's last board as it was dealt, and its
     * shortest way to solved. `null` until the reveal — a board's way is its
     * solution.
     */
    replay: z.object({ board, way: z.array(move) }).nullable(),
    /** Every seat the round opened on, a seat with nothing cleared included. */
    seats: z.array(puzzleSeatSchema),
    /**
     * The reader's own race: the board in hand as it stands, after every move
     * the server took. `board` is `null` once all three are cleared, and while
     * the next one is still being dealt — the round opens on the easy board and
     * deals the two others behind its frame. `null` without a seat in the round.
     */
    you: z
      .object({ board: board.nullable(), cleared: puzzleClearedSchema })
      .nullable()
  })

export const puzzlesRoundContentSchema = z.discriminatedUnion('puzzle', [
  puzzleRoundOf({
    board: slidingBoardSchema,
    move: slidingMoveSchema,
    puzzle: 'slidingBlocks'
  }),
  puzzleRoundOf({
    board: pipesBoardSchema,
    move: pipesMoveSchema,
    puzzle: 'pipes'
  }),
  puzzleRoundOf({
    board: tilingBoardSchema,
    move: tilingMoveSchema,
    puzzle: 'tiling'
  }),
  puzzleRoundOf({
    board: oneStrokeBoardSchema,
    move: oneStrokeMoveSchema,
    puzzle: 'oneStroke'
  }),
  puzzleRoundOf({
    board: linksBoardSchema,
    move: linksMoveSchema,
    puzzle: 'links'
  }),
  puzzleRoundOf({
    board: slidingTilesBoardSchema,
    move: slidingTilesMoveSchema,
    puzzle: 'slidingTiles'
  })
])

export type PuzzleSeat = z.infer<typeof puzzleSeatSchema>
export type PuzzlesRoundContent = z.infer<typeof puzzlesRoundContentSchema>
export type PuzzleReplay = NonNullable<PuzzlesRoundContent['replay']>
