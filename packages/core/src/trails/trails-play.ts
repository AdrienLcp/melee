import type { PlayerId } from '@melee/protocol/identifiers'
import type {
  TrailsDirection,
  TrailsStart,
  TrailsTurn
} from '@melee/protocol/trails'

/** One cell along a direction: up, right, down, left. */
export const trailsStepOf = (
  direction: TrailsDirection
): { x: number; y: number } => ({
  x: direction === 1 ? 1 : direction === 3 ? -1 : 0,
  y: direction === 0 ? -1 : direction === 2 ? 1 : 0
})

/**
 * What stopped a line: the board's edge, a line already drawn — its own
 * included — or another head entering the same cell on the same move, or
 * swapping cells with it.
 */
export type TrailsCrashCause = 'edge' | 'head' | 'trail'

export type TrailsCrash = {
  cause: TrailsCrashCause
  /** The other head of a head-on crash; `null` for the edge or a line. */
  otherId: PlayerId | null
  /** The move it went out on. */
  step: number
  /** The cell it tried to enter, which may be off the board. */
  x: number
  y: number
}

export type TrailsLine = {
  /** Every cell the line holds, start first. */
  cells: [number, number][]
  crash: TrailsCrash | null
  /** The way it heads after its last move, or on the move it went out. */
  direction: TrailsDirection
  /** The way it headed on each move, from move one: `headings[k - 1]` is move `k`'s. */
  headings: TrailsDirection[]
  playerId: PlayerId
}

export type TrailsPlay = {
  /** The move the round ended on, or `null` when it was still going at `toStep`. */
  endStep: number | null
  lines: TrailsLine[]
  /** The move the play reached: `toStep`, or the end when that came first. */
  step: number
}

/**
 * Plays a board from its starts and filed turns, move by move, up to `toStep`
 * or the end, whichever comes first. The same function on the server, which
 * decides the round, and on every screen, which draws it: the board is
 * nothing but this.
 *
 * Every move, each line still running takes the turn filed on it, then all
 * enter their next cell at once; a line entering the edge, any cell already
 * held, or the cell another head enters is out and stays drawn. The round
 * ends when one line is left on a board of two or more, or none on a board of
 * one.
 */
