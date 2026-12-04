import type { PlayerId } from '@melee/protocol/identifiers'
import type {
  TrailsDirection,
  TrailsRoundContent,
  TrailsTurn
} from '@melee/protocol/trails'

import {
  playTrails,
  type TrailsCrash,
  type TrailsLine,
  type TrailsPlay,
  trailsStepOf
} from '@melee/core/trails/trails-play'

/**
 * The board as far as it can go with the turns known here: the server's, and
 * the seat's own presses its snapshot has not carried back yet. Played to
 * where the board stopped, or to its ceiling; `playTrails` stops at the end.
 */
export const projectedTrails = ({
  content,
  ownTurns
}: {
  content: TrailsRoundContent
  ownTurns: readonly TrailsTurn[]
}): TrailsPlay =>
  playTrails({
    ...content,
    toStep: content.stoppedAt ?? content.maxSteps,
    turns: [...content.turns, ...ownTurns]
  })

/** How far into the board the clock stands, in moves, never past where it stopped or ended. */
export const trailsStepAt = ({
  content,
  play,
  serverTime
}: {
  content: TrailsRoundContent
  play: TrailsPlay
  serverTime: number
}): number =>
  Math.min(
    Math.max(0, (serverTime - content.opensAt) / content.stepMs),
    content.stoppedAt ?? play.endStep ?? content.maxSteps
  )

export type TrailsLineFrame = {
  crash: TrailsCrash | null
  direction: TrailsDirection
  isOut: boolean
  playerId: PlayerId
  /** The line's points in cell units, its head last, between two cells while it moves. */
  points: [number, number][]
}

/** Half a cell into where it crashed: the strip meets the wall it hit rather than passing into it. */
const crashPointOf = (
  from: [number, number],
  crash: TrailsCrash,
  share: number
): [number, number] => [
  from[0] + (crash.x - from[0]) * 0.5 * share,
  from[1] + (crash.y - from[1]) * 0.5 * share
]

/** One line at `step`, a fraction of a move included so its head glides between cells. */
export const lineFrameAt = (
  line: TrailsLine,
  step: number
): TrailsLineFrame => {
  const whole = Math.floor(step)
  const share = step - whole
  const points = line.cells.slice(0, Math.min(whole, line.cells.length - 1) + 1)
  const last = points.at(-1) ?? line.cells[0] ?? [0, 0]
  const crash = line.crash
  const isOut = crash !== null && whole >= crash.step
  const next = line.cells[whole + 1]

  if (crash !== null && whole >= crash.step) {
    points.push(crashPointOf(last, crash, 1))
  } else if (crash !== null && whole + 1 === crash.step) {
    points.push(crashPointOf(last, crash, share))
  } else if (next !== undefined && share > 0) {
    points.push([
      last[0] + (next[0] - last[0]) * share,
      last[1] + (next[1] - last[1]) * share
    ])
  }

  return {
    crash: isOut ? crash : null,
    direction: line.headings[whole] ?? line.direction,
    isOut,
    playerId: line.playerId,
    points
  }
}

/** An SVG path through cell centres. */
export const trailsPathOf = (points: readonly [number, number][]): string =>
  points
    .map(
      ([x, y], index) =>
        `${index === 0 ? 'M' : 'L'}${(x + 0.5).toFixed(3)} ${(y + 0.5).toFixed(3)}`
    )
    .join('')

/**
 * The two cells the seat's buttons would send its line to: beside the cell it
 * enters on the next move, to its left and to its right, or `null` past the
 * board's edge.
 */
export const turnCellsOf = ({
  columns,
  line,
  rows,
  step
}: {
  columns: number
  line: TrailsLine
  rows: number
  step: number
}): { left: [number, number] | null; right: [number, number] | null } => {
  const whole = Math.floor(step)
  const heading = line.headings[whole] ?? line.direction
  const from = line.cells[Math.min(whole, line.cells.length - 1)] ?? [0, 0]
  const along = trailsStepOf(heading)
  const entering: [number, number] = [from[0] + along.x, from[1] + along.y]
  const beside = (side: -1 | 1): [number, number] | null => {
    const turned = trailsStepOf((heading + 4 + side) % 4)
    const x = entering[0] + turned.x
    const y = entering[1] + turned.y

    return x >= 0 && y >= 0 && x < columns && y < rows ? [x, y] : null
  }

  return { left: beside(-1), right: beside(1) }
}

/** Seconds a line lasted, said with one decimal: a line out on move nine lasted eight moves. */
export const trailsSecondsOf = ({
  moves,
  stepMs
}: {
  moves: number
  stepMs: number
}): number => Math.round((moves * stepMs) / 100) / 10
