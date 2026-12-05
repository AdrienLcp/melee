import type React from 'react'
import { useRef, useState } from 'react'
import { Button as ReactAriaButton } from 'react-aria-components'

import type {
  LinksBoard as LinksBoardShape,
  LinksMove
} from '@melee/protocol/links'

import {
  areNeighbours,
  isPathJoined,
  linksMoved
} from '@melee/core/puzzles/links/board'

import { useTranslate } from '@/presentation/i18n/i18n-provider'

import './links-board.sass'

/** A cell's four arms, the way each points, clockwise from the top. */
const ARMS = [
  { x: 0, y: -0.5 },
  { x: 0.5, y: 0 },
  { x: 0, y: 0.5 },
  { x: -0.5, y: 0 }
] as const

/** A path being drawn: the pair, the cells so far, and the pointer drawing it. */
type Draft = {
  hasMoved: boolean
  pair: number
  path: number[]
  pointerId: number | 'keyboard'
}

type LinksBoardProps = {
  'aria-label': string
  board: LinksBoardShape
  /** Every pair joined and every cell filled: the paths swell once more. */
  isSolved?: boolean
  /** The pair the reveal's replay just drew, its dots ringed for the room to follow. */
  lifted?: number | null
  /** Absent on a board only watched: a duel's, the reveal's replay. */
  onLink?: (move: LinksMove) => void
}

/** Which arm of `from` points at `to`, a neighbouring cell. */
const armTowards = ({
  from,
  size,
  to
}: {
  from: number
  size: number
  to: number
}): number => {
  if (to === from - size) {
    return 0
  }

  if (to === from + 1) {
    return 1
  }

  return to === from + size ? 2 : 3
}

/**
 * The square in the bricks' tray: numbered dots in inks of their own, and
 * each pair's path drawn in its ink from cell to cell. A press on a dot
 * draws its pair from there and a drag runs the path along, crossing another
 * path cutting it; a press on a path's open end or on any of its cells
 * carries on from there, going back over the path rubs it, and a press on a
 * dot whose pair is drawn rubs the pair out. Each dot is a button of its own:
 * Enter takes the pair, the arrows draw it, Enter again lets it go.
 */
