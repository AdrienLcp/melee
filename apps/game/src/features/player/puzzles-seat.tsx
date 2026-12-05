import type React from 'react'
import { Fragment, useEffect, useState } from 'react'

import type { PlayerClientMessage } from '@melee/protocol/client-message'
import {
  PUZZLE_BOARD_COUNT,
  type PuzzleKind,
  type PuzzlesRoundContent
} from '@melee/protocol/puzzles'
import type { PlayerRoomView, RoundView } from '@melee/protocol/room'

import type { ClockEstimate } from '@melee/core/time/clock-sync'

import { RoundClock } from '@/features/player/round-clock'
import {
  LINKS_KIT,
  ONE_STROKE_KIT,
  PIPES_KIT,
  type PuzzleKit,
  SLIDING_KIT,
  SLIDING_TILES_KIT,
  TILING_KIT
} from '@/helpers/puzzle-kits'
import { puzzlesContent } from '@/helpers/round-content'
import { Button } from '@/presentation/components/button'
import { CheckIcon } from '@/presentation/components/icons'
import { LinksBoard } from '@/presentation/components/links-board'
import { OneStrokeBoard } from '@/presentation/components/one-stroke-board'
import { PipesBoard } from '@/presentation/components/pipes-board'
import { SlidingBoard } from '@/presentation/components/sliding-board'
import { SlidingTilesBoard } from '@/presentation/components/sliding-tiles-board'
import { TilingBoard } from '@/presentation/components/tiling-board'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import { PuzzleSteps } from './puzzle-steps'

import './puzzles-seat.sass'

/** How long a cleared board's card stays up before the next board is dealt. */
const CLEARED_HOLD_MS = 1800

/** A move as the seat sends it: a slide on sliding blocks, a press on pipes, a piece laid on tiling, a dot on one stroke, a path on links, a cell on sliding tiles. */
export type PuzzleMoveFrame = Extract<
  PlayerClientMessage,
  {
    type:
      | 'puzzles.draw'
      | 'puzzles.link'
      | 'puzzles.place'
      | 'puzzles.shift'
      | 'puzzles.slide'
      | 'puzzles.turn'
  }
>

/** The board in hand as this screen plays it, ahead of the server by the moves in flight. */
type Play<TBoard, TMove> = {
  board: number
  /** Every board this screen stood on since it took this one, the first being where it took it. */
  boards: readonly TBoard[]
  moves: readonly TMove[]
  roundId: string
}

/** A puzzle's rule on the seat's card, and on the wall's. */
export const PUZZLE_RULE_KEYS = {
  links: 'puzzles.rules.links',
  oneStroke: 'puzzles.rules.oneStroke',
  pipes: 'puzzles.rules.pipes',
  slidingBlocks: 'puzzles.rules.slidingBlocks',
  slidingTiles: 'puzzles.rules.slidingTiles',
  tiling: 'puzzles.rules.tiling'
} as const satisfies Record<PuzzleKind, string>

type PuzzlesSeatProps = {
  clock: ClockEstimate | null
  /** `false` from the socket means the frame was never written. */
  onPuzzleMove: (frame: PuzzleMoveFrame) => boolean
  round: RoundView
  /** A seat's view, or a seated console's: the clock reads nothing a seat alone holds. */
  view: Pick<
    PlayerRoomView,
    | 'isHostConnected'
    | 'isPaused'
    | 'phase'
    | 'round'
    | 'roundElapsedMs'
    | 'settings'
  >
}

/**
 * A seat's screen through the three boards: the rule on its card, the three
 * boards as steps beside the clock, the board in hand, and at the foot how
 * many moves it took and a way back to the deal. A move — a slide, a press —
 * is drawn at once and sent; the server's board is taken back only when it is
 * none this screen stood on, which is a move it refused. A solved board — the
 * marked brick out of the door, every pipe full — turns over to a card for a
 * breath, then the next board is dealt in its place; after the third, a card
 * saying so until the bell.
 */
