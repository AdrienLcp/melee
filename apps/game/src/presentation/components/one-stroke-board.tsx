import type React from 'react'
import { useRef, useState } from 'react'
import { Button as ReactAriaButton } from 'react-aria-components'

import type {
  OneStrokeBoard as OneStrokeBoardShape,
  OneStrokeMove
} from '@melee/protocol/one-stroke'

import {
  dotsOf,
  drawnLines,
  lineIndexOf,
  strokeMoved
} from '@melee/core/puzzles/one-stroke/board'

import { useTranslate } from '@/presentation/i18n/i18n-provider'

import './one-stroke-board.sass'

/** How near a dot a press lands to take it, in cells: a fingertip is wide. */
const PRESS_REACH = 0.46

/** How near a dot a drag passes to take it, in cells: tighter, so a diagonal drawn by hand misses the dots beside it. */
const DRAG_REACH = 0.34

/** A drag in progress: the dot it last took, and where the finger is, in cells. */
type Drag = {
  hasMoved: boolean
  last: number
  point: { x: number; y: number }
  pointerId: number
  startedOnPen: boolean
}

type OneStrokeBoardProps = {
  'aria-label': string
  board: OneStrokeBoardShape
  /** Every line drawn: the stroke runs through the figure once more. */
  isSolved?: boolean
  /** The dot the reveal's replay just took the pen to, ringed for the room to follow. */
  lifted?: number | null
  /** Absent on a board only watched: a duel's, the reveal's replay. Several moves come at once when the pen is set down elsewhere. */
  onDraw?: (moves: readonly OneStrokeMove[]) => void
}

/**
 * The figure in the bricks' tray: grey lines between dots, and the stroke
 * drawn over them in red as the pen goes. A press sets the pen down on a
 * dot, a drag draws from dot to dot along the lines, and going back along
 * the last line rubs it out; a press on another dot moves a pen that has
 * drawn nothing yet. Each dot is a button of its own, walked with Tab and
 * taken with Enter or Space.
 */
