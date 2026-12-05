import type React from 'react'

import type { PlayerId } from '@melee/protocol/identifiers'
import type { RoundView } from '@melee/protocol/room'

import { boardPaysOf, boardsVerdictOf } from '@/helpers/puzzle-pay'
import { puzzlesContent } from '@/helpers/round-content'
import { shownPoints } from '@/helpers/shown-points'
import { PuzzleReplay } from '@/presentation/components/puzzle-replay'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import './puzzles-outcome.sass'

type PuzzlesOutcomeProps = {
  round: RoundView
  youId: PlayerId
}

/**
 * Where this seat's round came from, board by board: a cleared board's
 * share, the board in hand at the bell by how much of the way was covered,
 * a board never reached at nought, and the round's total under them, the
 * clock's share in it — then the board it was stuck on, replayed by its
 * shortest way.
 */
export const PuzzlesOutcome: React.FC<PuzzlesOutcomeProps> = ({
  round,
  youId
}) => {
  const translate = useTranslate()
  const award = round.awards.find((each) => each.playerId === youId)
  const verdict = award === undefined ? null : boardsVerdictOf(award.verdict)
  const content = puzzlesContent(round)

  if (award === undefined || verdict === null) {
    return null
  }

  return (
    <div className='answer-card puzzles-outcome' data-game='puzzles'>
      <b className='title'>{translate('puzzles.yourRound')}</b>
      <ol className='boards'>
        {boardPaysOf({
          answerPaid: award.points - award.speedBonus,
          verdict
        }).map((pay) => (
          <li
            className='board-pay'
            data-state={pay.state}
            key={pay.board}
            style={{ '--order': pay.board }}
          >
            <span className='number'>{pay.board + 1}</span>
            <span className='why'>
              {pay.state === 'cleared'
                ? translate('puzzles.boardCleared')
                : pay.state === 'covered'
                  ? translate('puzzles.boardCovered', {
                      percent: Math.round(pay.fill * 100)
                    })
                  : translate('puzzles.boardUnopened')}
            </span>
            <b className='points'>{pay.points}</b>
          </li>
        ))}
      </ol>
      <p className='total'>
        <span>{translate('puzzles.total')}</span>
        <b>{shownPoints(award.points)}</b>
      </p>
      {content?.replay != null && <PuzzleReplay content={content} />}
    </div>
  )
}