export const PuzzlesSeat: React.FC<PuzzlesSeatProps> = ({
  onPuzzleMove,
  round,
  ...rest
}) => {
  const content = puzzlesContent(round)

  if (content?.puzzle === 'pipes') {
    return (
      <SeatPlay
        {...rest}
        content={content}
        kit={PIPES_KIT}
        onMove={(board, move) =>
          onPuzzleMove({ board, move, roundId: round.id, type: 'puzzles.turn' })
        }
        renderBoard={({ board, isOut, label, onMove }) => (
          <PipesBoard
            aria-label={label}
            board={board}
            isSolved={isOut}
            onTurn={onMove}
          />
        )}
        round={round}
      />
    )
  }

  if (content?.puzzle === 'oneStroke') {
    return (
      <SeatPlay
        {...rest}
        content={content}
        kit={ONE_STROKE_KIT}
        onMove={(board, move) =>
          onPuzzleMove({ board, move, roundId: round.id, type: 'puzzles.draw' })
        }
        renderBoard={({ board, isOut, label, onMoves }) => (
          <OneStrokeBoard
            aria-label={label}
            board={board}
            isSolved={isOut}
            onDraw={onMoves}
          />
        )}
        round={round}
      />
    )
  }

  if (content?.puzzle === 'slidingTiles') {
    return (
      <SeatPlay
        {...rest}
        content={content}
        kit={SLIDING_TILES_KIT}
        onMove={(board, move) =>
          onPuzzleMove({
            board,
            move,
            roundId: round.id,
            type: 'puzzles.shift'
          })
        }
        renderBoard={({ board, isOut, label, onMove }) => (
          <SlidingTilesBoard
            aria-label={label}
            board={board}
            isSolved={isOut}
            onShift={onMove}
          />
        )}
        round={round}
      />
    )
  }

  if (content?.puzzle === 'links') {
    return (
      <SeatPlay
        {...rest}
        content={content}
        kit={LINKS_KIT}
        onMove={(board, move) =>
          onPuzzleMove({ board, move, roundId: round.id, type: 'puzzles.link' })
        }
        renderBoard={({ board, isOut, label, onMove }) => (
          <LinksBoard
            aria-label={label}
            board={board}
            isSolved={isOut}
            onLink={onMove}
          />
        )}
        round={round}
      />
    )
  }

  if (content?.puzzle === 'tiling') {
    return (
      <SeatPlay
        {...rest}
        content={content}
        kit={TILING_KIT}
        onMove={(board, move) =>
          onPuzzleMove({
            board,
            move,
            roundId: round.id,
            type: 'puzzles.place'
          })
        }
        renderBoard={({ board, isOut, label, onMove }) => (
          <TilingBoard
            aria-label={label}
            board={board}
            isSolved={isOut}
            onPlace={onMove}
          />
        )}
        round={round}
      />
    )
  }

  return content === null ? null : (
    <SeatPlay
      {...rest}
      content={content}
      kit={SLIDING_KIT}
      onMove={(board, move) =>
        onPuzzleMove({ board, move, roundId: round.id, type: 'puzzles.slide' })
      }
      renderBoard={({ board, isOut, label, onMove }) => (
        <SlidingBoard
          aria-label={label}
          board={board}
          isOut={isOut}
          onSlide={onMove}
        />
      )}
      round={round}
    />
  )
}

type SeatPlayProps<TBoard, TMove> = Omit<PuzzlesSeatProps, 'onPuzzleMove'> & {
  content: Pick<PuzzlesRoundContent, 'puzzle' | 'seats'> & {
    you: { board: TBoard | null; cleared: number } | null
  }
  kit: PuzzleKit<TBoard, TMove>
  /** Sends one move made on board `board`; `false` when it was never written. */
  onMove: (board: number, move: TMove) => boolean
  renderBoard: (props: {
    board: TBoard
    isOut: boolean
    label: string
    onMove: (move: TMove) => void
    /** Several moves made at once, each applied to the board the one before left. */
    onMoves: (moves: readonly TMove[]) => void
  }) => React.ReactNode
}

