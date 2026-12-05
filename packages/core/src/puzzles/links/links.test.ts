import { describe, expect, it } from 'vitest'

import { type LinksBoard, linksBoardSchema } from '@melee/protocol/links'

import { seededUnits } from '../../helpers/random'
import { PUZZLE_DIFFICULTIES } from '../puzzle-rules'
import { LINKS_RULES } from '../rules'
import { isLinksSolved, linksMoved } from './board'
import { dealLinksBoard, LINKS_LAYOUTS, LINKS_LEAST_PATH } from './deal'
import { linksMovesTo, linksSolutionsOf, shortestLinksWay } from './solver'

/**
 * Five by five, a pair a row, one solution — every row run straight
 * across, since a path dipping into the next row cuts that row's pair off:
 *
 *   1 . . . 1      0  1  2  3  4
 *   2 . . . 2      5  6  7  8  9
 *   3 . . . 3     10 11 12 13 14
 *   4 . . . 4     15 16 17 18 19
 *   5 . . . 5     20 21 22 23 24
 */
const ROWS: LinksBoard = {
  ends: [
    [0, 4],
    [5, 9],
    [10, 14],
    [15, 19],
    [20, 24]
  ],
  paths: [[], [], [], [], []],
  size: 5
}

const SOLVED_PATHS = [
  [0, 1, 2, 3, 4],
  [5, 6, 7, 8, 9],
  [10, 11, 12, 13, 14],
  [15, 16, 17, 18, 19],
  [20, 21, 22, 23, 24]
]

const drawn = (paths: number[][]): LinksBoard => ({ ...ROWS, paths })

const played = (board: LinksBoard, moves: { pair: number; path: number[] }[]) =>
  moves.reduce<LinksBoard | null>(
    (last, move) => (last === null ? null : linksMoved({ board: last, move })),
    board
  )

describe('a links board', () => {
  it('[links] draws a pair from either of its dots, step by step', () => {
    expect(
      linksMoved({ board: ROWS, move: { pair: 0, path: [4, 3, 2] } })?.paths[0]
    ).toEqual([4, 3, 2])
    expect(
      linksMoved({ board: ROWS, move: { pair: 0, path: [1, 2] } })
    ).toBeNull()
    expect(
      linksMoved({ board: ROWS, move: { pair: 0, path: [0, 2] } })
    ).toBeNull()
  })

  it('[links] never goes through another dot, nor back over itself, nor past its own', () => {
    expect(
      linksMoved({ board: ROWS, move: { pair: 0, path: [0, 5] } })
    ).toBeNull()
    expect(
      linksMoved({ board: ROWS, move: { pair: 3, path: [15, 16, 15] } })
    ).toBeNull()
    expect(
      linksMoved({ board: ROWS, move: { pair: 3, path: [15, 20, 21] } })
    ).toBeNull()
  })

  it('[links] cuts a path it crosses short of where they meet', () => {
    const board = drawn([[], [], [], [15, 16, 17, 18], []])
    const crossed = linksMoved({
      board,
      move: { pair: 2, path: [10, 11, 16, 21] }
    })

    expect(crossed?.paths[3]).toEqual([])
    expect(linksMoved({ board, move: { pair: 2, path: [10, 12] } })).toBeNull()
    expect(
      linksMoved({ board, move: { pair: 2, path: [10, 11, 12, 17] } })?.paths[3]
    ).toEqual([15, 16])
  })

  it('[links] rubs a pair out with an empty path', () => {
    expect(
      linksMoved({
        board: drawn([[0, 1], [], [], [], []]),
        move: { pair: 0, path: [] }
      })?.paths[0]
    ).toEqual([])
  })

  it('[links] is solved once every pair is joined and every cell covered', () => {
    expect(isLinksSolved(drawn(SOLVED_PATHS))).toBe(true)
    expect(
      isLinksSolved(drawn([...SOLVED_PATHS.slice(0, 4), [20, 21, 22]]))
    ).toBe(false)
  })
})

