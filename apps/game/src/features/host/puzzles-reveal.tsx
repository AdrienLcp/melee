import type React from 'react'
import { useEffect, useState } from 'react'

import type { LinksBoard as LinksBoardShape } from '@melee/protocol/links'
import type { OneStrokeBoard as OneStrokeBoardShape } from '@melee/protocol/one-stroke'
import type { PipesBoard as PipesBoardShape } from '@melee/protocol/pipes'
import {
  PUZZLE_BOARD_COUNT,
  type PuzzleKind,
  type PuzzlesRoundContent
} from '@melee/protocol/puzzles'
import type { PublicPlayer, RoundView } from '@melee/protocol/room'
import type { SlidingBoard as SlidingBoardShape } from '@melee/protocol/sliding-blocks'
import type { SlidingTilesBoard as SlidingTilesBoardShape } from '@melee/protocol/sliding-tiles'
import type { TilingBoard as TilingBoardShape } from '@melee/protocol/tiling'

import {
  boardsAlong,
  LINKS_KIT,
  ONE_STROKE_KIT,
  PIPES_KIT,
  SLIDING_KIT,
  SLIDING_TILES_KIT,
  TILING_KIT
} from '@/helpers/puzzle-kits'
import { boardPaysOf, boardsVerdictOf } from '@/helpers/puzzle-pay'
import { puzzlesContent } from '@/helpers/round-content'
import { shownPoints } from '@/helpers/shown-points'
import { LinksBoard } from '@/presentation/components/links-board'
import { OneStrokeBoard } from '@/presentation/components/one-stroke-board'
import { Pawn } from '@/presentation/components/pawn'
import { PipesBoard } from '@/presentation/components/pipes-board'
import { SlidingBoard } from '@/presentation/components/sliding-board'
import { SlidingTilesBoard } from '@/presentation/components/sliding-tiles-board'
import { TilingBoard } from '@/presentation/components/tiling-board'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import './puzzles-reveal.sass'

/** How long each move of the replay stands before the next. */
const REPLAY_STEP_MS = 900

/** How long the solved board stays before the replay starts over. */
const REPLAY_REST_MS = 2600

/** Past this many seats the pay list takes two columns and its steps lose their figures. */
const MOST_PAY_ROWS_FIGURED = 8

/** How the replay counts its beats: a move, a tile, a piece, a pair. */
const REPLAY_COUNT_KEYS = {
  links: 'puzzles.replayPairCount',
  oneStroke: 'puzzles.replayCount',
  pipes: 'puzzles.replayTileCount',
  slidingBlocks: 'puzzles.replayCount',
  slidingTiles: 'puzzles.replayCount',
  tiling: 'puzzles.replayPieceCount'
} as const satisfies Record<PuzzleKind, string>

/** One beat of the replay: the board as it stands, the piece just moved lifted. */
type ReplayStep =
  | { board: LinksBoardShape; lifted: number | null; puzzle: 'links' }
  | { board: OneStrokeBoardShape; lifted: number | null; puzzle: 'oneStroke' }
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

  if (content.puzzle === 'links' && content.replay !== null) {
    const { board, way } = content.replay

    return boardsAlong({ board, kit: LINKS_KIT, way }).map((shown, index) => ({
      board: shown,
      lifted: way[index - 1]?.pair ?? null,
      puzzle: 'links' as const
    }))
  }

  if (content.puzzle === 'oneStroke' && content.replay !== null) {
    const { board, way } = content.replay

    return boardsAlong({ board, kit: ONE_STROKE_KIT, way }).map(
      (shown, index) => ({
        board: shown,
        lifted: way[index - 1]?.to ?? null,
        puzzle: 'oneStroke' as const
      })
    )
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

type PuzzlesRevealProps = {
  players: readonly PublicPlayer[]
  round: RoundView
}

/**
 * The round's last board replayed by its shortest way, a beat at a time, the
 * board solved before it starts over — the table sees at last the way it was
 * looking for. Beside it, each seat's three
 * boards filled as far as they paid: whole for a cleared one, as far as the
 * way covered for the one in hand at the bell.
 */
export const PuzzlesReveal: React.FC<PuzzlesRevealProps> = ({
  players,
  round
}) => {
  const translate = useTranslate()
  const content = puzzlesContent(round)
  const steps = content === null ? [] : replayStepsOf(content)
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

  if (content === null) {
    return null
  }

  const ranked = round.awards
    .flatMap((award) => {
      const verdict = boardsVerdictOf(award.verdict)
      const seat = players.findIndex((player) => player.id === award.playerId)
      const player = players[seat]

      return verdict === null || player === undefined
        ? []
        : [
            {
              award,
              pays: boardPaysOf({
                answerPaid: award.points - award.speedBonus,
                verdict
              }),
              player,
              seat
            }
          ]
    })
    .toSorted((one, other) => other.award.points - one.award.points)
  const isCompact = ranked.length > MOST_PAY_ROWS_FIGURED
  const payColumns = isCompact ? 2 : 1
  const shownStep = Math.min(step, total)
  const shown = steps[shownStep]
  const replayLabel = translate('puzzles.replayTitle', {
    number: PUZZLE_BOARD_COUNT
  })
  const isOut = shownStep === total && total > 0

  return (
    <div
      className='puzzles-reveal'
      data-compact={isCompact || undefined}
      style={{
        '--pay-columns': payColumns,
        '--pay-rows': Math.max(1, Math.ceil(ranked.length / payColumns))
      }}
    >
      {shown !== undefined && (
        <figure className='replay'>
          <figcaption className='replay-title'>
            {translate('puzzles.replayTitle', { number: PUZZLE_BOARD_COUNT })}
          </figcaption>
          <div className='replay-board'>
            {shown.puzzle === 'pipes' && (
              <PipesBoard
                aria-label={replayLabel}
                board={shown.board}
                isSolved={isOut}
                lifted={shown.lifted}
              />
            )}
            {shown.puzzle === 'links' && (
              <LinksBoard
                aria-label={replayLabel}
                board={shown.board}
                isSolved={isOut}
                lifted={shown.lifted}
              />
            )}
            {shown.puzzle === 'oneStroke' && (
              <OneStrokeBoard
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
      )}
      <div className='pay-side'>
        <p className='legend'>{translate('puzzles.payLegend')}</p>
        <ol className='pay'>
          {ranked.map(({ award, pays, player, seat }, order) => (
            <li
              className='pay-row'
              key={player.id}
              style={{ '--order': order }}
            >
              <Pawn seat={seat} />
              <span className='name'>{player.nickname}</span>
              <span className='pay-boards'>
                {pays.map((pay) => (
                  <i
                    className='pay-board'
                    data-state={pay.state}
                    key={pay.board}
                    style={{ '--fill': pay.fill }}
                  >
                    <b>{pay.points}</b>
                  </i>
                ))}
              </span>
              <b className='paid'>{shownPoints(award.points)}</b>
            </li>
          ))}
        </ol>
      </div>
    </div>
  )
}