const SeatPlay = <TBoard, TMove>({
  clock,
  content,
  kit,
  onMove,
  renderBoard,
  round,
  view
}: SeatPlayProps<TBoard, TMove>): React.ReactNode => {
  const translate = useTranslate()
  const you = content.you
  const [play, setPlay] = useState<Play<TBoard, TMove> | null>(null)
  const [justCleared, setJustCleared] = useState<Play<TBoard, TMove> | null>(
    null
  )

  const served = you?.board ?? null
  const servedIndex = you?.cleared ?? 0
  const isPlayOfServed =
    play !== null && play.roundId === round.id && play.board === servedIndex

  if (
    served !== null &&
    justCleared === null &&
    (!isPlayOfServed || !play.boards.some((board) => kit.isSame(board, served)))
  ) {
    setPlay({
      board: servedIndex,
      boards: [served],
      moves: [],
      roundId: round.id
    })
  }

  useEffect(() => {
    if (justCleared === null) {
      return
    }

    const timer = setTimeout(() => setJustCleared(null), CLEARED_HOLD_MS)

    return () => clearTimeout(timer)
  }, [justCleared])

  if (you === null) {
    return null
  }

  const shown = justCleared ?? (isPlayOfServed ? play : null)
  const board = shown?.boards.at(-1) ?? null
  const isDone = justCleared === null && you.cleared >= PUZZLE_BOARD_COUNT
  const state =
    justCleared !== null
      ? 'cleared'
      : isDone
        ? 'done'
        : board === null
          ? 'dealing'
          : 'play'
  const stepIndex = justCleared === null ? you.cleared : justCleared.board + 1
  const finishedCount = content.seats.filter(
    (seat) => seat.cleared >= PUZZLE_BOARD_COUNT
  ).length

  const moveAll = (made: readonly TMove[]): void => {
    if (shown === null || board === null || justCleared !== null) {
      return
    }

    let moved = shown

    for (const each of made) {
      const last = moved.boards.at(-1)

      if (last === undefined || kit.isSolved(last)) {
        break
      }

      const next = kit.moved({ board: last, move: each })

      if (next === null) {
        break
      }

      moved = {
        ...moved,
        boards: [...moved.boards, next],
        moves: [...moved.moves, each]
      }
      onMove(shown.board, each)
    }

    if (moved === shown) {
      return
    }

    setPlay(moved)

    const end = moved.boards.at(-1)

    if (end !== undefined && kit.isSolved(end)) {
      setJustCleared(moved)
    }
  }

  const move = (made: TMove): void => moveAll([made])

  const restart = (): void => {
    if (shown === null || justCleared !== null || shown.moves.length === 0) {
      return
    }

    const start = shown.boards[0]

    if (start === undefined) {
      return
    }

    for (const undo of kit.undoing({ moves: shown.moves, start })) {
      onMove(shown.board, undo)
    }

    setPlay({ ...shown, boards: [start], moves: [] })
  }

  return (
    <section
      aria-label={translate('puzzles.name')}
      className='player-round puzzles-seat'
      data-puzzle={content.puzzle}
      data-state={state}
    >
      <p className='rule'>{translate(PUZZLE_RULE_KEYS[content.puzzle])}</p>
      <div className='steps-row'>
        <PuzzleSteps cleared={stepIndex} />
        <RoundClock clock={clock} view={view} />
      </div>
      <div className='board-room'>
        <div className='board-holder' inert={state !== 'play'}>
          {board !== null && shown !== null && (
            <Fragment key={`${shown.roundId}-${shown.board}`}>
              {renderBoard({
                board,
                isOut: justCleared !== null,
                label: translate('puzzles.boardOf', {
                  number: shown.board + 1,
                  total: PUZZLE_BOARD_COUNT
                }),
                onMove: move,
                onMoves: moveAll
              })}
            </Fragment>
          )}
        </div>
        <div className='over card' data-over='cleared' role='status'>
          <span className='over-check'>
            <CheckIcon />
          </span>
          <b className='over-title'>
            {translate('puzzles.cleared', {
              number: (justCleared?.board ?? 0) + 1
            })}
          </b>
          <span className='over-detail'>
            {(justCleared?.board ?? 0) + 1 < PUZZLE_BOARD_COUNT
              ? translate('puzzles.clearedNext', {
                  moves: justCleared?.moves.length ?? 0,
                  next: (justCleared?.board ?? 0) + 2
                })
              : translate('puzzles.clearedLast', {
                  moves: justCleared?.moves.length ?? 0
                })}
          </span>
        </div>
        <div className='over card' data-over='done' role='status'>
          <span className='over-check'>
            <CheckIcon />
          </span>
          <b className='over-title'>{translate('puzzles.allCleared')}</b>
          <span className='over-detail'>
            {translate('puzzles.finishedSeats', {
              count: finishedCount,
              total: content.seats.length
            })}
          </span>
        </div>
      </div>
      <div className='foot'>
        <p className='moves'>
          {translate('puzzles.moves', { count: shown?.moves.length ?? 0 })}
        </p>
        <Button
          className='restart'
          isDisabled={state !== 'play' || (shown?.moves.length ?? 0) === 0}
          onPress={restart}
          size='small'
          variant='outlined'
        >
          {translate('puzzles.restart')}
        </Button>
      </div>
    </section>
  )
}
