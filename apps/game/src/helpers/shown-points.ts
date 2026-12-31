import { POINT } from '@melee/protocol/scoring'

/**
 * A board figure as a screen prints it — never a figure that decides anything.
 * An award counts in thousandths of a point so the clock ranks three answers
 * inside one second apart; a screen prints what a table reads out, a round
 * being worth 100 at most. Two seats tied on a round are still ranked by the
 * millisecond underneath; a total holds whole points alone (`countedPoints`).
 */
export const shownPoints = (points: number): number =>
  Math.round(points / POINT) + 0
