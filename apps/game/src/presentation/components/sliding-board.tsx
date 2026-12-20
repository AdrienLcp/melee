import type React from 'react'
import { useRef, useState } from 'react'
import { ToggleButton as ReactAriaToggleButton } from 'react-aria-components'

import {
  SLIDING_BLOCKS_DOOR_ROW,
  SLIDING_BLOCKS_SIZE,
  type SlidingBoard as SlidingBoardShape,
  type SlidingMove
} from '@melee/protocol/sliding-blocks'

import { pulledIntoDoor, slideRangeOf } from '@/helpers/sliding-play'
import { ChevronRightIcon } from '@/presentation/components/icons'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import './sliding-board.sass'

const CELLS = Array.from(
  { length: SLIDING_BLOCKS_SIZE * SLIDING_BLOCKS_SIZE },
  (_, index) => index
)

/** How far a finger travels, in CSS pixels, before a press becomes a drag. */
const DRAG_THRESHOLD = 4

type Drag = {
  block: number
  /** The cell's size on screen when the drag began, in CSS pixels. */
  cell: number
  /** How far the block may go each way, in cells. */
  range: { least: number; most: number }
  /** The marked brick with nothing between it and the door: dragged past the last cell, it goes on into the door. */
  reachesDoor: boolean
  /** Where the pointer stood along the block's axis when it was pressed. */
  from: number
  /** How far the block is carried, in CSS pixels, held inside its range. */
  offset: number
  pointerId: number
}

type SlidingBoardProps = {
  'aria-label': string
  board: SlidingBoardShape
  /** The marked block has reached the door: it slides out and fades. */
  isOut?: boolean
  /** The block the reveal's replay moved last, lifted for the room to follow. */
  lifted?: number | null
  /** Absent on a board only watched: a duel's, the reveal's replay. */
  onSlide?: (move: SlidingMove) => void
}

/**
 * Bricks in a tray and a door cut into its right edge. A brick goes along its
 * length alone: dragged, it follows the finger as far as the next brick or the
 * edge allows and lands on the nearest cell; one slide of any length is one
 * move. The marked brick with a clear way to the door goes on past the last
 * cell into it, and let go there it leaves. Each brick is also a button of its own, walked with Tab and slid one
 * cell at a time with the arrows along its length, so a keyboard plays it as
 * a finger does. The buttons sit over the drawing and let the pointer through
 * to it.
 */