export const playTrails = ({
  columns,
  rows,
  starts,
  toStep,
  turns
}: {
  columns: number
  rows: number
  starts: readonly TrailsStart[]
  toStep: number
  turns: readonly TrailsTurn[]
}): TrailsPlay => {
  const held = new Int16Array(columns * rows).fill(-1)
  const indexOf = (x: number, y: number) => y * columns + x
  const isInside = (x: number, y: number) =>
    x >= 0 && y >= 0 && x < columns && y < rows
  const turnAt = new Map(
    turns.map((turn) => [`${turn.playerId}:${turn.step}`, turn.side])
  )
  const lines: TrailsLine[] = starts.map((start) => ({
    cells: [[start.x, start.y]],
    crash: null,
    direction: start.direction,
    headings: [],
    playerId: start.playerId
  }))
  const heads = starts.map((start) => ({ x: start.x, y: start.y }))
  const lastLeft = starts.length > 1 ? 1 : 0

  starts.forEach((start, index) => {
    if (isInside(start.x, start.y)) {
      held[indexOf(start.x, start.y)] = index
    }
  })

  for (let step = 1; step <= toStep; step++) {
    const running = lines.flatMap((line, index) =>
      line.crash === null ? [index] : []
    )
    const targets = new Map<number, { x: number; y: number }>()

    for (const index of running) {
      const line = lines[index]
      const head = heads[index]

      if (line === undefined || head === undefined) {
        continue
      }

      const side = turnAt.get(`${line.playerId}:${step}`) ?? 0
      const direction = (line.direction + 4 + side) % 4

      line.direction = direction
      line.headings.push(direction)
      const along = trailsStepOf(direction)

      targets.set(index, { x: head.x + along.x, y: head.y + along.y })
    }

    const crashes = new Map<number, TrailsCrash>()

    for (const index of running) {
      const target = targets.get(index)
      const head = heads[index]

      if (target === undefined || head === undefined) {
        continue
      }

      if (!isInside(target.x, target.y)) {
        crashes.set(index, { cause: 'edge', otherId: null, step, ...target })
        continue
      }

      const twin = running.find((other) => {
        const otherTarget = targets.get(other)

        return (
          other !== index &&
          otherTarget?.x === target.x &&
          otherTarget.y === target.y
        )
      })
      const owner = held[indexOf(target.x, target.y)] ?? -1
      const ownerTarget = targets.get(owner)
      const ownerHead = heads[owner]
      const isSwap =
        twin === undefined &&
        owner !== -1 &&
        owner !== index &&
        ownerTarget !== undefined &&
        ownerHead?.x === target.x &&
        ownerHead.y === target.y &&
        ownerTarget.x === head.x &&
        ownerTarget.y === head.y

      if (twin !== undefined || isSwap) {
        const otherIndex = twin ?? owner

        crashes.set(index, {
          cause: 'head',
          otherId: lines[otherIndex]?.playerId ?? null,
          step,
          ...target
        })
      } else if (owner !== -1) {
        crashes.set(index, { cause: 'trail', otherId: null, step, ...target })
      }
    }

    for (const index of running) {
      const line = lines[index]
      const target = targets.get(index)

      if (line === undefined || target === undefined) {
        continue
      }

      const crash = crashes.get(index)

      if (crash !== undefined) {
        line.crash = crash
        continue
      }

      heads[index] = target
      held[indexOf(target.x, target.y)] = index
      line.cells.push([target.x, target.y])
    }

    const left = lines.filter((line) => line.crash === null).length

    if (left <= lastLeft) {
      return { endStep: step, lines, step }
    }
  }

  return { endStep: null, lines, step: toStep }
}

/**
 * The move the round ends on with the turns filed so far: one line left, or
 * `maxSteps`. With no further turn every line runs straight into something,
 * so this is known the moment a turn is filed — the round's deadline.
 */
export const trailsEndStep = ({
  maxSteps,
  ...board
}: {
  columns: number
  maxSteps: number
  rows: number
  starts: readonly TrailsStart[]
  turns: readonly TrailsTurn[]
}): number => playTrails({ ...board, toStep: maxSteps }).endStep ?? maxSteps

/**
 * How many moves each line lasted on a board that ended on `endStep`: a line
 * out on move nine lasted eight, a line still running lasted them all.
 */
export const trailsLastedOf = ({
  endStep,
  lines
}: {
  endStep: number
  lines: readonly TrailsLine[]
}): Map<PlayerId, number> =>
  new Map(
    lines.map((line) => [
      line.playerId,
      line.crash === null || line.crash.step > endStep
        ? endStep
        : line.crash.step - 1
    ])
  )

/** How many presses may wait unplayed: a double tap is a U-turn, a third is dropped. */
export const TRAILS_QUEUED_TURNS = 2

/**
 * The move a press lands on, or `null` when it is dropped. `nextStep` is the
 * move the server's clock has not played yet; the press turns the line on the
 * move after it, so the turn reaches every screen a step before the board
 * turns. A press behind another still waiting lands on the move after that
 * one.
 */
export const trailsStepForPress = ({
  nextStep,
  waitingSteps
}: {
  nextStep: number
  /** The moves this seat's turns are already filed on. */
  waitingSteps: readonly number[]
}): number | null => {
  const step = Math.max(nextStep + 1, ...waitingSteps.map((s) => s + 1))

  return step > nextStep + TRAILS_QUEUED_TURNS ? null : step
}

/** The next move the board has not played, from how long the board has run. */
export const trailsNextStepAt = ({
  elapsedMs,
  stepMs
}: {
  elapsedMs: number
  stepMs: number
}): number => Math.floor(Math.max(0, elapsedMs) / stepMs) + 1