export const LinksBoard: React.FC<LinksBoardProps> = ({
  'aria-label': ariaLabel,
  board,
  isSolved = false,
  lifted = null,
  onLink
}) => {
  const translate = useTranslate()
  const field = useRef<HTMLDivElement>(null)
  const [draft, setDraft] = useState<Draft | null>(null)
  const isPlayable = onLink !== undefined && !isSolved
  const { ends, size } = board
  const cells = size * size

  const extended = ({ path, pair }: Draft, cell: number): number[] => {
    const at = path.indexOf(cell)

    if (at !== -1) {
      return path.slice(0, at + 1)
    }

    const head = path.at(-1) ?? -1
    const pairEnds = ends[pair] ?? [-1, -1]
    const other = pairEnds[0] === path[0] ? pairEnds[1] : pairEnds[0]

    if (
      head === other ||
      !areNeighbours({ one: head, other: cell, size }) ||
      (ends.flat().includes(cell) && cell !== other)
    ) {
      return path
    }

    return [...path, cell]
  }

  const shown =
    draft === null
      ? board
      : (linksMoved({
          board,
          move: { pair: draft.pair, path: draft.path }
        }) ?? board)

  const cellIds = Array.from({ length: cells }, (_, cell) => cell)
  const armIds = Array.from({ length: cells * 4 }, (_, arm) => arm)
  const ownerOf = new Int8Array(cells).fill(-1)
  const stepOf = new Int16Array(cells)
  const arms: (number | null)[] = Array.from({ length: cells * 4 }, () => null)

  for (const [pair, path] of shown.paths.entries()) {
    for (const [step, cell] of path.entries()) {
      ownerOf[cell] = pair
      stepOf[cell] = step

      const next = path[step + 1]

      if (next !== undefined) {
        arms[cell * 4 + armTowards({ from: cell, size, to: next })] = pair
        arms[next * 4 + armTowards({ from: next, size, to: cell })] = pair
      }
    }
  }

  // An arm and a cell keep the ink they were last drawn in, so a path rubbed
  // out fades in its own colour rather than in none: the arms first, then
  // the cells.
  const owned = [
    ...arms,
    ...Array.from(ownerOf, (owner) => (owner === -1 ? null : owner))
  ]
  const [inks, setInks] = useState<readonly number[]>(() =>
    owned.map((pair) => pair ?? 0)
  )
  const shownInks = owned.map((pair, index) => pair ?? inks[index] ?? 0)

  if (shownInks.join() !== inks.join()) {
    setInks(shownInks)
  }

  const dotPairOf = new Map(
    ends.flatMap(([first, last], pair) => [
      [first, pair],
      [last, pair]
    ])
  )

  const commit = (finished: Draft): void => {
    const before = board.paths[finished.pair] ?? []
    const path = finished.path.length < 2 ? [] : finished.path

    if (path.join() !== before.join()) {
      onLink?.({ pair: finished.pair, path })
    }
  }

  /** The draft a press on a cell starts: afresh from a dot, or on from a path's cell. */
  const draftAt = (
    cell: number,
    pointerId: Draft['pointerId']
  ): Draft | null => {
    const dotPair = dotPairOf.get(cell)

    if (dotPair !== undefined) {
      return { hasMoved: false, pair: dotPair, path: [cell], pointerId }
    }

    const owner = ownerOf[cell] ?? -1
    const path = board.paths[owner] ?? []

    return path.includes(cell)
      ? {
          hasMoved: false,
          pair: owner,
          path: path.slice(0, path.indexOf(cell) + 1),
          pointerId
        }
      : null
  }

  const cellOf = (event: {
    clientX: number
    clientY: number
  }): number | null => {
    const box = field.current?.getBoundingClientRect()
    const width = (box?.width ?? 1) / size
    const column = Math.floor((event.clientX - (box?.left ?? 0)) / width)
    const row = Math.floor((event.clientY - (box?.top ?? 0)) / width)

    return column < 0 || column >= size || row < 0 || row >= size
      ? null
      : row * size + column
  }

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>): void => {
    if (!isPlayable || draft !== null) {
      return
    }

    const cell = cellOf(event)
    const started = cell === null ? null : draftAt(cell, event.pointerId)

    if (started === null) {
      return
    }

    event.currentTarget.setPointerCapture(event.pointerId)
    setDraft(started)
  }

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>): void => {
    if (draft === null || draft.pointerId !== event.pointerId) {
      return
    }

    const target = cellOf(event)

    if (target === null || target === draft.path.at(-1)) {
      return
    }

    // A quick finger skips cells: walk towards it a cell at a time, the
    // longer way first, and stop where the path cannot go on.
    let path = draft.path
    let head = path.at(-1) ?? target

    for (let step = 0; step < cells && head !== target; step++) {
      const rows = Math.floor(target / size) - Math.floor(head / size)
      const columns = (target % size) - (head % size)
      const next =
        draft.path.includes(target) && step === 0
          ? target
          : Math.abs(rows) >= Math.abs(columns)
            ? head + Math.sign(rows) * size
            : head + Math.sign(columns)
      const longer = extended({ ...draft, path }, next)

      if (longer === path) {
        break
      }

      path = longer
      head = path.at(-1) ?? head
    }

    if (path !== draft.path) {
      setDraft({ ...draft, hasMoved: true, path })
    }
  }

  const onPointerUp = (event: React.PointerEvent<HTMLDivElement>): void => {
    if (draft === null || draft.pointerId !== event.pointerId) {
      return
    }

    setDraft(null)

    const isDotPress =
      !draft.hasMoved &&
      draft.path.length === 1 &&
      dotPairOf.has(draft.path[0] ?? -1)

    // A press on a path's cell, with no drag, leaves the path as it was.
    if (draft.hasMoved || isDotPress) {
      commit(draft)
    }
  }

  const onKeyDown = (event: React.KeyboardEvent<HTMLFieldSetElement>): void => {
    if (draft?.pointerId !== 'keyboard') {
      return
    }

    const head = draft.path.at(-1) ?? 0
    const steps: Record<string, number | null> = {
      ArrowDown: head + size < cells ? head + size : null,
      ArrowLeft: head % size > 0 ? head - 1 : null,
      ArrowRight: head % size < size - 1 ? head + 1 : null,
      ArrowUp: head - size >= 0 ? head - size : null
    }

    if (event.key in steps) {
      event.preventDefault()

      const next = steps[event.key] ?? null

      if (next !== null) {
        setDraft({ ...draft, hasMoved: true, path: extended(draft, next) })
      }
    }

    if (event.key === 'Escape') {
      event.preventDefault()
      setDraft(null)
      commit(draft)
    }
  }

  const centre = (cell: number) => ({
    x: (cell % size) + 0.5,
    y: Math.floor(cell / size) + 0.5
  })
  const place = (cell: number) => ({
    column: (cell % size) + 1,
    row: Math.floor(cell / size) + 1
  })

  return (
    <fieldset
      aria-label={ariaLabel}
      className='links-board'
      data-playable={isPlayable || undefined}
      data-solved={isSolved || undefined}
      onKeyDown={onKeyDown}
      style={{ '--size': size }}
    >
      <div
        className='field'
        onPointerCancel={() => setDraft(null)}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        ref={field}
      >
        <svg
          aria-hidden='true'
          className='grid'
          viewBox={`0 0 ${size} ${size}`}
        >
          <g className='cells'>
            {cellIds.map((cell) => {
              return (
                <rect
                  className='cell'
                  data-filled={(ownerOf[cell] ?? -1) !== -1 || undefined}
                  height={0.92}
                  key={cell}
                  rx={0.12}
                  style={{
                    '--ink': `var(--links-ink-${(shownInks[cells * 4 + cell] ?? 0) + 1})`,
                    '--order': cell
                  }}
                  width={0.92}
                  x={(cell % size) + 0.04}
                  y={Math.floor(cell / size) + 0.04}
                />
              )
            })}
          </g>
          <g className='arms'>
            {armIds.map((index) => {
              const pair = arms[index] ?? null
              const cell = Math.floor(index / 4)
              const arm = ARMS[index % 4] ?? ARMS[0]
              const { x, y } = centre(cell)

              return (
                <line
                  className='arm'
                  data-on={pair !== null || undefined}
                  key={index}
                  pathLength={1}
                  style={{
                    '--ink': `var(--links-ink-${(shownInks[index] ?? 0) + 1})`,
                    '--step': stepOf[cell] ?? 0
                  }}
                  x1={x}
                  x2={x + arm.x}
                  y1={y}
                  y2={y + arm.y}
                />
              )
            })}
          </g>
          <g className='dots'>
            {ends.flatMap((pairEnds, pair) =>
              pairEnds.map((cell) => {
                const { x, y } = centre(cell)

                return (
                  <g
                    className='dot'
                    data-joined={
                      isPathJoined({
                        ends: pairEnds,
                        path: shown.paths[pair] ?? []
                      }) || undefined
                    }
                    data-lifted={lifted === pair || undefined}
                    key={cell}
                    style={{
                      '--ink': `var(--links-ink-${pair + 1})`,
                      '--order': pair
                    }}
                    transform={`translate(${x} ${y})`}
                  >
                    <circle className='dot-face' r={0.36} />
                    <text className='dot-number' dy='0.02' fontSize='0.42'>
                      {pair + 1}
                    </text>
                  </g>
                )
              })
            )}
          </g>
        </svg>
        {isPlayable && (
          <div className='reaches'>
            {ends.flatMap((pairEnds, pair) =>
              pairEnds.map((cell) => {
                const { x, y } = centre(cell)
                const isHeld =
                  draft?.pointerId === 'keyboard' && draft.path[0] === cell

                return (
                  <ReactAriaButton
                    aria-label={translate(
                      isHeld
                        ? 'puzzles.linksDotHeld'
                        : isPathJoined({
                              ends: pairEnds,
                              path: board.paths[pair] ?? []
                            })
                          ? 'puzzles.linksDotJoined'
                          : 'puzzles.linksDot',
                      { ...place(cell), number: pair + 1 }
                    )}
                    aria-pressed={isHeld}
                    className='reach'
                    key={cell}
                    onPress={(event) => {
                      if (
                        event.pointerType !== 'keyboard' &&
                        event.pointerType !== 'virtual'
                      ) {
                        return
                      }

                      if (draft?.pointerId === 'keyboard') {
                        commit(draft)
                      }

                      if (isHeld) {
                        setDraft(null)
                      } else {
                        setDraft({
                          hasMoved: false,
                          pair,
                          path: [cell],
                          pointerId: 'keyboard'
                        })
                      }
                    }}
                    style={{ '--x': x, '--y': y }}
                  />
                )
              })
            )}
          </div>
        )}
      </div>
    </fieldset>
  )
}
