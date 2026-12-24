import { prefersReducedMotion } from '@adrienlcp/browser'
import type React from 'react'
import {
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState
} from 'react'
import { flushSync } from 'react-dom'

import type { BoardSettings } from '@melee/protocol/board'

import type { PawnId } from '@melee/core/board/board-strategy'
import type { TrackPawn } from '@melee/core/board/track-pawns'
import {
  type TrackShape,
  trackCellOf,
  trackShapeFor
} from '@melee/core/board/track-shape'

import { moveLayout, onLayoutMoved } from '@/infrastructure/browser'
import { caseMarkOf } from '@/presentation/components/case-mark'
import { FinishIcon, StartIcon } from '@/presentation/components/icons'
import { seatsAttribute } from '@/presentation/components/pawn'
import {
  TrackPawnPiece,
  trackPawnSeatsOf,
  useTrackPawnName
} from '@/presentation/components/track-pawn'
import { useLastShown } from '@/presentation/components/use-last-shown'
import { useTrackPresence } from '@/presentation/components/use-track-presence'
import { VisuallyHidden } from '@/presentation/components/visually-hidden'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import './board-track.sass'

/** Past this many on one case, three are drawn and a count stands for the rest. */
const MAX_PAWNS_DRAWN = 4
const PAWNS_BESIDE_COUNT = 3
const STEP_MS = 240
/** Long enough for the answer to land before the pawns set off. */
const WALK_DELAY_MS = 600

type WalkTarget = { id: PawnId; move: number; target: number }

type BoardTrackProps = {
  /** The room's board; `off` sends a track on the screen back out past the edges. */
  board: BoardSettings
  /** The pawns racing — the teams', or every seat's — each on its `board.case`. */
  pawns: readonly TrackPawn[]
}

/**
 * The table's race, printed round the stage like a board game's track: one
 * line along the top while its cases stay readable, else up the left side,
 * across the top and down the right, the bottom left open for the round, else
 * closed along the bottom too (`trackShapeFor`). It fills the wall, or a
 * console's stage beside its panel when no wall is in the room.
 *
 * At a reveal each pawn walks the cases it just won rather than teleporting,
 * which is the moment the room watches. Turned on, the cases come in from the
 * edges they lie along while the stage draws in to make room; turned off, they
 * go back out and the stage spreads again.
 */
