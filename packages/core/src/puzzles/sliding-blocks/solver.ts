import {
  SLIDING_BLOCKS_DOOR_ROW,
  SLIDING_BLOCKS_SIZE,
  type SlidingBoard,
  type SlidingMove
} from '@melee/protocol/sliding-blocks'

import { boardOf, type Frame, frameOf, positionsOf } from './board'

/**
 * The most boards the solver walks from one board before giving up on it. An
 * open board reaches tens of thousands, and a hard one rarely more than a
 * few thousand: past this a deal draws again rather than walk on, which is
 * what holds a hard deal near a tenth of a second (measured 04/12/2026: 130 ms
 * at the median, 1.4 s at worst over 80 deals, against 4 s and 10 s with no
 * cap). Every board a deal hands out was reached under it, so the bell's walk
 * never gives up.
 */
export const SLIDING_BLOCKS_MOST_REACHED = 5_000

const SIZE = SLIDING_BLOCKS_SIZE

/**
 * A board packed into one number, three bits a block: the solver walks tens
 * of thousands of boards, and a number keys a map without building a string.
 * Fourteen blocks take 42 bits, inside a double's exact integers.
 */
const BASE = 8

const packOf = (positions: readonly number[]): number =>
  positions.reduceRight((packed, position) => packed * BASE + position, 0)

/**
 * The walk over one frame: how to read a packed board's blocks, call every
 * neighbour of a board, and tell a solved one.
 */
const walkerOf = (frame: Frame) => {
  const count = frame.axes.length
  const powers = Array.from({ length: count }, (_, index) => BASE ** index)
  const positions = new Int8Array(count)
  const taken = new Uint8Array(SIZE * SIZE)
  const isMarkedAtDoor =
    frame.axes[0] === 'row' && frame.lines[0] === SLIDING_BLOCKS_DOOR_ROW
  const markedSolvedAt = SIZE - (frame.lengths[0] ?? 0)

  const unpack = (packed: number): void => {
    let rest = packed

    for (let index = 0; index < count; index++) {
      positions[index] = rest % BASE
      rest = Math.floor(rest / BASE)
    }
  }

  const cellOf = (block: number, along: number): number =>
    frame.axes[block] === 'row'
      ? (frame.lines[block] ?? 0) * SIZE + along
      : along * SIZE + (frame.lines[block] ?? 0)

  /** Calls `visit` with every board one move away, and the move. */
  const forEachNeighbour = (
    packed: number,
    visit: (next: number, block: number, by: number) => void
  ): void => {
    unpack(packed)
    taken.fill(0)

    for (let block = 0; block < count; block++) {
      const position = positions[block] ?? 0

      for (let step = 0; step < (frame.lengths[block] ?? 0); step++) {
        taken[cellOf(block, position + step)] = 1
      }
    }

    for (let block = 0; block < count; block++) {
      const position = positions[block] ?? 0
      const length = frame.lengths[block] ?? 0
      const power = powers[block] ?? 1

      for (
        let along = position - 1;
        along >= 0 && taken[cellOf(block, along)] === 0;
        along--
      ) {
        visit(packed + (along - position) * power, block, along - position)
      }

      for (
        let along = position + length;
        along < SIZE && taken[cellOf(block, along)] === 0;
        along++
      ) {
        const by = along - position - length + 1

        visit(packed + by * power, block, by)
      }
    }
  }

  const isSolvedPacked = (packed: number): boolean =>
    isMarkedAtDoor && packed % BASE === markedSolvedAt

  const positionsOfPacked = (packed: number): number[] => {
    unpack(packed)

    return Array.from(positions)
  }

  return { forEachNeighbour, isSolvedPacked, positionsOfPacked }
}

const EMPTY = -1
const UNREACHED = -1

/**
 * Slots for three times the most boards a reach holds, so a probe rarely runs
 * past two. A power of two, so a slot is a mask away from a hash.
 */
const TABLE_SLOTS = 2 ** 14
const SLOT_MASK = TABLE_SLOTS - 1
const SLOT_SHIFT = 32 - 14
const TWO_TO_THE_32 = 2 ** 32

/**
 * A hash table over packed boards in two typed arrays, a board's distance
 * beside its key. A `Map` keyed by numbers past 31 bits boxes every one, and
 * that was most of what a reach cost: a deal walks a few hundred reaches.
 */
const tableOf = () => {
  const keys = new Float64Array(TABLE_SLOTS).fill(EMPTY)
  const distances = new Int16Array(TABLE_SLOTS).fill(UNREACHED)

  /** The slot holding `packed`, or the empty one it would take. */
  const slotOf = (packed: number): number => {
    // Fibonacci hashing keeps the product's high bits, which every bit of
    // the key moves; its low bits only ever see the key's low bits.
    let slot =
      Math.imul(
        ((packed % TWO_TO_THE_32) | 0) ^
          Math.imul(Math.floor(packed / TWO_TO_THE_32), 0x85ebca6b),
        0x9e3779b1
      ) >>> SLOT_SHIFT

    while (keys[slot] !== EMPTY && keys[slot] !== packed) {
      slot = (slot + 1) & SLOT_MASK
    }

    return slot
  }

  return { distances, keys, slotOf }
}

