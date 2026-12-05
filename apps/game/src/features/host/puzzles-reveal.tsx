import type React from 'react'

import type { PublicPlayer, RoundView } from '@melee/protocol/room'

import { boardPaysOf, boardsVerdictOf } from '@/helpers/puzzle-pay'
import { puzzlesContent } from '@/helpers/round-content'
import { shownPoints } from '@/helpers/shown-points'
import { Pawn } from '@/presentation/components/pawn'
import { PuzzleReplay } from '@/presentation/components/puzzle-replay'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import './puzzles-reveal.sass'

/** Past this many seats the pay list takes two columns and its steps lose their figures. */
const MOST_PAY_ROWS_FIGURED = 8

type PuzzlesRevealProps = {
  players: readonly PublicPlayer[]
  round: RoundView
}

/**
 * The board the table was stuck on replayed by its shortest way
 * (`PuzzleReplay`). Beside it, each seat's three boards filled as far as they paid: whole for a cleared one, as far as the
 * way covered for the one in hand at the bell.
 */
export const PuzzlesReveal: React.FC<PuzzlesRevealProps> = ({
  players,
  round
}) => {
  const translate = useTranslate()
  const content = puzzlesContent(round)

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

  return (
    <div
      className='puzzles-reveal'
      data-compact={isCompact || undefined}
      style={{
        '--pay-columns': payColumns,
        '--pay-rows': Math.max(1, Math.ceil(ranked.length / payColumns))
      }}
    >
      <PuzzleReplay content={content} />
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
