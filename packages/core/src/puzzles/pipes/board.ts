import {
  PIPES_EAST,
  PIPES_NORTH,
  PIPES_SOUTH,
  PIPES_WEST,
  type PipesBoard,
  type PipesMove
} from '@melee/protocol/pipes'

/** The four sides clockwise from the top, each with the side facing it and how to step there. */
const SIDES = [
  { facing: PIPES_SOUTH, side: PIPES_NORTH, step: { column: 0, row: -1 } },
  { facing: PIPES_WEST, side: PIPES_EAST, step: { column: 1, row: 0 } },
  { facing: PIPES_NORTH, side: PIPES_SOUTH, step: { column: 0, row: 1 } },
  { facing: PIPES_EAST, side: PIPES_WEST, step: { column: -1, row: 0 } }
] as const

/** A tile turned a quarter clockwise: the top opening goes right, the left one to the top. */
export const turnedTile = (tile: number): number =>
  ((tile << 1) | (tile >> 3)) & 15

/** A tile turned clockwise this many quarters. */
export const tileTurned = ({
  tile,
  turns
}: {
  tile: number
  turns: number
}): number => {
  let turned = tile

  for (let turn = 0; turn < turns % 4; turn++) {
    turned = turnedTile(turned)
  }

  return turned
}

/**
 * The fewest presses that bring a tile to the way it is wanted, or `null`
 * when no turn does — the two are not the same shape. A straight takes two at
 * most and a cross none, which is why a board's way counts presses.
 */
export const pressesBetween = ({
  from,
  to
}: {
  from: number
  to: number
}): number | null => {
  for (let turns = 0; turns < 4; turns++) {
    if (tileTurned({ tile: from, turns }) === to) {
      return turns
    }
  }

  return null
}

/** The tile next to a cell on one side, or `null` past the edge. */
export const neighbourOf = ({
  cell,
  side,
  size
}: {
  cell: number
  /** Its place in `SIDES`, clockwise from the top. */
  side: number
  size: number
}): number | null => {
  const step = SIDES[side]?.step

  if (step === undefined) {
    return null
  }

  const row = Math.floor(cell / size) + step.row
  const column = (cell % size) + step.column

  return row < 0 || row >= size || column < 0 || column >= size
    ? null
    : row * size + column
}

/**
 * Every tile the water reaches from the source, through openings that meet
 * an opening facing them. What a screen lights, and what a solved board
 * lights whole.
 */
export const joinedTiles = (board: PipesBoard): Set<number> => {
  const joined = new Set([board.source])
  const waiting = [board.source]

  for (let cell = waiting.pop(); cell !== undefined; cell = waiting.pop()) {
    const tile = board.tiles[cell] ?? 0

    SIDES.forEach(({ facing, side }, index) => {
      const next = neighbourOf({ cell, side: index, size: board.size })

      if (
        next !== null &&
        !joined.has(next) &&
        (tile & side) !== 0 &&
        ((board.tiles[next] ?? 0) & facing) !== 0
      ) {
        joined.add(next)
        waiting.push(next)
      }
    })
  }

  return joined
}

/** Whether every opening of every tile meets one facing it, none running off the edge. */
const isSealed = (board: PipesBoard): boolean =>
  board.tiles.every((tile, cell) =>
    SIDES.every(({ facing, side }, index) => {
      const next = neighbourOf({ cell, side: index, size: board.size })
      const isOpen = (tile & side) !== 0

      return next === null
        ? !isOpen
        : isOpen === (((board.tiles[next] ?? 0) & facing) !== 0)
    })
  )

/** No opening left loose, and every tile joined to the source. */
export const isPipesSolved = (board: PipesBoard): boolean =>
  isSealed(board) && joinedTiles(board).size === board.tiles.length

/**
 * The board after a press, or `null` for a tile the board does not hold. A
 * press is always allowed: a turn never meets anything.
 */
export const turned = ({
  board,
  move
}: {
  board: PipesBoard
  move: PipesMove
}): PipesBoard | null =>
  move.tile < board.tiles.length
    ? {
        ...board,
        tiles: board.tiles.map((tile, cell) =>
          cell === move.tile ? turnedTile(tile) : tile
        )
      }
    : null
