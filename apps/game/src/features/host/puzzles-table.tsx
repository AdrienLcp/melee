import type React from 'react'
import { useRef } from 'react'

import type { PlayerId } from '@melee/protocol/identifiers'
import { PUZZLE_BOARD_COUNT } from '@melee/protocol/puzzles'
import type { PublicPlayer, RoundView } from '@melee/protocol/room'

import { PuzzleSteps } from '@/features/player/puzzle-steps'
import { puzzlesContent } from '@/helpers/round-content'
import { Pawn } from '@/presentation/components/pawn'
import { SlidingBoard } from '@/presentation/components/sliding-board'
import { useRowsTravel } from '@/presentation/components/use-rows-travel'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import './puzzles-table.sass'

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

  if (content.duelBoards !== null) {
    return (
      <section
        aria-label={translate('puzzles.name')}
        className='puzzles-table'
        data-duel
      >
        <p className='rule'>{translate('puzzles.tableRule')}</p>
        <div className='duel'>
          {content.duelBoards.map(({ board, playerId }) => {
            const seat = seats.find((each) => each.playerId === playerId)

            return (
              <figure className='duellist' key={playerId}>
                <figcaption className='duellist-name'>
                  <Pawn seat={seat?.seat ?? 0} />
                  <span className='name'>{seat?.player?.nickname}</span>
                </figcaption>
                <PuzzleSteps cleared={seat?.cleared ?? 0} />
                <div className='duel-board'>
                  {board !== null && (
                    <SlidingBoard
                      aria-label={translate('puzzles.duelBoard', {
                        name: seat?.player?.nickname ?? ''
                      })}
                      board={board}
                    />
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
      <p className='rule'>{translate('puzzles.tableRule')}</p>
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
