import type React from 'react'
import { useState } from 'react'
import { Button as ReactAriaButton } from 'react-aria-components'

import {
  SLIDING_TILES_HOLE,
  SLIDING_TILES_SIZE,
  type SlidingTilesBoard as SlidingTilesBoardShape,
  type SlidingTilesMove
} from '@melee/protocol/sliding-tiles'

import { holeOf, movableCellsOf } from '@melee/core/puzzles/sliding-tiles/board'

import { ChevronRightIcon } from '@/presentation/components/icons'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import './sliding-tiles-board.sass'

const PIECES = Array.from(
  { length: SLIDING_TILES_SIZE * SLIDING_TILES_SIZE },
  (_, piece) => piece
)

/** How far a finger travels, in CSS pixels, before a press becomes a drag. */
const DRAG_THRESHOLD = 4

/** How much of the way to the hole a drag must carry a piece for it to land there. */
const DRAG_LANDS_AT = 0.4

/** The cell an arrow key slides into the hole: the piece on the side the arrow points away from. */
const ARROW_STEPS: Record<string, { column: number; row: number }> = {
  ArrowDown: { column: 0, row: -1 },
  ArrowLeft: { column: 1, row: 0 },
  ArrowRight: { column: -1, row: 0 },
  ArrowUp: { column: 0, row: 1 }
}

type Drag = {
  cell: number
  /** The way to the hole, a unit step on one axis. */
  toward: { column: number; row: number }
  /** How far the piece may go, in CSS pixels: a cell along its axis. */
  length: number
  from: { x: number; y: number }
  /** How far the piece is carried towards the hole, in CSS pixels, from nothing to `length`. */
  offset: number
  pointerId: number
}

const rowOf = (cell: number): number => Math.floor(cell / SLIDING_TILES_SIZE)
const columnOf = (cell: number): number => cell % SLIDING_TILES_SIZE

/** The way from a cell to the hole, a unit step on one axis. */
const towardHole = ({
  cell,
  hole
}: {
  cell: number
  hole: number
}): { column: number; row: number } => ({
  column: Math.sign(columnOf(hole) - columnOf(cell)),
  row: Math.sign(rowOf(hole) - rowOf(cell))
})

/** The arrow's turn, pointing from the piece to the hole: right is none. */
const turnOf = ({ column, row }: { column: number; row: number }): number =>
  row > 0 ? 90 : row < 0 ? -90 : column < 0 ? 180 : 0

type SlidingTilesBoardProps = {
  'aria-label': string
  board: SlidingTilesBoardShape
  /** Every piece home: the ninth drops in, the seams close, one flag. */
  isSolved?: boolean
  /** The piece the reveal's replay moved last, lifted for the room to follow. */
  lifted?: number | null
  /** Absent on a board only watched: a duel's, the reveal's replay. */
  onShift?: (move: SlidingTilesMove) => void
}

/**
 * A flag cut in nine in the bricks' tray, its bottom-right ninth missing, and
 * the whole flag as a thumbnail above to rebuild it from. The pieces beside
 * the hole lift a little, an arrow at their edge pointing to it; a press slides
 * one in, and so does a drag, the piece following the finger. Each piece
 * carries a small number in its corner, since two plain corners look alike;
 * once every piece is home the ninth drops in, the seams close and the numbers
 * go. Each piece is a button of its own, walked with Tab and slid with Enter;
 * the arrows push the piece on their far side into the hole. The buttons sit
 * over the drawing and let the pointer through to it.
 */
