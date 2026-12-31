import type React from 'react'
import { useRef, useState } from 'react'
import { Button as ReactAriaButton } from 'react-aria-components'

import type {
  TilingBoard as TilingBoardShape,
  TilingCell,
  TilingMove,
  TilingPlacement
} from '@melee/protocol/tiling'

import {
  drawnPiece,
  firstPlacementOf,
  isInsideShape,
  TILING_SLOT,
  tilingLayoutOf
} from '@/helpers/tiling-layout'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import './tiling-board.sass'

/** How far a finger travels, in CSS pixels, before a press becomes a drag. */
const DRAG_THRESHOLD = 6

/** How far above a finger a piece carried by touch rides, in cells, so the finger does not hide it. */
const TOUCH_LIFT = 1

/** How much of a cell each piece's edge gives up, so two pieces side by side read as two. */
const PIECE_GAP = 0.07

/** How far under the piece its chipboard edge shows, in cells. */
const PIECE_EDGE = 0.07

/** How many inks the pieces are printed in; a seventh piece would take the first again. */
const PIECE_INKS = 6

const ARROWS: Record<string, { column: number; row: number }> = {
  ArrowDown: { column: 0, row: 1 },
  ArrowLeft: { column: -1, row: 0 },
  ArrowRight: { column: 1, row: 0 },
  ArrowUp: { column: 0, row: -1 }
}

type Drag = {
  /** Where the pointer holds the piece, in cells from the top-left of its box. */
  grab: { column: number; row: number }
  hasMoved: boolean
  /** How far above the pointer the piece rides, in cells: `TOUCH_LIFT` out of the tray under a finger, else nought. */
  lift: number
  /** How far the pointer had gone when the press became a drag, in CSS pixels: what the pick-up catches up from. */
  picked: { x: number; y: number }
  piece: number
  pointerId: number
  /** Where the pointer stands now, in cells from the top-left of the field. */
  point: { column: number; row: number }
  /** The cell's size on screen when the drag began, in CSS pixels. */
  scale: number
  start: { x: number; y: number }
  turns: number
}

const keyOf = (cells: readonly TilingCell[]): Set<string> =>
  new Set(cells.map((cell) => `${cell.row}.${cell.column}`))

/**
 * A piece drawn as one die-cut card: every cell a square of its ink, cut back
 * on each side no cell of the piece continues, so two pieces laid side by side
 * keep a seam between them; the chipboard edge printed under it, and a faint
 * rule between two cells of the piece so its cells can be counted.
 */
const PieceShape: React.FC<{ cells: readonly TilingCell[] }> = ({ cells }) => {
  const own = keyOf(cells)
  const has = (row: number, column: number): boolean =>
    own.has(`${row}.${column}`)
  const squares = cells.map(({ column, row }) => {
    const left = has(row, column - 1) ? 0 : PIECE_GAP
    const right = has(row, column + 1) ? 0 : PIECE_GAP
    const top = has(row - 1, column) ? 0 : PIECE_GAP
    const bottom = has(row + 1, column) ? 0 : PIECE_GAP

    return {
      height: 1 - top - bottom,
      key: `${row}.${column}`,
      width: 1 - left - right,
      x: column + left,
      y: row + top
    }
  })
  const seams = cells.flatMap(({ column, row }) => [
    ...(has(row, column + 1)
      ? [
          {
            key: `${row}.${column}v`,
            x1: column + 1,
            x2: column + 1,
            y1: row + 0.22,
            y2: row + 0.78
          }
        ]
      : []),
    ...(has(row + 1, column)
      ? [
          {
            key: `${row}.${column}h`,
            x1: column + 0.22,
            x2: column + 0.78,
            y1: row + 1,
            y2: row + 1
          }
        ]
      : [])
  ])
  const columns = Math.max(...cells.map((cell) => cell.column)) + 1
  const rows = Math.max(...cells.map((cell) => cell.row)) + 1

  return (
    <svg
      aria-hidden='true'
      className='piece-shape'
      viewBox={`0 0 ${columns} ${rows}`}
    >
      <g className='piece-edge'>
        {squares.map(({ key, y, ...square }) => (
          <rect key={key} {...square} y={y + PIECE_EDGE} />
        ))}
      </g>
      <g className='piece-face'>
        {squares.map(({ key, ...square }) => (
          <rect key={key} {...square} />
        ))}
      </g>
      <g className='piece-seams'>
        {seams.map(({ key, ...seam }) => (
          <line key={key} {...seam} />
        ))}
      </g>
    </svg>
  )
}

