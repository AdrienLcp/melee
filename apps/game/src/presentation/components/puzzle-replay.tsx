import type React from 'react'
import { useEffect, useState } from 'react'

import type { PipesBoard as PipesBoardShape } from '@melee/protocol/pipes'
import type { PuzzleKind, PuzzlesRoundContent } from '@melee/protocol/puzzles'
import type { SlidingBoard as SlidingBoardShape } from '@melee/protocol/sliding-blocks'
import type { SlidingTilesBoard as SlidingTilesBoardShape } from '@melee/protocol/sliding-tiles'
import type { TilingBoard as TilingBoardShape } from '@melee/protocol/tiling'

import {
  boardsAlong,
  PIPES_KIT,
  SLIDING_KIT,
  SLIDING_TILES_KIT,
  TILING_KIT
} from '@/helpers/puzzle-kits'
import { PipesBoard } from '@/presentation/components/pipes-board'
import { SlidingBoard } from '@/presentation/components/sliding-board'
import { SlidingTilesBoard } from '@/presentation/components/sliding-tiles-board'
import { TilingBoard } from '@/presentation/components/tiling-board'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import './puzzle-replay.sass'

/** How long each move of the replay stands before the next. */
const REPLAY_STEP_MS = 900

/** How long the solved board stays before the replay starts over. */
const REPLAY_REST_MS = 2600

/** How the replay counts its beats: a move, a tile, a piece. */
const REPLAY_COUNT_KEYS = {
  pipes: 'puzzles.replayTileCount',
  slidingBlocks: 'puzzles.replayCount',
  slidingTiles: 'puzzles.replayCount',
  tiling: 'puzzles.replayPieceCount'
} as const satisfies Record<PuzzleKind, string>

/** One beat of the replay: the board as it stands, the piece just moved lifted. */
type ReplayStep =
  | { board: PipesBoardShape; lifted: number | null; puzzle: 'pipes' }
  | { board: SlidingBoardShape; lifted: number | null; puzzle: 'slidingBlocks' }
  | {
      board: SlidingTilesBoardShape
      lifted: number | null
      puzzle: 'slidingTiles'
    }
  | { board: TilingBoardShape; lifted: number | null; puzzle: 'tiling' }

/**
 * The replay a beat at a time: a slide a beat, and a tile turned to its place
 * a beat however many presses it took — a hard pipes board is sixty presses,
 * a minute of replay at one a beat.
 */
const replayStepsOf = (content: PuzzlesRoundContent): ReplayStep[] => {
  if (content.puzzle === 'pipes' && content.replay !== null) {
    const { board, way } = content.replay
    const boards = boardsAlong({ board, kit: PIPES_KIT, way })

    return boards.flatMap((shown, index) => {
      const move = way[index - 1]

      return index > 0 && way[index]?.tile === move?.tile
        ? []
        : [
            {
              board: shown,
              lifted: move?.tile ?? null,
              puzzle: 'pipes' as const
            }
          ]
    })
  }

  if (content.puzzle === 'tiling' && content.replay !== null) {
    const { board, way } = content.replay

    return boardsAlong({ board, kit: TILING_KIT, way }).map((shown, index) => ({
      board: shown,
      lifted: way[index - 1]?.piece ?? null,
      puzzle: 'tiling' as const
    }))
  }

  if (content.puzzle === 'slidingTiles' && content.replay !== null) {
    const { board, way } = content.replay
    const boards = boardsAlong({ board, kit: SLIDING_TILES_KIT, way })

    return boards.map((shown, index) => {
      const cell = way[index - 1]?.cell

      return {
        board: shown,
        lifted:
          cell === undefined ? null : (boards[index - 1]?.tiles[cell] ?? null),
        puzzle: 'slidingTiles' as const
      }
    })
  }

  if (content.puzzle === 'slidingBlocks' && content.replay !== null) {
    const { board, way } = content.replay

    return boardsAlong({ board, kit: SLIDING_KIT, way }).map(
      (shown, index) => ({
        board: shown,
        lifted: way[index - 1]?.block ?? null,
        puzzle: 'slidingBlocks' as const
      })
    )
  }

  return []
}

type PuzzleReplayProps = {
  content: PuzzlesRoundContent
}

/**
 * A board of the round replayed by its shortest way, a beat at a time, the
 * board solved before it starts over — the board the reader was stuck on, or
 * the one the table was, so the room sees at last the way it was looking for.
 */
export const PuzzleReplay: React.FC<PuzzleReplayProps> = ({ content }) => {
  const translate = useTranslate()
  const steps = replayStepsOf(content)
  const total = steps.length - 1
  const [step, setStep] = useState(0)

  useEffect(() => {
    if (total <= 0) {
      return
    }

    const timer = setTimeout(
      () => setStep((current) => (current >= total ? 0 : current + 1)),
      step >= total ? REPLAY_REST_MS : REPLAY_STEP_MS
    )

    return () => clearTimeout(timer)
  }, [step, total])

  const shownStep = Math.min(step, total)
  const shown = steps[shownStep]

  if (shown === undefined || content.replay === null) {
    return null
  }

  const replayLabel = translate('puzzles.replayTitle', {
    number: content.replay.at + 1
  })
  const isOut = shownStep === total && total > 0

  return (
    <figure className='puzzle-replay'>
      <figcaption className='replay-title'>{replayLabel}</figcaption>
      <div className='replay-board'>
        {shown.puzzle === 'pipes' && (
          <PipesBoard
            aria-label={replayLabel}
            board={shown.board}
            isSolved={isOut}
            lifted={shown.lifted}
          />
        )}
        {shown.puzzle === 'tiling' && (
          <TilingBoard
            aria-label={replayLabel}
            board={shown.board}
            isSolved={isOut}
            lifted={shown.lifted}
          />
        )}
        {shown.puzzle === 'slidingTiles' && (
          <SlidingTilesBoard
            aria-label={replayLabel}
            board={shown.board}
            isSolved={isOut}
            lifted={shown.lifted}
          />
        )}
        {shown.puzzle === 'slidingBlocks' && (
          <SlidingBoard
            aria-label={replayLabel}
            board={shown.board}
            isOut={isOut}
            lifted={shown.lifted}
          />
        )}
      </div>
      <p className='replay-count'>
        {translate(REPLAY_COUNT_KEYS[shown.puzzle], {
          step: shownStep,
          total
        })}
      </p>
    </figure>
  )
}