/**
 * Every board the deal reaches, each with its distance to solved in moves.
 * Moves undo themselves, so a seat's board, however it played, is always one
 * of these: the bell asks this once a dealt board and reads every seat's
 * distance off it.
 */
export type Reach = {
  /** The board's distance to the door, `null` when it cannot reach the door or is not in the reach. */
  distanceOf: (board: SlidingBoard) => number | null
  /** The distance of the farthest board that still reaches the door, `null` when none does. */
  farthest: number | null
  /** Every board of the reach at `distance` moves from the door. */
  boardsAt: (distance: number) => SlidingBoard[]
}

/**
 * Walks every board `board` reaches, then works back from every solved one:
 * the distance of a board is the fewest moves from it to the door. `null`
 * when the reach passes `SLIDING_BLOCKS_MOST_REACHED`, which only a board too
 * open to be a puzzle does.
 */
export const reachOf = (board: SlidingBoard): Reach | null => {
  const frame = frameOf(board)
  const walker = walkerOf(frame)
  const start = packOf(positionsOf(board))
  const table = tableOf()
  const queue = new Float64Array(SLIDING_BLOCKS_MOST_REACHED + 1)
  let tail = 0
  let isTooOpen = false

  table.keys[table.slotOf(start)] = start
  queue[tail++] = start

  for (let head = 0; head < tail && !isTooOpen; head++) {
    walker.forEachNeighbour(queue[head] ?? start, (next) => {
      const slot = table.slotOf(next)

      if (table.keys[slot] === EMPTY && !isTooOpen) {
        isTooOpen = tail >= SLIDING_BLOCKS_MOST_REACHED
        table.keys[slot] = next
        queue[tail++] = next
      }
    })
  }

  if (isTooOpen) {
    return null
  }

  // The same queue, reused from its start: every board is in the table now,
  // and this pass only writes distances.
  const reached = queue.slice(0, tail)
  let frontierTail = 0

  for (const packed of reached) {
    if (walker.isSolvedPacked(packed)) {
      table.distances[table.slotOf(packed)] = 0
      queue[frontierTail++] = packed
    }
  }

  for (let head = 0; head < frontierTail; head++) {
    const packed = queue[head] ?? start
    const distance = (table.distances[table.slotOf(packed)] ?? 0) + 1

    walker.forEachNeighbour(packed, (next) => {
      const slot = table.slotOf(next)

      if (table.distances[slot] === UNREACHED) {
        table.distances[slot] = distance
        queue[frontierTail++] = next
      }
    })
  }

  const distanceOfPacked = (packed: number): number | null => {
    const slot = table.slotOf(packed)
    const distance = table.distances[slot] ?? UNREACHED

    return table.keys[slot] === packed && distance !== UNREACHED
      ? distance
      : null
  }

  return {
    boardsAt: (distance) =>
      [...reached]
        .filter((packed) => distanceOfPacked(packed) === distance)
        .map((packed) =>
          boardOf({ frame, positions: walker.positionsOfPacked(packed) })
        ),
    distanceOf: (asked) => distanceOfPacked(packOf(positionsOf(asked))),
    farthest:
      frontierTail === 0
        ? null
        : distanceOfPacked(queue[frontierTail - 1] ?? start)
  }
}

/**
 * The fewest moves from `board` to the door, in order, or `null` when the door
 * cannot be reached. What the reveal replays.
 */
export const shortestWay = (board: SlidingBoard): SlidingMove[] | null => {
  const walker = walkerOf(frameOf(board))
  const start = packOf(positionsOf(board))
  const cameFrom = new Map<number, { from: number; move: SlidingMove } | null>([
    [start, null]
  ])
  const queue: number[] = [start]

  for (let head = 0; head < queue.length; head++) {
    const packed = queue[head] ?? start

    if (walker.isSolvedPacked(packed)) {
      const way: SlidingMove[] = []

      for (
        let step = cameFrom.get(packed);
        step;
        step = cameFrom.get(step.from)
      ) {
        way.push(step.move)
      }

      return way.toReversed()
    }

    if (cameFrom.size > SLIDING_BLOCKS_MOST_REACHED) {
      return null
    }

    walker.forEachNeighbour(packed, (next, block, by) => {
      if (!cameFrom.has(next)) {
        cameFrom.set(next, { from: packed, move: { block, by } })
        queue.push(next)
      }
    })
  }

  return null
}