export const BoardTrack: React.FC<BoardTrackProps> = ({ board, pawns }) => {
  const translate = useTranslate()
  const pawnName = useTrackPawnName()
  const trackRef = useRef<HTMLDivElement>(null)
  const [length, setLength] = useState(trackLengthOf(board))
  const [isArrivedWithScreen] = useState(board.kind === 'track')
  const shape = useTrackShape({ caseCount: length + 1, trackRef })
  const track = useTrackPresence({
    board,
    isDrawn: shape !== null,
    pawns,
    trackRef
  })
  const shownCases = useWalkedCases(track?.pawns ?? NO_PAWNS)
  const newLength =
    track === null || track.length === length ? null : track.length
  // A track coming or going takes its length with its own motion.
  const isRelaid = newLength !== null && track?.presence === 'standing'

  if (newLength !== null && !isRelaid) {
    setLength(newLength)
  }

  useRelaidLength({
    length: isRelaid ? newLength : null,
    onLaid: setLength
  })

  return (
    <div
      className='board-track'
      data-arrived-with-screen={isArrivedWithScreen || undefined}
      data-presence={track?.presence}
      data-shape={track === null ? undefined : shape?.kind}
      ref={trackRef}
    >
      {track !== null && (
        <VisuallyHidden elementType='ol'>
          {track.pawns.map((pawn) => (
            <li key={pawn.id}>
              {translate('board.standing', {
                case: pawn.board.case,
                length,
                team: pawnName(pawn)
              })}
            </li>
          ))}
        </VisuallyHidden>
      )}
      {track !== null && shape !== null && (
        <div
          aria-hidden='true'
          className='cases'
          style={{
            '--track-columns': shape.columns,
            '--track-rows': shape.rows
          }}
        >
          {casesOf(length).map((caseIndex) => {
            const [column, row] = trackCellOf({ caseIndex, shape })
            const standing = track.pawns.filter(
              (pawn) => shownCases.get(pawn.id) === caseIndex
            )
            const drawn =
              standing.length > MAX_PAWNS_DRAWN
                ? standing.slice(0, PAWNS_BESIDE_COUNT)
                : standing
            const mark = caseMarkOf({ caseIndex, length })

            return (
              <div
                className='case'
                data-mark={mark}
                data-parity={caseIndex % 2 === 0 ? 'even' : 'odd'}
                data-side={sideOf({ column, row, shape })}
                // The finish is one case at every length, so a new length
                // carries it to the course's new end.
                key={mark === 'finish' ? mark : caseIndex}
                style={{
                  '--case-order': caseIndex / length,
                  '--column': column,
                  '--digits': String(caseIndex).length,
                  '--pawn-scale': pawnScaleFor(drawn.length),
                  '--pawns-drawn': drawn.length,
                  '--row': row
                }}
              >
                <span className='number'>
                  {mark === 'start' || mark === 'finish' ? (
                    <TrackEnd end={mark} />
                  ) : (
                    caseIndex
                  )}
                </span>
                <span className='pawns'>
                  {drawn.map((pawn) => (
                    <span
                      className='standing'
                      // Keyed on the case too, so each step is a new element
                      // that hops in rather than one that slides.
                      key={`${pawn.id}:${caseIndex}`}
                    >
                      <TrackPawnPiece pawn={pawn} />
                    </span>
                  ))}
                  <CrowdCount undrawn={standing.slice(drawn.length)} />
                </span>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

/**
 * Lays a new length under a track already standing as one layout move: the
 * cases both lengths share travel to their new cells and the stage to its new
 * gutters, rather than the whole course being redrawn at once. `null` while
 * there is nothing to move.
 */
const useRelaidLength = ({
  length,
  onLaid
}: {
  length: number | null
  onLaid: (length: number) => void
}): void => {
  useEffect(() => {
    if (length === null) {
      return
    }

    let isCurrent = true

    // React refuses a `flushSync` while it is still running effects, and the
    // move needs one; the microtask runs once they are done.
    queueMicrotask(() => {
      if (isCurrent) {
        moveLayout(() => {
          flushSync(() => {
            onLaid(length)
          })
        }, 'board-relaid')
      }
    })

    return () => {
      isCurrent = false
    }
  }, [length, onLaid])
}

/**
 * The track's shape in the box it fills, re-measured as the box changes. The
 * smaller side of a case is published on the root element, where the page's
 * gutters and the fixed menu read it to keep clear of the track.
 */
const useTrackShape = ({
  caseCount,
  trackRef
}: {
  caseCount: number
  trackRef: React.RefObject<HTMLDivElement | null>
}): TrackShape | null => {
  const [shape, setShape] = useState<TrackShape | null>(null)

  useLayoutEffect(() => {
    const track = trackRef.current

    if (track === null) {
      return
    }

    const root = document.documentElement.style

    const measure = () => {
      const { clientHeight: height, clientWidth: width } = track

      if (height === 0 || width === 0) {
        setShape(null)

        return
      }

      const next = trackShapeFor({
        bandSide: Number.parseFloat(
          getComputedStyle(document.documentElement).getPropertyValue(
            '--board-band-wanted'
          )
        ),
        caseCount,
        height,
        width
      })

      root.setProperty(
        '--board-case',
        `${Math.min(next.cellWidth, next.cellHeight)}px`
      )
      setShape((current) =>
        current?.kind === next.kind &&
        current.columns === next.columns &&
        current.rows === next.rows
          ? current
          : next
      )
    }

    const observer = new ResizeObserver(measure)
    const stopFollowingMoves = onLayoutMoved(() => {
      flushSync(measure)
    })

    measure()
    observer.observe(track)

    return () => {
      observer.disconnect()
      stopFollowingMoves()
      root.removeProperty('--board-case')
    }
  }, [caseCount, trackRef])

  return shape
}

/**
 * The case each pawn is drawn on. A pawn the round has just moved
 * starts back where it stood and steps a case at a time to its new one; a
 * correction after that walks from wherever it is drawn. Under reduced motion
 * every pawn is simply where it stands.
 */
const useWalkedCases = (
  pawns: readonly TrackPawn[]
): ReadonlyMap<PawnId, number> => {
  const [shown, setShown] = useState<ReadonlyMap<PawnId, number>>(
    () => new Map(pawns.map((pawn) => [pawn.id, pawn.board.case]))
  )
  const seenMoves = useRef<ReadonlyMap<PawnId, number>>(new Map())
  const targets = pawns.map((pawn) => ({
    id: pawn.id,
    move: pawn.board.move,
    target: pawn.board.case
  }))
  const signature = targets
    .map(({ id, move, target }) => `${id}:${target}:${move}`)
    .join(',')

  const startWalk = useEffectEvent(() => {
    const isFreshMove = ({ id, move }: WalkTarget) =>
      move > 0 && (seenMoves.current.get(id) ?? 0) === 0

    const isReduced = prefersReducedMotion()
    const startOf = (
      entry: WalkTarget,
      current: ReadonlyMap<PawnId, number>
    ) => {
      if (isReduced) {
        return entry.target
      }

      return isFreshMove(entry)
        ? entry.target - entry.move
        : (current.get(entry.id) ?? entry.target)
    }

    setShown(
      (current) =>
        new Map(targets.map((entry) => [entry.id, startOf(entry, current)]))
    )
    seenMoves.current = new Map(targets.map(({ id, move }) => [id, move]))

    return targets
  })

  // Re-armed on what the pawns must reach, not on every snapshot: a frame
  // that moved nobody must not restart a walk under way.
  useEffect(() => {
    const walkTargets = startWalk()

    if (prefersReducedMotion() || signature === '') {
      return
    }

    let interval: ReturnType<typeof setInterval> | undefined
    const delay = setTimeout(() => {
      interval = setInterval(() => {
        setShown((current) => stepTowards({ current, targets: walkTargets }))
      }, STEP_MS)
    }, WALK_DELAY_MS)

    return () => {
      clearTimeout(delay)
      clearInterval(interval)
    }
  }, [signature])

  return shown
}

/** One case nearer every target, the same map back once all have arrived. */
const stepTowards = ({
  current,
  targets
}: {
  current: ReadonlyMap<PawnId, number>
  targets: readonly WalkTarget[]
}): ReadonlyMap<PawnId, number> => {
  const hasArrived = targets.every(
    ({ id, target }) => current.get(id) === target
  )

  if (hasArrived) {
    return current
  }

  return new Map(
    targets.map(({ id, target }) => {
      const at = current.get(id) ?? target

      return [id, at + Math.sign(target - at)]
    })
  )
}

/**
 * A pawn's width as a share of the band, the size it is drawn at where the
 * case leaves its number room for it: the stylesheet shrinks it further where
 * it would reach the number.
 */
const pawnScaleFor = (drawn: number): number => {
  if (drawn <= 1) {
    return 0.6
  }

  if (drawn === 2) {
    return 0.5
  }

  return 0.44
}

/** The edge of the screen a case lies along, which it comes in from and goes back out past. */
const sideOf = ({
  column,
  row,
  shape
}: {
  column: number
  row: number
  shape: TrackShape
}): 'bottom' | 'left' | 'right' | 'top' => {
  if (shape.kind === 'line' || row === 1) {
    return 'top'
  }

  if (column === 1) {
    return 'left'
  }

  if (column === shape.columns) {
    return 'right'
  }

  return 'bottom'
}

const NO_PAWNS: readonly TrackPawn[] = []

const trackLengthOf = (board: BoardSettings): number =>
  board.kind === 'track' ? board.length : 0

type TrackEndKind = 'finish' | 'start'

const END_GLYPHS = { finish: FinishIcon, start: StartIcon } as const

/**
 * The start or the finish spelled out, and in a glyph where the case is too
 * narrow for the word, which the stylesheet then hides but keeps.
 */
const TrackEnd: React.FC<{ end: TrackEndKind }> = ({ end }) => {
  const translate = useTranslate()
  const Glyph = END_GLYPHS[end]

  return (
    <>
      <span className='word'>{translate(`board.${end}`)}</span>
      <Glyph className='glyph' />
    </>
  )
}

/**
 * The crowd past three on one case, kept mounted on every case so it opens
 * over the pawns and closes on the last figure it said.
 */
const CrowdCount: React.FC<{
  /** The pawns on the case that it stands for. */
  undrawn: readonly TrackPawn[]
}> = ({ undrawn }) => {
  const translate = useTranslate()
  const count = undrawn.length
  const shownCount = useLastShown(count > 0 ? count : null)

  return (
    <span
      className='crowd'
      data-open={count > 0 || undefined}
      data-seats={seatsAttribute(trackPawnSeatsOf(undrawn))}
    >
      <span className='more'>
        {shownCount !== null && translate('board.more', { count: shownCount })}
      </span>
    </span>
  )
}

const casesOf = (length: number): number[] =>
  Array.from({ length: length + 1 }, (_, caseIndex) => caseIndex)
