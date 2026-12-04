import type React from 'react'
import { useEffect, useState } from 'react'

import { PUZZLE_BOARD_COUNT } from '@melee/protocol/puzzles'
import type { PlayerRoomView, RoundView } from '@melee/protocol/room'
import type {
  SlidingBoard as SlidingBoardShape,
  SlidingMove
} from '@melee/protocol/sliding-blocks'

import { isSolved, slid } from '@melee/core/puzzles/sliding-blocks/board'
import type { ClockEstimate } from '@melee/core/time/clock-sync'

import { RoundClock } from '@/features/player/round-clock'
import { puzzlesContent } from '@/helpers/round-content'
import { isSameBoard, undoneMove } from '@/helpers/sliding-play'
import { Button } from '@/presentation/components/button'
import { CheckIcon } from '@/presentation/components/icons'
import { SlidingBoard } from '@/presentation/components/sliding-board'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import { PuzzleSteps } from './puzzle-steps'

import './puzzles-seat.sass'

/** How long a cleared board's card stays up before the next board is dealt. */
const CLEARED_HOLD_MS = 1800

export type PuzzleSlide = {
  board: number
  move: SlidingMove
  roundId: string
}

/** The board in hand as this screen plays it, ahead of the server by the slides in flight. */
type Play = {
  board: number
  /** Every board this screen stood on since it took this one, the first being where it took it. */
  boards: readonly SlidingBoardShape[]
  moves: readonly SlidingMove[]
  roundId: string
}

type PuzzlesSeatProps = {
  clock: ClockEstimate | null
  /** `false` from the socket means the frame was never written. */
  onSlide: (slide: PuzzleSlide) => boolean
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
 * many moves it took and a way back to the deal. A slide is drawn at once and
 * sent; the server's board is taken back only when it is none this screen
 * stood on, which is a slide it refused. The marked brick leaving through the
 * door turns the board over to a card for a breath, then the next board is
 * dealt in its place; after the third, a card saying so until the bell.
 */
export const PuzzlesSeat: React.FC<PuzzlesSeatProps> = ({
  clock,
  onSlide,
  round,
  view
}) => {
  const translate = useTranslate()
  const content = puzzlesContent(round)
  const you = content?.you ?? null
  const [play, setPlay] = useState<Play | null>(null)
  const [justCleared, setJustCleared] = useState<Play | null>(null)

  const served = you?.board ?? null
  const servedIndex = you?.cleared ?? 0
  const isPlayOfServed =
    play !== null && play.roundId === round.id && play.board === servedIndex

  if (
    served !== null &&
    justCleared === null &&
    (!isPlayOfServed ||
      !play.boards.some((board) => isSameBoard({ one: board, other: served })))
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

  if (content === null || you === null) {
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

  const slide = (move: SlidingMove): void => {
    if (shown === null || board === null || justCleared !== null) {
      return
    }

    const next = slid({ board, move })

    if (next === null) {
      return
    }

    const moved: Play = {
      ...shown,
      boards: [...shown.boards, next],
      moves: [...shown.moves, move]
    }

    setPlay(moved)
    onSlide({ board: shown.board, move, roundId: round.id })

    if (isSolved(next)) {
      setJustCleared(moved)
    }
  }

  const restart = (): void => {
    if (shown === null || justCleared !== null || shown.moves.length === 0) {
      return
    }

    for (const move of shown.moves.toReversed()) {
      onSlide({ board: shown.board, move: undoneMove(move), roundId: round.id })
    }

    const dealt = shown.boards[0]

    if (dealt !== undefined) {
      setPlay({ ...shown, boards: [dealt], moves: [] })
    }
  }

  return (
    <section
      aria-label={translate('puzzles.name')}
      className='player-round puzzles-seat'
      data-state={state}
    >
      <p className='rule'>{translate('puzzles.rule')}</p>
      <div className='steps-row'>
        <PuzzleSteps cleared={stepIndex} />
        <RoundClock clock={clock} view={view} />
      </div>
      <div className='board-room'>
        <div className='board-holder' inert={state !== 'play'}>
          {board !== null && shown !== null && (
            <SlidingBoard
              aria-label={translate('puzzles.boardOf', {
                number: shown.board + 1,
                total: PUZZLE_BOARD_COUNT
              })}
              board={board}
              isOut={justCleared !== null}
              key={`${shown.roundId}-${shown.board}`}
              onSlide={slide}
            />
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