describe('the links solver', () => {
  it('[links] finds the one solution of a board', () => {
    expect(linksSolutionsOf({ board: ROWS, most: 2 })).toEqual([SOLVED_PATHS])
  })

  it('[links] counts a move for each pair not drawn as the solution', () => {
    const solutions = linksSolutionsOf({ board: ROWS, most: 2 }) ?? []

    expect(linksMovesTo({ board: ROWS, solutions })).toBe(5)
    expect(
      linksMovesTo({
        board: drawn([[4, 3, 2, 1, 0], [], [], [], []]),
        solutions
      })
    ).toBe(4)
    expect(linksMovesTo({ board: drawn(SOLVED_PATHS), solutions })).toBe(0)
  })

  it('[links] finds a way that solves the board, as long as its distance', () => {
    const solutions = linksSolutionsOf({ board: ROWS, most: 2 }) ?? []

    for (const paths of [
      [[], [], [], [], []],
      [[0, 1, 6], [], [], [15, 16, 21], []],
      [[4, 3, 2, 1, 0], [5, 6], [10, 11, 12, 13, 14], [], [24, 23]]
    ]) {
      const board = drawn(paths)
      const way = shortestLinksWay(board) ?? []
      const end = played(board, way)

      expect(end === null ? false : isLinksSolved(end)).toBe(true)
      expect(way).toHaveLength(linksMovesTo({ board, solutions }) ?? -1)
    }
  })

  it('[links] finds no way through a board that cannot be filled', () => {
    const crossed: LinksBoard = {
      ends: [
        [0, 24],
        [4, 20]
      ],
      paths: [[], []],
      size: 5
    }

    expect(linksSolutionsOf({ board: crossed, most: 2 })).toEqual([])
    expect(shortestLinksWay(crossed)).toBeNull()
  })

  it('[links] measures only boards of the dots dealt', () => {
    const measure = LINKS_RULES.distanceFrom(ROWS)

    expect(measure(drawn([[0, 1, 2, 3, 4], [], [], [], []]))).toBe(4)
    expect(measure({ ...ROWS, ends: ROWS.ends.toReversed() })).toBeNull()
  })
})

describe('a links deal', () => {
  it('[links] deals at every difficulty a board of its size and pairs, solved by its way', () => {
    const units = seededUnits(81)

    for (const difficulty of PUZZLE_DIFFICULTIES) {
      for (let deal = 0; deal < 10; deal++) {
        const dealt = dealLinksBoard({ difficulty, units })
        const layout = LINKS_LAYOUTS[difficulty]

        expect(dealt).not.toBeNull()

        if (dealt === null) {
          continue
        }

        const { board, shortest } = dealt
        const way = shortestLinksWay(board) ?? []
        const end = played(board, way)

        expect(linksBoardSchema.safeParse(board).success).toBe(true)
        expect(board.size).toBe(layout.size)
        expect(board.ends).toHaveLength(layout.pairs)
        expect(shortest).toBe(layout.pairs)
        expect(way).toHaveLength(shortest)
        expect(way.every((move) => move.path.length >= LINKS_LEAST_PATH)).toBe(
          true
        )
        expect(end === null ? false : isLinksSolved(end)).toBe(true)
      }
    }
  })

  it('[links] deals boards of one solution', () => {
    const units = seededUnits(12)

    for (let deal = 0; deal < 10; deal++) {
      const board = dealLinksBoard({ difficulty: 'hard', units })?.board

      expect(
        board === undefined ? -1 : linksSolutionsOf({ board, most: 2 })?.length
      ).toBe(1)
    }
  })

  it('[links] numbers the pairs in reading order, so their order is not the way', () => {
    const ends =
      dealLinksBoard({ difficulty: 'hard', units: seededUnits(7) })?.board
        .ends ?? []

    expect(ends.map(([first]) => first)).toEqual(
      ends.map(([first]) => first).toSorted((one, other) => one - other)
    )
    expect(ends.every(([first, last]) => first < last)).toBe(true)
  })
})
