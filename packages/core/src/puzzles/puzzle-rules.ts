/** A round's three boards, by their place: easy, medium, hard. */
export type PuzzleDifficulty = 'easy' | 'medium' | 'hard'

export const PUZZLE_DIFFICULTIES: readonly PuzzleDifficulty[] = [
  'easy',
  'medium',
  'hard'
]

export type DealtPuzzleBoard<TBoard> = {
  board: TBoard
  /** The fewest moves from the board to solved: its difficulty, and the way covered's yardstick. */
  shortest: number
}

/**
 * What every puzzle of the card answers, the same five questions whatever its
 * board looks like: the server deals, checks and pays a round through these
 * alone, and a new puzzle is a new set of them. Named once pipes was the
 * second puzzle, from what sliding blocks and pipes both had to say.
 */
export type PuzzleRules<TBoard, TMove> = {
  /** A board at a difficulty, or `null` when no deal found one. */
  deal: (difficulty: PuzzleDifficulty) => DealtPuzzleBoard<TBoard> | null
  /**
   * Measures boards against the one dealt: their distance to solved, `null`
   * for a board the deal never reaches. Built once a bell for a board some
   * seat holds, since a puzzle may walk the deal's whole reach to answer.
   */
  distanceFrom: (dealt: TBoard) => (board: TBoard) => number | null
  isSolved: (board: TBoard) => boolean
  /** The board after a seat's move, or `null` when the board does not allow it. */
  moved: (play: { board: TBoard; move: TMove }) => TBoard | null
  /** The fewest moves from the board to solved, the reveal's replay; `null` when there is none. */
  shortestWay: (board: TBoard) => TMove[] | null
}

/**
 * How much of the way a seat covered on the board in hand at the bell, from
 * nothing to one: its distance to solved at the deal against its distance
 * now. A seat that played itself further away covered nothing, never less.
 */
export const wayCovered = ({
  atBell,
  atDeal
}: {
  atBell: number
  atDeal: number
}): number =>
  atDeal <= 0 ? 1 : Math.min(Math.max((atDeal - atBell) / atDeal, 0), 1)
