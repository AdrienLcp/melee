import type { PlayerId } from '@melee/protocol/identifiers'
import { TRAILS_WAVE_SIZE, type TrailsDirection } from '@melee/protocol/trails'

/**
 * How long one step lasts. The mock-ups' 180 ms slowed for the grandparents:
 * a turn already waits a step between its press and the move it lands on.
 */
export const TRAILS_STEP_MS = 200

/** Ninety seconds of board: lines still running then share the top. */
export const TRAILS_MAX_STEPS = 450

/**
 * The board grows with the lines on it, so two are not lost on a field made
 * for eight: forty by twenty-six at eight, the mock-ups' board.
 */
export const trailsBoardSizeFor = (
  lineCount: number
): { columns: number; rows: number } => {
  const columns = 24 + 2 * Math.min(lineCount, TRAILS_WAVE_SIZE)

  return { columns, rows: Math.round(columns * 0.65) }
}

export type TrailsSpot = { direction: TrailsDirection; x: number; y: number }

const directionAlong = ({ tx, ty }: { tx: number; ty: number }) =>
  Math.abs(tx) > Math.abs(ty) ? (tx > 0 ? 1 : 3) : ty > 0 ? 2 : 0

/**
 * The starts, on an ellipse round the board's middle, each heading clockwise
 * along it so nobody opens nose to nose and every line has room ahead.
 */
export const trailsStartSpots = ({
  columns,
  count,
  rows
}: {
  columns: number
  count: number
  rows: number
}): TrailsSpot[] =>
  Array.from({ length: count }, (_, index) => {
    const angle = (index / count) * Math.PI * 2 + 0.3

    return {
      direction: directionAlong({ tx: -Math.sin(angle), ty: Math.cos(angle) }),
      x: Math.round(columns / 2 - 0.5 + Math.cos(angle) * columns * 0.34),
      y: Math.round(rows / 2 - 0.5 + Math.sin(angle) * rows * 0.32)
    }
  })

/**
 * The room's seats split into waves of at most `TRAILS_WAVE_SIZE`, as even as
 * they come, dealt in turn so the order seats sat in spreads across them.
 */
export const trailsWavesOf = (seatIds: readonly PlayerId[]): PlayerId[][] => {
  const count = Math.max(1, Math.ceil(seatIds.length / TRAILS_WAVE_SIZE))
  const waves = Array.from({ length: count }, (): PlayerId[] => [])

  seatIds.forEach((seatId, index) => {
    waves[index % count]?.push(seatId)
  })

  return waves
}
