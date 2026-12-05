import type React from 'react'
import { useState } from 'react'
import { Button as ReactAriaButton } from 'react-aria-components'

import {
  PIPES_EAST,
  PIPES_NORTH,
  PIPES_SOUTH,
  PIPES_WEST,
  type PipesBoard as PipesBoardShape,
  type PipesMove
} from '@melee/protocol/pipes'

import { joinedTiles } from '@melee/core/puzzles/pipes/board'

import { quartersFrom } from '@/helpers/puzzle-kits'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import './pipes-board.sass'

/** Each opening's arm, from the tile's middle to the middle of its side, in a box of a hundred centred on nought. */
const ARMS = [
  { bit: PIPES_NORTH, x: 0, y: -50 },
  { bit: PIPES_EAST, x: 50, y: 0 },
  { bit: PIPES_SOUTH, x: 0, y: 50 },
  { bit: PIPES_WEST, x: -50, y: 0 }
] as const

/**
 * The quarter turns each tile is drawn at, counted from the board this screen
 * first drew and only ever forward: a tile turned four times has gone round
 * once, rather than spun back.
 */
type Turning = {
  dealt: readonly number[]
  quarters: readonly number[]
  shown: readonly number[]
}

const turningOf = (tiles: readonly number[]): Turning => ({
  dealt: tiles,
  quarters: tiles.map(() => 0),
  shown: tiles
})

const turnedOn = ({
  tiles,
  turning
}: {
  tiles: readonly number[]
  turning: Turning
}): Turning => ({
  ...turning,
  quarters: tiles.map((tile, cell) => {
    const quarters = turning.quarters[cell] ?? 0
    const wanted = quartersFrom({
      dealt: turning.dealt[cell] ?? tile,
      shown: tile
    })

    return quarters + ((wanted - (quarters % 4) + 4) % 4)
  }),
  shown: tiles
})

const Pipe: React.FC<{ isSource: boolean; tile: number }> = ({
  isSource,
  tile
}) => {
  const arms = ARMS.filter(({ bit }) => (tile & bit) !== 0)

  return (
    <svg aria-hidden='true' className='pipe' viewBox='-50 -50 100 100'>
      <g className='pipe-edge'>
        {arms.map(({ bit, x, y }) => (
          <line key={bit} x1={0} x2={x} y1={0} y2={y} />
        ))}
        <circle r={arms.length === 1 ? 21 : 15} />
      </g>
      <g className='pipe-water'>
        {arms.map(({ bit, x, y }) => (
          <line key={bit} x1={0} x2={x} y1={0} y2={y} />
        ))}
        <circle r={arms.length === 1 ? 15 : 9} />
      </g>
      {isSource && (
        <g className='pipe-source'>
          <circle r={27} />
          <circle className='pipe-source-core' r={11} />
        </g>
      )}
    </svg>
  )
}

/** The card a tile is, and the pipe on it, which alone turns. */
const TileFace: React.FC<{ isSource: boolean; tile: number }> = ({
  isSource,
  tile
}) => (
  <span className='tile-face'>
    <span className='tile-turn'>
      <Pipe isSource={isSource} tile={tile} />
    </span>
  </span>
)

type PipesBoardProps = {
  'aria-label': string
  board: PipesBoardShape
  /** Every tile joined: the water runs through the whole network once more. */
  isSolved?: boolean
  /** The tile the reveal's replay turned last, lifted for the room to follow. */
  lifted?: number | null
  /** Absent on a board only watched: a duel's, the reveal's replay. */
  onTurn?: (move: PipesMove) => void
}

/**
 * Tiles in the same tray as the bricks, each a length of pipe the water runs
 * through once it is joined to the source — the red disc. A press turns a
 * tile a quarter clockwise, drawn as the turn itself; the tiles the water
 * reaches fill red, so the board says how far the network holds and never how
 * far it is from solved. Each tile is a button of its own, walked with Tab
 * and turned with Enter or Space.
 */
export const PipesBoard: React.FC<PipesBoardProps> = ({
  'aria-label': ariaLabel,
  board,
  isSolved = false,
  lifted = null,
  onTurn
}) => {
  const translate = useTranslate()
  const [turning, setTurning] = useState(() => turningOf(board.tiles))
  const isPlayable = onTurn !== undefined && !isSolved

  if (turning.shown.join() !== board.tiles.join()) {
    setTurning(
      turning.dealt.length === board.tiles.length
        ? turnedOn({ tiles: board.tiles, turning })
        : turningOf(board.tiles)
    )
  }

  const joined = joinedTiles(board)
  // A tile keeps its place for the whole board, and is drawn at its dealt
  // shape turned, so a press turns the same element rather than redrawing it.
  const tiles = board.tiles.map((tile, cell) => ({
    cell,
    name: `tile-${cell}`,
    tile: turning.dealt[cell] ?? tile
  }))

  return (
    <fieldset
      aria-label={ariaLabel}
      className='pipes-board'
      data-playable={isPlayable || undefined}
      data-solved={isSolved || undefined}
      style={{ '--size': board.size }}
    >
      <div className='field'>
        {tiles.map(({ cell, name, tile }) => {
          const row = Math.floor(cell / board.size)
          const column = cell % board.size
          const isJoined = joined.has(cell)
          const style: React.CSSProperties = {
            '--column': column,
            '--order': row + column,
            '--quarters': turning.quarters[cell] ?? 0,
            '--row': row
          }

          // A board played keeps its buttons once solved, disabled: swapping
          // them for plain tiles would lay the whole board down again.
          return onTurn !== undefined ? (
            <ReactAriaButton
              aria-label={translate(
                isJoined ? 'puzzles.pipeJoined' : 'puzzles.pipeLoose',
                { column: column + 1, row: row + 1 }
              )}
              className='tile'
              data-joined={isJoined || undefined}
              isDisabled={!isPlayable}
              key={name}
              onPress={() => onTurn({ tile: cell })}
              style={style}
            >
              <TileFace isSource={cell === board.source} tile={tile} />
            </ReactAriaButton>
          ) : (
            <span
              className='tile'
              data-joined={isJoined || undefined}
              data-lifted={lifted === cell || undefined}
              key={name}
              style={style}
            >
              <TileFace isSource={cell === board.source} tile={tile} />
            </span>
          )
        })}
      </div>
    </fieldset>
  )
}