export const OneStrokeBoard: React.FC<OneStrokeBoardProps> = ({
  'aria-label': ariaLabel,
  board,
  isSolved = false,
  lifted = null,
  onDraw
}) => {
  const translate = useTranslate()
  const field = useRef<HTMLDivElement>(null)
  const [drag, setDrag] = useState<Drag | null>(null)
  const isPlayable = onDraw !== undefined && !isSolved
  const { size, stroke } = board
  const dots = dotsOf(board)
  const drawn = drawnLines(board)
  const pen = stroke.at(-1) ?? null
  const before = stroke.at(-2) ?? null
  const linesLeft = new Map(dots.map((dot) => [dot, 0]))

  for (const [index, line] of board.lines.entries()) {
    if (!drawn.has(index)) {
      for (const dot of line) {
        linesLeft.set(dot, (linesLeft.get(dot) ?? 0) + 1)
      }
    }
  }

  // Each line remembers the dot it was last drawn from, so rubbing it out
  // runs the ink back the way it came rather than from the other end.
  const drawnFrom = new Map<number, number>()

  for (let step = 1; step < stroke.length; step++) {
    const from = stroke[step - 1] ?? 0
    const to = stroke[step] ?? 0

    drawnFrom.set(lineIndexOf({ board, from, to }), from)
  }

  const [heads, setHeads] = useState(() => board.lines.map(([low]) => low))
  const shownHeads = board.lines.map(
    (line, index) => drawnFrom.get(index) ?? heads[index] ?? line[0]
  )

  if (shownHeads.join() !== heads.join()) {
    setHeads(shownHeads)
  }

  /** What taking a dot does: set the pen down, draw to it, rub the last line out, or move a lone pen. */
  const movesTo = (dot: number): OneStrokeMove[] => {
    if (pen === null) {
      return [{ to: dot }]
    }

    if (dot === before) {
      return [{ to: null }]
    }

    if (strokeMoved({ board, move: { to: dot } }) !== null) {
      return [{ to: dot }]
    }

    return stroke.length === 1 && dot !== pen ? [{ to: null }, { to: dot }] : []
  }

  const take = (dot: number): void => {
    const moves = movesTo(dot)

    if (moves.length > 0) {
      onDraw?.(moves)
    }
  }

  const pointOf = (event: { clientX: number; clientY: number }) => {
    const box = field.current?.getBoundingClientRect()
    const cell = (box?.width ?? 1) / size

    return {
      x: (event.clientX - (box?.left ?? 0)) / cell,
      y: (event.clientY - (box?.top ?? 0)) / cell
    }
  }

  const dotNear = ({
    point,
    reach
  }: {
    point: { x: number; y: number }
    reach: number
  }): number | null => {
    const column = Math.round(point.x - 0.5)
    const row = Math.round(point.y - 0.5)
    const dot = row * size + column

    return column >= 0 &&
      column < size &&
      row >= 0 &&
      row < size &&
      dots.includes(dot) &&
      Math.hypot(point.x - column - 0.5, point.y - row - 0.5) <= reach
      ? dot
      : null
  }

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>): void => {
    if (!isPlayable || drag !== null) {
      return
    }

    const point = pointOf(event)
    const dot = dotNear({ point, reach: PRESS_REACH })

    if (dot === null) {
      return
    }

    event.currentTarget.setPointerCapture(event.pointerId)
    setDrag({
      hasMoved: false,
      last: dot,
      point,
      pointerId: event.pointerId,
      startedOnPen: dot === pen
    })

    if (dot !== pen) {
      take(dot)
    }
  }

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>): void => {
    if (drag === null || drag.pointerId !== event.pointerId) {
      return
    }

    const point = pointOf(event)
    const dot = dotNear({ point, reach: DRAG_REACH })
    const isNewDot = dot !== null && dot !== drag.last

    setDrag({
      ...drag,
      hasMoved: drag.hasMoved || isNewDot,
      last: isNewDot ? dot : drag.last,
      point
    })

    if (isNewDot && pen !== null) {
      const moves = movesTo(dot)

      // A drag never moves a lone pen: that is a press's, and a finger
      // crossing the board would drag the start about.
      if (moves.length === 1) {
        onDraw?.(moves)
      }
    }
  }

  const onPointerUp = (event: React.PointerEvent<HTMLDivElement>): void => {
    if (drag === null || drag.pointerId !== event.pointerId) {
      return
    }

    setDrag(null)

    // A press on a lone pen lifts it, so a start set down by mistake goes.
    if (!drag.hasMoved && drag.startedOnPen && stroke.length === 1) {
      onDraw?.([{ to: null }])
    }
  }

  const centre = (dot: number) => ({
    x: (dot % size) + 0.5,
    y: Math.floor(dot / size) + 0.5
  })
  const penAt = pen === null ? null : centre(pen)

  return (
    <fieldset
      aria-label={ariaLabel}
      className='one-stroke-board'
      data-playable={isPlayable || undefined}
      data-solved={isSolved || undefined}
      style={{ '--size': size }}
    >
      <div
        className='field'
        onPointerCancel={() => setDrag(null)}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        ref={field}
      >
        <svg
          aria-hidden='true'
          className='figure'
          viewBox={`0 0 ${size} ${size}`}
        >
          <g className='tracks'>
            {board.lines.map(([low, high], index) => {
              const from = centre(low)
              const to = centre(high)

              return (
                <line
                  className='track'
                  key={`${low}-${high}`}
                  style={{ '--order': index }}
                  x1={from.x}
                  x2={to.x}
                  y1={from.y}
                  y2={to.y}
                />
              )
            })}
          </g>
          <g className='inks'>
            {board.lines.map(([low, high], index) => {
              const head = shownHeads[index] ?? low
              const from = centre(head)
              const to = centre(head === low ? high : low)

              return (
                <line
                  className='ink'
                  data-drawn={drawn.has(index) || undefined}
                  key={`${low}-${high}`}
                  pathLength={1}
                  x1={from.x}
                  x2={to.x}
                  y1={from.y}
                  y2={to.y}
                />
              )
            })}
          </g>
          {penAt !== null && drag?.hasMoved === true && (
            <line
              className='band'
              x1={penAt.x}
              x2={drag.point.x}
              y1={penAt.y}
              y2={drag.point.y}
            />
          )}
          <g className='dots'>
            {dots.map((dot, index) => {
              const { x, y } = centre(dot)

              return (
                <g
                  className='dot'
                  data-lifted={lifted === dot || undefined}
                  data-pen={pen === dot || undefined}
                  data-spent={(linesLeft.get(dot) ?? 0) === 0 || undefined}
                  key={dot}
                  style={{ '--order': index }}
                  transform={`translate(${x} ${y})`}
                >
                  <circle className='dot-ring' r={0.27} />
                  <circle className='dot-face' r={0.15} />
                </g>
              )
            })}
          </g>
        </svg>
        {isPlayable && (
          <div className='reaches'>
            {dots.map((dot) => {
              const { x, y } = centre(dot)
              const place = {
                column: (dot % size) + 1,
                row: Math.floor(dot / size) + 1
              }

              return (
                <ReactAriaButton
                  aria-label={translate(
                    pen === dot
                      ? 'puzzles.strokeDotPen'
                      : (linesLeft.get(dot) ?? 0) === 0
                        ? 'puzzles.strokeDotSpent'
                        : 'puzzles.strokeDot',
                    place
                  )}
                  className='reach'
                  key={dot}
                  onPress={(event) => {
                    if (
                      event.pointerType === 'keyboard' ||
                      event.pointerType === 'virtual'
                    ) {
                      if (dot === pen && stroke.length === 1) {
                        onDraw?.([{ to: null }])
                      } else {
                        take(dot)
                      }
                    }
                  }}
                  style={{ '--x': x, '--y': y }}
                />
              )
            })}
          </div>
        )}
      </div>
    </fieldset>
  )
}