export const SlidingBoard: React.FC<SlidingBoardProps> = ({
  'aria-label': ariaLabel,
  board,
  isOut = false,
  lifted = null,
  onSlide
}) => {
  const translate = useTranslate()
  const field = useRef<HTMLDivElement>(null)
  const [drag, setDrag] = useState<Drag | null>(null)
  const [held, setHeld] = useState<number | null>(null)
  const isPlayable = onSlide !== undefined && !isOut
  const shownHeld = drag?.block ?? held ?? lifted
  // A block keeps its index for the whole board, so a slide moves the same
  // element rather than drawing it again elsewhere.
  const bricks = board.blocks.map((brick, block) => ({
    block,
    brick,
    name: `block-${block}`
  }))

  const alongOf = (
    block: number,
    event: { clientX: number; clientY: number }
  ): number =>
    board.blocks[block]?.axis === 'row' ? event.clientX : event.clientY

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>): void => {
    if (!isPlayable || drag !== null || field.current === null) {
      return
    }

    const pressed =
      event.target instanceof Element
        ? event.target.closest<HTMLElement>('[data-block]')
        : null
    const block = Number(pressed?.dataset.block ?? Number.NaN)

    if (Number.isNaN(block)) {
      return
    }

    const brick = board.blocks[block]
    const range = slideRangeOf({ block, board })

    event.currentTarget.setPointerCapture(event.pointerId)
    setDrag({
      block,
      cell: field.current.getBoundingClientRect().width / SLIDING_BLOCKS_SIZE,
      from: alongOf(block, event),
      offset: 0,
      pointerId: event.pointerId,
      range,
      reachesDoor:
        block === 0 &&
        brick !== undefined &&
        brick.axis === 'row' &&
        brick.row === SLIDING_BLOCKS_DOOR_ROW &&
        brick.column + brick.length + range.most === SLIDING_BLOCKS_SIZE
    })
  }

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>): void => {
    if (drag === null || drag.pointerId !== event.pointerId) {
      return
    }

    const travelled = alongOf(drag.block, event) - drag.from
    const edge = drag.range.most * drag.cell
    const offset =
      drag.reachesDoor && travelled > edge
        ? edge + pulledIntoDoor({ cell: drag.cell, past: travelled - edge })
        : Math.min(Math.max(travelled, drag.range.least * drag.cell), edge)

    setDrag({ ...drag, offset })
  }

  const onPointerUp = (event: React.PointerEvent<HTMLDivElement>): void => {
    if (drag === null || drag.pointerId !== event.pointerId) {
      return
    }

    setDrag(null)

    const by = Math.min(Math.round(drag.offset / drag.cell), drag.range.most)

    if (Math.abs(drag.offset) >= DRAG_THRESHOLD && by !== 0) {
      onSlide?.({ block: drag.block, by })
    }
  }

  const onArrow = (block: number, key: string): boolean => {
    const axis = board.blocks[block]?.axis
    const by =
      (axis === 'row' && key === 'ArrowLeft') ||
      (axis === 'column' && key === 'ArrowUp')
        ? -1
        : (axis === 'row' && key === 'ArrowRight') ||
            (axis === 'column' && key === 'ArrowDown')
          ? 1
          : 0

    if (by === 0) {
      return false
    }

    const range = slideRangeOf({ block, board })

    if (by >= range.least && by <= range.most) {
      onSlide?.({ block, by })
    }

    return true
  }

  const placeOf = (block: number): React.CSSProperties => {
    const brick = board.blocks[block]
    const carried = drag?.block === block ? `${drag.offset}px` : '0px'

    if (brick === undefined) {
      return {}
    }

    return {
      '--carried': carried,
      '--column': isOut && block === 0 ? SLIDING_BLOCKS_SIZE + 1 : brick.column,
      '--length': brick.length,
      '--order': block,
      '--row': brick.row
    }
  }

  return (
    <fieldset
      aria-label={ariaLabel}
      className='sliding-board'
      data-playable={isPlayable || undefined}
      style={{ '--door-row': SLIDING_BLOCKS_DOOR_ROW }}
    >
      <div aria-hidden='true' className='field' ref={field}>
        {CELLS.map((cell) => (
          <i className='slot' key={cell} />
        ))}
      </div>
      <div aria-hidden='true' className='door'>
        <i className='jamb' />
        <i className='jamb' />
        <ChevronRightIcon className='door-arrow' />
      </div>
      <div
        aria-hidden='true'
        className='bricks'
        onPointerCancel={() => setDrag(null)}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
      >
        {bricks.map(({ block, brick, name }) => (
          <div
            className='brick'
            data-axis={brick.axis}
            data-block={block}
            data-carried={drag?.block === block || undefined}
            data-held={shownHeld === block || undefined}
            data-marked={block === 0 || undefined}
            data-out={(isOut && block === 0) || undefined}
            key={name}
            style={placeOf(block)}
          >
            <span className='face'>
              {block === 0 ? (
                <ChevronRightIcon className='key-arrow' />
              ) : (
                <span className='grain' />
              )}
            </span>
            <ChevronRightIcon className='exit-arrow' data-end='start' />
            <ChevronRightIcon className='exit-arrow' data-end='end' />
          </div>
        ))}
      </div>
      {isPlayable && (
        <div className='reaches'>
          {bricks.map(({ block, brick, name }) => (
            <ReactAriaToggleButton
              aria-label={translate(
                block === 0
                  ? 'puzzles.markedBrick'
                  : brick.axis === 'row'
                    ? 'puzzles.rowBrick'
                    : 'puzzles.columnBrick',
                { column: brick.column + 1, row: brick.row + 1 }
              )}
              className='reach'
              isSelected={held === block}
              key={name}
              onBlur={() => setHeld(null)}
              onChange={(isHeld) => setHeld(isHeld ? block : null)}
              onKeyDown={(event) => {
                if (!onArrow(block, event.key)) {
                  event.continuePropagation()
                }
              }}
              style={placeOf(block)}
            />
          ))}
        </div>
      )}
    </fieldset>
  )
}
