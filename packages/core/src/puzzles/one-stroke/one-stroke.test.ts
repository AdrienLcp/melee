import { describe, expect, it } from 'vitest'

import {
  type OneStrokeBoard,
  oneStrokeBoardSchema
} from '@melee/protocol/one-stroke'

import { seededUnits } from '../../helpers/random'
import { PUZZLE_DIFFICULTIES } from '../puzzle-rules'
import { ONE_STROKE_RULES } from '../rules'
import { dotsOf, isOneStrokeSolved, strokeMoved } from './board'
import { dealOneStrokeBoard, ONE_STROKE_LAYOUTS } from './deal'
import { shortestStrokeWay, strokeDistance } from './solver'

/**
 * A three-dot lattice's top row and a triangle hung under it:
 *
 *   0 — 1 — 2
 *       | /
 *       4
 *
 * Dots 0 and 1 sit on an odd count of lines, so the stroke runs between
 * them: 0 1 2 4 1, or 1 2 4 1 0, or the triangle the other way.
 */
const FLAG: OneStrokeBoard = {
  lines: [
    [0, 1],
    [1, 2],
    [1, 4],
    [2, 4]
  ],
  size: 3,
  stroke: []
}

const drawn = (stroke: number[]): OneStrokeBoard => ({ ...FLAG, stroke })

describe('a one-stroke board', () => {
  it('[one-stroke] sets the pen down on a dot of the figure, and nowhere else', () => {
    expect(strokeMoved({ board: FLAG, move: { to: 4 } })?.stroke).toEqual([4])
    expect(strokeMoved({ board: FLAG, move: { to: 8 } })).toBeNull()
    expect(strokeMoved({ board: FLAG, move: { to: null } })).toBeNull()
  })

  it('[one-stroke] draws along a line from the end, never over one twice nor along none', () => {
    expect(strokeMoved({ board: drawn([0]), move: { to: 1 } })?.stroke).toEqual(
      [0, 1]
    )
    expect(strokeMoved({ board: drawn([0]), move: { to: 2 } })).toBeNull()
    expect(strokeMoved({ board: drawn([0, 1]), move: { to: 0 } })).toBeNull()
  })

  it('[one-stroke] rubs the last line out, then lifts the pen', () => {
    expect(
      strokeMoved({ board: drawn([0, 1]), move: { to: null } })?.stroke
    ).toEqual([0])
    expect(
      strokeMoved({ board: drawn([0]), move: { to: null } })?.stroke
    ).toEqual([])
  })

  it('[one-stroke] is solved once every line is drawn', () => {
    expect(isOneStrokeSolved(drawn([0, 1, 2, 4, 1]))).toBe(true)
    expect(isOneStrokeSolved(drawn([0, 1, 2, 4]))).toBe(false)
  })

  it('[one-stroke] draws only the dots some line ends on', () => {
    expect(dotsOf(FLAG)).toEqual([0, 1, 2, 4])
  })
})

describe('the one-stroke solver', () => {
  it('[one-stroke] counts the pen and every line on an empty board', () => {
    expect(strokeDistance(FLAG)).toBe(5)
    expect(strokeDistance(drawn([0, 1]))).toBe(3)
  })

  it('[one-stroke] counts a pen set down on an even dot as one move to take back', () => {
    expect(strokeDistance(drawn([2]))).toBe(6)
  })

  it('[one-stroke] rubs a stroke out back to where it still finishes', () => {
    // 1 then 0 strands the triangle: the line to 0 comes back out.
    expect(strokeDistance(drawn([1, 0]))).toBe(5)
    expect(shortestStrokeWay(drawn([1, 0]))?.[0]).toEqual({ to: null })
  })

  it('[one-stroke] finds a way that solves the board, as long as its distance', () => {
    for (const stroke of [[], [2], [1, 0], [0, 1, 4]]) {
      const board = drawn(stroke)
      const way = shortestStrokeWay(board) ?? []
      const end = way.reduce<OneStrokeBoard | null>(
        (last, move) =>
          last === null ? null : strokeMoved({ board: last, move }),
        board
      )

      expect(end === null ? false : isOneStrokeSolved(end)).toBe(true)
      expect(way).toHaveLength(strokeDistance(board) ?? -1)
    }
  })

  it('[one-stroke] finds no way through a figure of four odd dots', () => {
    const cross: OneStrokeBoard = {
      lines: [
        [1, 4],
        [3, 4],
        [4, 5],
        [4, 7]
      ],
      size: 3,
      stroke: []
    }

    expect(strokeDistance(cross)).toBeNull()
    expect(shortestStrokeWay(cross)).toBeNull()
  })

  it('[one-stroke] measures only boards of the figure dealt', () => {
    const measure = ONE_STROKE_RULES.distanceFrom(FLAG)

    expect(measure(drawn([0, 1]))).toBe(3)
    expect(measure({ ...FLAG, lines: [[0, 1]] })).toBeNull()
  })
})

describe('a one-stroke deal', () => {
  it('[one-stroke] deals at every difficulty a figure of its size, solved by its way', () => {
    const units = seededUnits(81)

    for (const difficulty of PUZZLE_DIFFICULTIES) {
      for (let deal = 0; deal < 20; deal++) {
        const dealt = dealOneStrokeBoard({ difficulty, units })
        const layout = ONE_STROKE_LAYOUTS[difficulty]

        expect(dealt).not.toBeNull()

        if (dealt === null) {
          continue
        }

        const { board, shortest } = dealt
        const way = shortestStrokeWay(board) ?? []
        const end = way.reduce<OneStrokeBoard | null>(
          (last, move) =>
            last === null ? null : strokeMoved({ board: last, move }),
          board
        )

        expect(oneStrokeBoardSchema.safeParse(board).success).toBe(true)
        expect(board.size).toBe(layout.size)
        expect(board.lines).toHaveLength(layout.lines)
        expect(shortest).toBe(layout.lines + 1)
        expect(strokeDistance(board)).toBe(shortest)
        expect(end === null ? false : isOneStrokeSolved(end)).toBe(true)
      }
    }
  })

  it('[one-stroke] never deals two diagonals crossing between dots', () => {
    const units = seededUnits(5)

    for (let deal = 0; deal < 40; deal++) {
      const board = dealOneStrokeBoard({ difficulty: 'hard', units })?.board
      const size = board?.size ?? 0
      const keys = new Set(board?.lines.map((line) => line.join()))
      const crossed = (board?.lines ?? []).filter(([from, to]) => {
        const isDiagonal =
          from % size !== to % size &&
          Math.floor(from / size) !== Math.floor(to / size)
        const twin = [
          Math.floor(from / size) * size + (to % size),
          Math.floor(to / size) * size + (from % size)
        ].toSorted((one, other) => one - other)

        return isDiagonal && keys.has(twin.join())
      })

      expect(crossed).toEqual([])
    }
  })

  it('[one-stroke] deals the lines sorted, so their order is not the way', () => {
    const dealt = dealOneStrokeBoard({
      difficulty: 'hard',
      units: seededUnits(7)
    })
    const lines = dealt?.board.lines ?? []

    expect(lines).toEqual(
      lines.toSorted((one, other) => one[0] - other[0] || one[1] - other[1])
    )
  })
})
