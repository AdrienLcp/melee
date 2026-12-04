import type React from 'react'
import { useEffect, useState } from 'react'

import { PUZZLE_BOARD_COUNT } from '@melee/protocol/puzzles'
import type { PublicPlayer, RoundView } from '@melee/protocol/room'

import { boardPaysOf, boardsAlong, boardsVerdictOf } from '@/helpers/puzzle-pay'
import { puzzlesContent } from '@/helpers/round-content'
import { shownPoints } from '@/helpers/shown-points'
import { Pawn } from '@/presentation/components/pawn'
import { SlidingBoard } from '@/presentation/components/sliding-board'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import './puzzles-reveal.sass'

/** How long each move of the replay stands before the next. */
const REPLAY_STEP_MS = 900

/** How long the solved board stays before the replay starts over. */
const REPLAY_REST_MS = 2600

/** Past this many seats the pay list takes two columns and its steps lose their figures. */
const MOST_PAY_ROWS_FIGURED = 8

type PuzzlesRevealProps = {
  players: readonly PublicPlayer[]
  round: RoundView
}

/**
 * The round's last board replayed by its shortest way, a move a beat, the
 * marked brick leaving through the door before it starts over — the table
 * sees at last the way out it was looking for. Beside it, each seat's three
 * boards filled as far as they paid: whole for a cleared one, as far as the
 * way covered for the one in hand at the bell.
 */
export const PuzzlesReveal: React.FC<PuzzlesRevealProps> = ({
  players,
  round
}) => {
  const translate = useTranslate()
  const content = puzzlesContent(round)
  const replay = content?.replay ?? null
  const boards = replay === null ? [] : boardsAlong(replay)
  const total = boards.length - 1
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
  const board = boards[shownStep]
  const lastMove = shownStep > 0 ? replay?.way[shownStep - 1] : undefined

  return (
    <div
      className='puzzles-reveal'
      data-compact={isCompact || undefined}
      style={{
        '--pay-columns': payColumns,
        '--pay-rows': Math.max(1, Math.ceil(ranked.length / payColumns))
      }}
    >
      {board !== undefined && (
        <figure className='replay'>
          <figcaption className='replay-title'>
            {translate('puzzles.replayTitle', { number: PUZZLE_BOARD_COUNT })}
          </figcaption>
          <div className='replay-board'>
            <SlidingBoard
              aria-label={translate('puzzles.replayTitle', {
                number: PUZZLE_BOARD_COUNT
              })}
              board={board}
              isOut={shownStep === total && total > 0}
              lifted={lastMove?.block ?? null}
            />
          </div>
          <p className='replay-count'>
            {translate('puzzles.replayCount', { step: shownStep, total })}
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