type TilingBoardProps = {
  'aria-label': string
  board: TilingBoardShape
  /** Every piece laid: the shape lights up from its corner. */
  isSolved?: boolean
  /** The piece the reveal's replay laid last, lifted for the room to follow. */
  lifted?: number | null
  /** Absent on a board only watched: a duel's, the reveal's replay. */
  onPlace?: (move: TilingMove) => void
}

/**
 * The shape to fill, cut into the board's own blue, and under it the tray, a
 * slot a piece. A piece is dragged from its slot into the shape, where it
 * lands on the nearest cells — whatever lay under it goes back to its slot —
 * and dragged out of the shape to go back itself. A press turns a piece in
 * the tray a quarter, and sends one in the shape back to the tray. Every piece
 * is drawn in one layer, so going from the tray to the shape is a move across
 * the board rather than a piece vanishing here and appearing there. Each
 * piece is also a button: Enter turns it in the tray or takes it out of the
 * shape, an arrow lays it in the shape or moves it there a cell, and R turns
 * it where it lies.
 */
export const TilingBoard: React.FC<TilingBoardProps> = ({
  'aria-label': ariaLabel,
  board,
  isSolved = false,
  lifted = null,
  onPlace
}) => {
  const translate = useTranslate()
  const field = useRef<HTMLDivElement>(null)
  const [drag, setDrag] = useState<Drag | null>(null)
  const [trayTurns, setTrayTurns] = useState<number[]>(() =>
    board.pieces.map(() => 0)
  )
  const isPlayable = onPlace !== undefined && !isSolved
  const layout = tilingLayoutOf(board)
  const turnsInTray = (piece: number): number => trayTurns[piece] ?? 0

  const turnInTray = (piece: number, turns: number): void =>
    setTrayTurns(
      board.pieces.map((_, index) =>
        index === piece ? turns : turnsInTray(index)
      )
    )

  /** Where a carried piece would land: the cells under its box, rounded, when it stays inside the shape. */
  const aimOf = (carried: Drag): TilingPlacement | null => {
    const at = {
      column: Math.round(
        carried.point.column - carried.grab.column - layout.frameColumn
      ),
      row: Math.round(carried.point.row - carried.grab.row),
      turns: carried.turns
    }
    const cells = board.pieces[carried.piece]?.cells ?? []

    return at.column >= 0 && at.row >= 0 && isInsideShape({ at, board, cells })
      ? at
      : null
  }
  const aim = drag?.hasMoved === true ? aimOf(drag) : null
  const aimed =
    aim === null
      ? new Set<number>()
      : new Set(
          drawnPiece({
            cells: board.pieces[drag?.piece ?? 0]?.cells ?? [],
            turns: aim.turns
          }).cells.map(
            (cell) =>
              (aim.row + cell.row) * board.columns + aim.column + cell.column
          )
        )

  const pointOf = (
    event: { clientX: number; clientY: number },
    scale: number
  ): { column: number; row: number } => {
    const box = field.current?.getBoundingClientRect()

    return {
      column: (event.clientX - (box?.left ?? 0)) / scale,
      row: (event.clientY - (box?.top ?? 0)) / scale
    }
  }

  /** Where a piece at rest is drawn, in cells of the field, and at what share of its full size. */
  const boxOf = (
    piece: number
  ): { column: number; row: number; scale: number } => {
    const dealt = board.pieces[piece]
    const slot = layout.slots[piece] ?? { column: 0, row: 0 }

    if (dealt === undefined || dealt.at !== null) {
      return {
        column: layout.frameColumn + (dealt?.at?.column ?? 0),
        row: dealt?.at?.row ?? 0,
        scale: 1
      }
    }

    const scale = layout.trayScale
    const drawn = drawnPiece({ cells: dealt.cells, turns: turnsInTray(piece) })

    return {
      column: slot.column + (TILING_SLOT - drawn.columns * scale) / 2,
      row: slot.row + (TILING_SLOT - drawn.rows * scale) / 2,
      scale
    }
  }

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>): void => {
    if (!isPlayable || drag !== null || field.current === null) {
      return
    }

    const pressed =
      event.target instanceof Element
        ? event.target.closest<HTMLElement>('[data-piece]')
        : null
    const piece = Number(pressed?.dataset.piece ?? Number.NaN)
    const dealt = board.pieces[piece]

    if (Number.isNaN(piece) || dealt === undefined) {
      return
    }

    const scale = field.current.getBoundingClientRect().width / layout.width
    const point = pointOf(event, scale)
    const turns = dealt.at?.turns ?? turnsInTray(piece)
    const lift =
      dealt.at === null && event.pointerType === 'touch' ? TOUCH_LIFT : 0
    const box = boxOf(piece)
    // Held by the very spot pressed, so the piece never jumps under the pointer.
    const grab = {
      column: (point.column - box.column) / box.scale,
      row: (point.row - box.row) / box.scale + lift
    }

    event.currentTarget.setPointerCapture(event.pointerId)
    setDrag({
      grab,
      hasMoved: false,
      lift,
      picked: { x: 0, y: 0 },
      piece,
      point,
      pointerId: event.pointerId,
      scale,
      start: { x: event.clientX, y: event.clientY },
      turns
    })
  }

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>): void => {
    if (drag === null || drag.pointerId !== event.pointerId) {
      return
    }

    const travelled = {
      x: event.clientX - drag.start.x,
      y: event.clientY - drag.start.y
    }

    setDrag({
      ...drag,
      hasMoved:
        drag.hasMoved || Math.hypot(travelled.x, travelled.y) >= DRAG_THRESHOLD,
      picked: drag.hasMoved ? drag.picked : travelled,
      point: pointOf(event, drag.scale)
    })
  }

  const onPointerUp = (event: React.PointerEvent<HTMLDivElement>): void => {
    if (drag === null || drag.pointerId !== event.pointerId) {
      return
    }

    setDrag(null)

    const placed = board.pieces[drag.piece]?.at ?? null

    if (!drag.hasMoved) {
      press(drag.piece)

      return
    }

    const at = aimOf(drag)

    if (at !== null) {
      onPlace?.({ at, piece: drag.piece })

      return
    }

    const top = drag.point.row - drag.grab.row

    if (placed !== null && top > board.rows - 0.5) {
      turnInTray(drag.piece, placed.turns)
      onPlace?.({ at: null, piece: drag.piece })
    }
  }

  /** A press: a piece in the tray turns a quarter, a piece in the shape goes back to the tray as it lay. */
  const press = (piece: number): void => {
    const placed = board.pieces[piece]?.at ?? null

    if (placed === null) {
      turnInTray(piece, (turnsInTray(piece) + 1) % 4)

      return
    }

    turnInTray(piece, placed.turns)
    onPlace?.({ at: null, piece })
  }

  const onKey = (piece: number, key: string): boolean => {
    const dealt = board.pieces[piece]

    if (dealt === undefined) {
      return false
    }

    const step = ARROWS[key]
    const isTurn = key === 'r' || key === 'R'

    if (step === undefined && !isTurn) {
      return false
    }

    if (dealt.at === null) {
      const at = firstPlacementOf({ board, piece, turns: turnsInTray(piece) })

      if (at !== null) {
        onPlace?.({ at, piece })
      }

      return true
    }

    const at = isTurn
      ? { ...dealt.at, turns: (dealt.at.turns + 1) % 4 }
      : {
          column: dealt.at.column + (step?.column ?? 0),
          row: dealt.at.row + (step?.row ?? 0),
          turns: dealt.at.turns
        }

    if (
      at.column >= 0 &&
      at.row >= 0 &&
      isInsideShape({ at, board, cells: dealt.cells })
    ) {
      onPlace?.({ at, piece })
    }

    return true
  }

  const placeOf = (piece: number): React.CSSProperties & { turns: number } => {
    const dealt = board.pieces[piece]

    if (dealt === undefined) {
      return { turns: 0 }
    }

    const box = boxOf(piece)

    if (drag?.piece === piece && drag.hasMoved) {
      const drawn = drawnPiece({ cells: dealt.cells, turns: drag.turns })

      return {
        '--columns': drawn.columns,
        '--grip-x': drag.grab.column,
        '--grip-y': drag.grab.row - drag.lift,
        '--picked-scale': box.scale,
        '--picked-x': `${-drag.picked.x / box.scale}px`,
        '--picked-y': `${(drag.lift * drag.scale - drag.picked.y) / box.scale}px`,
        '--rows': drawn.rows,
        '--scale': 1,
        '--x': drag.point.column - drag.grab.column,
        '--y': drag.point.row - drag.grab.row,
        turns: drag.turns
      }
    }

    const turns = dealt.at?.turns ?? turnsInTray(piece)
    const drawn = drawnPiece({ cells: dealt.cells, turns })

    return {
      '--columns': drawn.columns,
      '--rows': drawn.rows,
      '--scale': box.scale,
      '--x': box.column,
      '--y': box.row,
      turns
    }
  }

  const pieces = board.pieces.map((dealt, piece) => {
    const { turns, ...style } = placeOf(piece)

    return {
      cells: drawnPiece({ cells: dealt.cells, turns }).cells,
      isPlaced: dealt.at !== null,
      name: `piece-${piece}`,
      piece,
      style: {
        ...style,
        '--ink': `var(--tiling-piece-${(piece % PIECE_INKS) + 1})`,
        '--order': piece
      },
      turns
    }
  })

  return (
    <fieldset
      aria-label={ariaLabel}
      className='tiling-board'
      data-playable={isPlayable || undefined}
      data-solved={isSolved || undefined}
      style={{ '--height': layout.height, '--width': layout.width }}
    >
      <div
        className='field'
        onPointerCancel={() => setDrag(null)}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        ref={field}
      >
        <div
          aria-hidden='true'
          className='tray'
          style={{
            '--tray-row': layout.trayRow,
            '--tray-rows': layout.trayRows
          }}
        />
        <div aria-hidden='true' className='shape'>
          {board.shape.map((cell) => {
            const row = Math.floor(cell / board.columns)
            const column = cell % board.columns

            return (
              <i
                className='socket'
                data-aimed={aimed.has(cell) || undefined}
                key={cell}
                style={{
                  '--order': row + column,
                  '--x': layout.frameColumn + column,
                  '--y': row
                }}
              />
            )
          })}
        </div>
        <div aria-hidden='true' className='pieces'>
          {pieces.map(({ cells, isPlaced, name, piece, style, turns }) => (
            <div
              className='piece'
              data-carried={
                (drag?.piece === piece && drag.hasMoved) || undefined
              }
              data-lifted={lifted === piece || undefined}
              data-piece={piece}
              data-placed={isPlaced || undefined}
              key={name}
              style={style}
            >
              <div className='piece-turn' key={turns}>
                <PieceShape cells={cells} />
              </div>
            </div>
          ))}
        </div>
        {isPlayable && (
          <div className='reaches'>
            {pieces.map(({ isPlaced, name, piece, style }) => (
              <ReactAriaButton
                aria-label={translate(
                  isPlaced
                    ? 'puzzles.tilingPiecePlaced'
                    : 'puzzles.tilingPieceTray',
                  { number: piece + 1 }
                )}
                className='reach'
                key={name}
                onKeyDown={(event) => {
                  if (!onKey(piece, event.key)) {
                    event.continuePropagation()
                  }
                }}
                onPress={(event) => {
                  if (
                    event.pointerType === 'keyboard' ||
                    event.pointerType === 'virtual'
                  ) {
                    press(piece)
                  }
                }}
                style={style}
              />
            ))}
          </div>
        )}
      </div>
    </fieldset>
  )
}
