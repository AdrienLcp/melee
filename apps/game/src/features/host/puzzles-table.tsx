import type React from 'react'
import { useRef } from 'react'

import type { PlayerId } from '@melee/protocol/identifiers'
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

import { PuzzleSteps } from '@/features/player/puzzle-steps'
import { puzzlesContent } from '@/helpers/round-content'
import { LinksBoard } from '@/presentation/components/links-board'
import { OneStrokeBoard } from '@/presentation/components/one-stroke-board'
import { Pawn } from '@/presentation/components/pawn'
import { PipesBoard } from '@/presentation/components/pipes-board'
import { SlidingBoard } from '@/presentation/components/sliding-board'
import { SlidingTilesBoard } from '@/presentation/components/sliding-tiles-board'
import { TilingBoard } from '@/presentation/components/tiling-board'
import { useRowsTravel } from '@/presentation/components/use-rows-travel'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import './puzzles-table.sass'

/** A puzzle's rule as the room reads it, the whole table at once. */
const TABLE_RULE_KEYS = {
  links: 'puzzles.tableRules.links',
  oneStroke: 'puzzles.tableRules.oneStroke',
  pipes: 'puzzles.tableRules.pipes',
  slidingBlocks: 'puzzles.tableRules.slidingBlocks',
  slidingTiles: 'puzzles.tableRules.slidingTiles',
  tiling: 'puzzles.tableRules.tiling'
} as const satisfies Record<PuzzleKind, string>

type DuelBoard = {
  board:
    | { board: LinksBoardShape; puzzle: 'links' }
    | { board: OneStrokeBoardShape; puzzle: 'oneStroke' }
    | { board: PipesBoardShape; puzzle: 'pipes' }
    | { board: SlidingBoardShape; puzzle: 'slidingBlocks' }
    | { board: SlidingTilesBoardShape; puzzle: 'slidingTiles' }
    | { board: TilingBoardShape; puzzle: 'tiling' }
    | null
  playerId: PlayerId
}

/** A duel's two boards, each told which puzzle it is; `null` when everyone plays. */
const duelBoardsOf = (content: PuzzlesRoundContent): DuelBoard[] | null => {
  if (content.puzzle === 'slidingTiles') {
    return (
      content.duelBoards?.map(({ board, playerId }) => ({
        board: board === null ? null : { board, puzzle: content.puzzle },
        playerId
      })) ?? null
    )
  }

  if (content.puzzle === 'tiling') {
    return (
      content.duelBoards?.map(({ board, playerId }) => ({
        board: board === null ? null : { board, puzzle: content.puzzle },
        playerId
      })) ?? null
    )
  }

  if (content.puzzle === 'links') {
    return (
      content.duelBoards?.map(({ board, playerId }) => ({
        board: board === null ? null : { board, puzzle: content.puzzle },
        playerId
      })) ?? null
    )
  }

  if (content.puzzle === 'oneStroke') {
    return (
      content.duelBoards?.map(({ board, playerId }) => ({
        board: board === null ? null : { board, puzzle: content.puzzle },
        playerId
      })) ?? null
    )
  }

  if (content.puzzle === 'pipes') {
    return (
      content.duelBoards?.map(({ board, playerId }) => ({
        board: board === null ? null : { board, puzzle: content.puzzle },
        playerId
      })) ?? null
    )
  }

  return (
    content.duelBoards?.map(({ board, playerId }) => ({
      board: board === null ? null : { board, puzzle: content.puzzle },
      playerId
    })) ?? null
  )
}

const STEPS = Array.from({ length: PUZZLE_BOARD_COUNT }, (_, step) => step)

/** How many columns the seats take for so many rows. */
const columnsOf = (seats: number): number => {
  if (seats > 16) {
    return 3
  }

  return seats > 6 ? 2 : 1
}

type PuzzlesTableProps = {
  players: readonly PublicPlayer[]
  round: RoundView
  /** The seat this screen plays for, underlined; `null` on a wall. */
  youId: PlayerId | null
}