export const SlidingTilesBoard: React.FC<SlidingTilesBoardProps> = ({
  'aria-label': ariaLabel,
  board,
  isSolved = false,
  lifted = null,
  onShift
}) => {
  const translate = useTranslate()
  const [drag, setDrag] = useState<Drag | null>(null)
  const [focused, setFocused] = useState<number | null>(null)
  const isPlayable = onShift !== undefined && !isSolved
  const hole = holeOf(board.tiles)
  const movable = new Set(isSolved ? [] : movableCellsOf(board.tiles))
  const cellOfPiece = PIECES.map((piece) => board.tiles.indexOf(piece))
  const carriedPiece = drag === null ? null : board.tiles[drag.cell]
  const heldPiece = carriedPiece ?? focused ?? lifted

  const shift = (cell: number): void => {
    if (isPlayable && movable.has(cell)) {
      onShift({ cell })
    }
  }

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>): void => {
    if (!isPlayable || drag !== null) {
      return
    }

    const pressed =
      event.target instanceof Element
        ? event.target.closest<HTMLElement>('[data-cell]')
        : null
    const cell = Number(pressed?.dataset.cell ?? Number.NaN)

    if (Number.isNaN(cell) || !movable.has(cell) || pressed === null) {
      return
    }

    const toward = towardHole({ cell, hole })
    const box = pressed.getBoundingClientRect()

    event.currentTarget.setPointerCapture(event.pointerId)
    setDrag({
      cell,
      from: { x: event.clientX, y: event.clientY },
      length: toward.column === 0 ? box.height : box.width,
      offset: 0,
      pointerId: event.pointerId,
      toward
    })
  }

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>): void => {
    if (drag === null || drag.pointerId !== event.pointerId) {
      return
    }

    const travelled =
      (event.clientX - drag.from.x) * drag.toward.column +
      (event.clientY - drag.from.y) * drag.toward.row

    setDrag({ ...drag, offset: Math.min(Math.max(travelled, 0), drag.length) })
  }

  const onPointerUp = (event: React.PointerEvent<HTMLDivElement>): void => {
    if (drag === null || drag.pointerId !== event.pointerId) {
      return
    }

    setDrag(null)

    const travelled = Math.hypot(
      event.clientX - drag.from.x,
      event.clientY - drag.from.y
    )

    if (
      travelled < DRAG_THRESHOLD ||
      drag.offset >= drag.length * DRAG_LANDS_AT
    ) {
      shift(drag.cell)
    }
  }

  const onArrow = (key: string): boolean => {
    const step = ARROW_STEPS[key]

    if (step === undefined) {
      return false
    }

    const row = rowOf(hole) + step.row
    const column = columnOf(hole) + step.column

    if (
      row >= 0 &&
      row < SLIDING_TILES_SIZE &&
      column >= 0 &&
      column < SLIDING_TILES_SIZE
    ) {
      shift(row * SLIDING_TILES_SIZE + column)
    }

    return true
  }

  const placeOf = (piece: number): React.CSSProperties => {
    const cell = cellOfPiece[piece] ?? piece
    const isCarried = carriedPiece === piece && drag !== null
    const toward = towardHole({ cell, hole })

    return {
      '--carried-x': isCarried
        ? `${drag.offset * drag.toward.column}px`
        : '0px',
      '--carried-y': isCarried ? `${drag.offset * drag.toward.row}px` : '0px',
      '--column': columnOf(cell),
      '--order': piece,
      '--piece-column': columnOf(piece),
      '--piece-row': rowOf(piece),
      '--row': rowOf(cell),
      '--turn': `${turnOf(toward)}deg`
    }
  }

  const labelOf = (piece: number): string => {
    const cell = cellOfPiece[piece] ?? piece

    return translate(
      movable.has(cell) ? 'puzzles.tilesPieceMovable' : 'puzzles.tilesPiece',
      {
        column: columnOf(cell) + 1,
        number: piece + 1,
        row: rowOf(cell) + 1
      }
    )
  }

  return (
    <div
      className='sliding-tiles-board'
      data-playable={isPlayable || undefined}
      data-whole={isSolved || undefined}
      style={{ '--flag': `url("/flags/${board.flag}")` }}
    >
      <figure className='model card'>
        <img
          alt={translate('puzzles.tilesModelAlt')}
          className='model-picture'
          height={480}
          src={`/flags/${board.flag}`}
          width={640}
        />
        <figcaption>{translate('puzzles.tilesModel')}</figcaption>
      </figure>
      <fieldset aria-label={ariaLabel} className='tray'>
        <div aria-hidden='true' className='field'>
          {PIECES.map((cell) => (
            <i className='socket' key={cell} />
          ))}
        </div>
        <div
          aria-hidden='true'
          className='pieces'
          onPointerCancel={() => setDrag(null)}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
        >
          {PIECES.map((piece) => {
            const cell = cellOfPiece[piece] ?? piece

            return (
              <div
                className='piece'
                data-carried={carriedPiece === piece || undefined}
                data-cell={cell}
                data-held={heldPiece === piece || undefined}
                data-movable={movable.has(cell) || undefined}
                data-ninth={piece === SLIDING_TILES_HOLE || undefined}
                key={piece}
                style={placeOf(piece)}
              >
                <span className='face'>
                  <span className='number display'>{piece + 1}</span>
                </span>
                <ChevronRightIcon className='toward' />
              </div>
            )
          })}
        </div>
        {isPlayable && (
          <div className='reaches'>
            {PIECES.filter((piece) => piece !== SLIDING_TILES_HOLE).map(
              (piece) => (
                <ReactAriaButton
                  aria-label={labelOf(piece)}
                  className='reach'
                  key={piece}
                  onBlur={() => setFocused(null)}
                  onFocus={() => setFocused(piece)}
                  onKeyDown={(event) => {
                    if (!onArrow(event.key)) {
                      event.continuePropagation()
                    }
                  }}
                  onPress={() => shift(cellOfPiece[piece] ?? -1)}
                  style={placeOf(piece)}
                />
              )
            )}
          </div>
        )}
      </fieldset>
    </div>
  )
}
