import type React from 'react'
import { useId, useRef } from 'react'

import type { PlayerId } from '@melee/protocol/identifiers'
import type { PawnHead } from '@melee/protocol/team'
import type { TrailsRoundContent, TrailsSide } from '@melee/protocol/trails'

import type { ClockEstimate } from '@melee/core/time/clock-sync'
import type { TrailsPlay } from '@melee/core/trails/trails-play'

import { lineFrameAt, trailsPathOf, turnCellsOf } from '@/helpers/trails-frame'
import { useTranslate } from '@/presentation/i18n/i18n-provider'
import { useTrailsFrames } from '@/presentation/theme/use-trails-step'

import { Pawn } from './pawn'
import { useSeatPawnPieces } from './pawn-pieces'

import './trails-board.sass'

/** A head in cell units, pointing up before it is turned: what tells two close colours apart. */
const HeadShape: React.FC<{ head: PawnHead }> = ({ head }) => {
  switch (head) {
    case 'round':
      return <circle r='0.42' />
    case 'square':
      return <rect height='0.76' rx='0.12' width='0.76' x='-0.38' y='-0.38' />
    case 'point':
      return <path d='M0 -0.52L0.46 0.34L-0.46 0.34Z' />
  }
}

type LineNodes = {
  crash: SVGGElement | null
  edge: SVGPathElement | null
  group: SVGGElement | null
  head: SVGGElement | null
  ink: SVGPathElement | null
  stamp: HTMLSpanElement | null
}

type TrailsBoardProps = {
  clock: ClockEstimate | null
  content: TrailsRoundContent
  /** The seat's own turn still waiting to be played, which fills the cell it will turn into. */
  pendingSide?: TrailsSide | null
  play: TrailsPlay
  /** The seat in the roster each line belongs to, for its colour and head; `-1` for a seat gone. */
  seatOf: (playerId: PlayerId) => number
  /** Print what stopped each line beside its mark: on a screen the room reads, not under a thumb. */
  showsStamps?: boolean
  /** The line this screen steers, drawn bigger and ringed, with the cells its buttons send it to. */
  youId?: PlayerId | null
}

/**
 * The board every screen draws, the same lines on the same moves: a recessed
 * field dotted at every cell, each line a strip of its seat's colour with its
 * head on the end. Played from the starts and turns alone — the server's, and
 * the seat's own presses its snapshot has not carried back — and moved on
 * this screen's estimate of the server clock, a head gliding between two
 * cells on every frame.
 *
 * A line out stays on the board, its ink sunk into the field, and its crash
 * is marked; on a screen the room reads the mark says how in a word. Every
 * mark is drawn from the start and opened by its attribute, so nothing a
 * crash shows is mounted on the frame it happens.
 */