/**
 * The room's view of the boards: a row a seat, its three boards as steps —
 * the one in hand lifted, a cleared one green — and never a board, a board
 * being its own solution read aloud across the room. A seat that clears all
 * three turns into a printed card, and the rows rank themselves by how far
 * each seat got, travelling past one another as they do. A duel is the one
 * round the room watches the boards themselves, both of them live.
 */
export const PuzzlesTable: React.FC<PuzzlesTableProps> = ({
  players,
  round,
  youId
}) => {
  const translate = useTranslate()
  const list = useRef<HTMLOListElement>(null)
  const content = puzzlesContent(round)
  const seats = (content?.seats ?? [])
    .map((each) => ({
      ...each,
      player: players.find((player) => player.id === each.playerId),
      seat: players.findIndex((player) => player.id === each.playerId)
    }))
    .filter((each) => each.player !== undefined)
    .toSorted(
      (one, other) => other.cleared - one.cleared || one.seat - other.seat
    )

  useRowsTravel({
    list,
    order: seats.map((each) => each.playerId).join(' '),
    pace: 'reorder'
  })

  if (content === null) {
    return null
  }

  const duellists = duelBoardsOf(content)

  if (duellists !== null) {
    return (
      <section
        aria-label={translate('puzzles.name')}
        className='puzzles-table'
        data-duel
      >
        <p className='rule'>{translate(TABLE_RULE_KEYS[content.puzzle])}</p>
        <div className='duel'>
          {duellists.map(({ board, playerId }) => {
            const seat = seats.find((each) => each.playerId === playerId)
            const label = translate('puzzles.duelBoard', {
              name: seat?.player?.nickname ?? ''
            })

            return (
              <figure className='duellist' key={playerId}>
                <figcaption className='duellist-name'>
                  <Pawn seat={seat?.seat ?? 0} />
                  <span className='name'>{seat?.player?.nickname}</span>
                </figcaption>
                <PuzzleSteps cleared={seat?.cleared ?? 0} />
                <div className='duel-board'>
                  {board?.puzzle === 'pipes' && (
                    <PipesBoard aria-label={label} board={board.board} />
                  )}
                  {board?.puzzle === 'links' && (
                    <LinksBoard aria-label={label} board={board.board} />
                  )}
                  {board?.puzzle === 'oneStroke' && (
                    <OneStrokeBoard aria-label={label} board={board.board} />
                  )}
                  {board?.puzzle === 'tiling' && (
                    <TilingBoard aria-label={label} board={board.board} />
                  )}
                  {board?.puzzle === 'slidingTiles' && (
                    <SlidingTilesBoard aria-label={label} board={board.board} />
                  )}
                  {board?.puzzle === 'slidingBlocks' && (
                    <SlidingBoard aria-label={label} board={board.board} />
                  )}
                </div>
              </figure>
            )
          })}
        </div>
      </section>
    )
  }

  const columns = columnsOf(seats.length)

  return (
    <section
      aria-label={translate('puzzles.name')}
      className='puzzles-table'
      style={{
        '--columns': columns,
        '--rows': Math.max(1, Math.ceil(seats.length / columns))
      }}
    >
      <p className='rule'>{translate(TABLE_RULE_KEYS[content.puzzle])}</p>
      <ol className='race' ref={list}>
        {seats.map(({ cleared, player, playerId, seat }) => (
          <li
            className='race-row'
            data-finished={cleared >= PUZZLE_BOARD_COUNT || undefined}
            data-key={playerId}
            data-you={playerId === youId || undefined}
            key={playerId}
          >
            <Pawn seat={seat} />
            <span className='name'>{player?.nickname}</span>
            <span
              aria-label={translate('puzzles.seatCleared', {
                count: cleared,
                total: PUZZLE_BOARD_COUNT
              })}
              className='race-steps'
              role='img'
            >
              {STEPS.map((step) => (
                <i
                  className='race-step'
                  data-state={
                    step < cleared ? 'done' : step === cleared ? 'now' : 'later'
                  }
                  key={step}
                >
                  {step + 1}
                </i>
              ))}
            </span>
          </li>
        ))}
      </ol>
    </section>
  )
}