export const TrailsBoard: React.FC<TrailsBoardProps> = ({
  clock,
  content,
  pendingSide = null,
  play,
  seatOf,
  showsStamps = false,
  youId = null
}) => {
  const translate = useTranslate()
  const pieceOf = useSeatPawnPieces()
  const dots = useId()
  const nodes = useRef(new Map<PlayerId, LineNodes>())
  const ghosts = useRef<{
    left: SVGGElement | null
    right: SVGGElement | null
  }>({ left: null, right: null })
  const own = play.lines.find((line) => line.playerId === youId) ?? null

  const nodesOf = (playerId: PlayerId): LineNodes => {
    const known = nodes.current.get(playerId)

    if (known !== undefined) {
      return known
    }

    const fresh: LineNodes = {
      crash: null,
      edge: null,
      group: null,
      head: null,
      ink: null,
      stamp: null
    }

    nodes.current.set(playerId, fresh)

    return fresh
  }

  useTrailsFrames({
    clock,
    content,
    onFrame: (step) => {
      for (const line of play.lines) {
        const frame = lineFrameAt(line, step)
        const node = nodesOf(line.playerId)
        const path = trailsPathOf(frame.points)
        const [x, y] = frame.points.at(-1) ?? [0, 0]

        node.edge?.setAttribute('d', path)
        node.ink?.setAttribute('d', path)
        node.head?.setAttribute(
          'transform',
          `translate(${(x + 0.5).toFixed(3)} ${(y + 0.5).toFixed(3)}) rotate(${frame.direction * 90})`
        )
        node.group?.toggleAttribute('data-out', frame.isOut)
        node.crash?.toggleAttribute('data-shown', frame.isOut)
        node.stamp?.toggleAttribute('data-shown', frame.isOut)
      }

      if (own !== null) {
        const ownFrame = lineFrameAt(own, step)
        const isSteering =
          !ownFrame.isOut && content.stoppedAt === null && step > 0.01
        const cells = turnCellsOf({ ...content, line: own, step })

        for (const [side, cell] of [
          [-1, cells.left],
          [1, cells.right]
        ] as const) {
          const ghost = side === -1 ? ghosts.current.left : ghosts.current.right

          if (cell !== null) {
            ghost?.setAttribute(
              'transform',
              `translate(${cell[0] + 0.5} ${cell[1] + 0.5})`
            )
          }

          ghost?.toggleAttribute('data-shown', isSteering && cell !== null)
          ghost?.toggleAttribute(
            'data-pending',
            isSteering && pendingSide === side
          )
        }
      }
    },
    play
  })

  const { columns, rows } = content

  return (
    <div
      className='trails-board'
      style={{ '--columns': columns, '--rows': rows }}
    >
      <svg
        aria-hidden='true'
        className='field'
        focusable='false'
        viewBox={`-0.5 -0.5 ${columns + 1} ${rows + 1}`}
      >
        <defs>
          <pattern height='1' id={dots} patternUnits='userSpaceOnUse' width='1'>
            <circle className='dot' cx='0.5' cy='0.5' r='0.07' />
          </pattern>
        </defs>
        <rect
          className='ground'
          height={rows + 1}
          rx='0.7'
          width={columns + 1}
          x='-0.5'
          y='-0.5'
        />
        <rect className='track' height={rows} rx='0.25' width={columns} />
        <rect fill={`url(#${dots})`} height={rows} width={columns} />
        {own !== null && (
          <g className='ghosts'>
            {(
              [
                [-1, translate('trails.left')],
                [1, translate('trails.right')]
              ] as const
            ).map(([side, word]) => (
              <g
                className='ghost'
                key={side}
                ref={(element) => {
                  if (side === -1) {
                    ghosts.current.left = element
                  } else {
                    ghosts.current.right = element
                  }
                }}
              >
                <rect
                  height='0.84'
                  rx='0.16'
                  width='0.84'
                  x='-0.42'
                  y='-0.42'
                />
                <text fontSize='0.62' y='0.22'>
                  {word.charAt(0)}
                </text>
              </g>
            ))}
          </g>
        )}
        <g className='lines'>
          {play.lines.map((line) => {
            const piece = pieceOf(seatOf(line.playerId))

            return (
              <g
                className='line'
                data-own={line.playerId === youId || undefined}
                key={line.playerId}
                ref={(element) => {
                  nodesOf(line.playerId).group = element
                }}
                style={{ '--pawn': `var(--pawn-${piece.colour})` }}
              >
                <path
                  className='strip-edge'
                  ref={(element) => {
                    nodesOf(line.playerId).edge = element
                  }}
                  transform='translate(0 0.12)'
                />
                <path
                  className='strip-ink'
                  ref={(element) => {
                    nodesOf(line.playerId).ink = element
                  }}
                />
                <g
                  className='head'
                  ref={(element) => {
                    nodesOf(line.playerId).head = element
                  }}
                >
                  <HeadShape head={piece.head} />
                </g>
              </g>
            )
          })}
        </g>
        <g className='crashes'>
          {play.lines.map((line) =>
            line.crash === null ? null : (
              <g
                className='crash'
                key={line.playerId}
                ref={(element) => {
                  nodesOf(line.playerId).crash = element
                }}
                transform={`translate(${line.crash.x + 0.5} ${line.crash.y + 0.5})`}
              >
                <g className='crash-mark'>
                  <rect
                    height='1.1'
                    rx='0.14'
                    width='1.1'
                    x='-0.55'
                    y='-0.55'
                  />
                  <path d='M-0.26 -0.26L0.26 0.26M0.26 -0.26L-0.26 0.26' />
                </g>
              </g>
            )
          )}
        </g>
      </svg>
      {showsStamps && (
        <div className='stamps'>
          {play.lines.map((line) => {
            const crash = line.crash

            if (crash === null) {
              return null
            }

            const isPaired =
              crash.cause === 'head' &&
              crash.otherId !== null &&
              crash.otherId < line.playerId

            if (isPaired) {
              return null
            }

            const otherSeat =
              crash.cause === 'head' && crash.otherId !== null
                ? seatOf(crash.otherId)
                : -1

            return (
              <span
                className='stamp'
                data-below={crash.y < 2 || undefined}
                data-flip={crash.x > columns * 0.7 ? 'left' : 'right'}
                key={line.playerId}
                ref={(element) => {
                  nodesOf(line.playerId).stamp = element
                }}
                style={{
                  '--x': ((crash.x + 1) / (columns + 1)).toFixed(4),
                  '--y': ((crash.y + 1) / (rows + 1)).toFixed(4)
                }}
              >
                <Pawn seat={seatOf(line.playerId)} />
                {otherSeat !== -1 && <Pawn seat={otherSeat} />}
                <span className='word'>
                  {translate(`trails.cause.${crash.cause}`)}
                </span>
              </span>
            )
          })}
        </div>
      )}
    </div>
  )
}
