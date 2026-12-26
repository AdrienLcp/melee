import type React from 'react'
import { useState } from 'react'

import type { LeanAnswer } from '@melee/protocol/client-message'
import type { StickMove, StickPlace } from '@melee/protocol/matchsticks'
import type { RoundView } from '@melee/protocol/room'

import { matchsticksContent } from '@/helpers/round-content'
import { Button } from '@/presentation/components/button'
import {
  MatchstickBoard,
  MatchstickFrame
} from '@/presentation/components/matchstick-board'
import { MatchstickRow } from '@/presentation/components/matchstick-row'
import { useTranslate } from '@/presentation/i18n/i18n-provider'
import type { PlainTranslationKey } from '@/presentation/i18n/translation'

import type { PlayerAnswer } from './answer-forms'
import { useLean } from './use-lean'
import { useSentAnswer } from './use-sent-answer'

import './matchsticks-move.sass'

type MatchsticksMoveProps = {
  /**
   * Lays the sticks on the caller's own card, which is the round's: the page
   * that prints the puzzle is the one that knows where its clock goes.
   */
  card: (sticks: React.ReactNode) => React.ReactNode
  /** What is left of the round's clock on the last snapshot, `null` while nothing counts down. */
  closesInMs: number | null
  /** `false` from the socket means the frame was never written. */
  onAnswer: (answer: PlayerAnswer) => boolean
  /** Holds the stick laid and not sent, which the round pays if the clock runs out first. */
  onLean: ((answer: LeanAnswer | null) => boolean) | null
  round: RoundView
}

/**
 * One stick picked up and laid on any empty place, as often as the player
 * likes until they send it: a move is one shot a seat, like a pick. Nothing is
 * refused — sticks that read as nothing simply answer nothing, and saying so
 * before the send would be a hint. A stick laid and never sent is the seat's
 * move if the clock runs out first.
 *
 * Mounted under `key={round.id}`, so the move is about this round alone.
 */
export const MatchsticksMove: React.FC<MatchsticksMoveProps> = ({
  card,
  closesInMs,
  onAnswer,
  onLean,
  round
}) => {
  const translate = useTranslate()
  const leaning = useLean({ closesInMs, onLean })
  const content = matchsticksContent(round)
  const [lifted, setLifted] = useState<StickPlace | null>(null)
  const [placed, setPlaced] = useState<StickMove | null>(null)
  const [sentMove, setSentMove] = useSentAnswer<StickMove>({
    isCounted: content !== null && content.yourMove !== null,
    round
  })
  // Remounts the board with focus on its first stick once a move is put back,
  // since the press that put it back is disabled under the reader.
  const [putBackCount, setPutBackCount] = useState(0)

  if (content === null) {
    return null
  }

  const glyphs = content.puzzle.glyphs
  // The server's copy is what survives a reload.
  const sent = content.yourMove ?? sentMove

  const hintKey: PlainTranslationKey =
    sent !== null
      ? 'matchsticks.move.sent'
      : lifted !== null
        ? 'matchsticks.move.layDown'
        : placed !== null
          ? 'matchsticks.move.placed'
          : 'matchsticks.move.pickUp'

  return (
    <>
      {card(
        sent !== null ? (
          <MatchstickFrame glyphs={glyphs}>
            <MatchstickRow glyphs={glyphs} isStill move={sent} />
          </MatchstickFrame>
        ) : (
          <MatchstickBoard
            aria-label={translate('matchsticks.move.label')}
            autoFocus={putBackCount > 0}
            glyphs={glyphs}
            key={putBackCount}
            lifted={lifted}
            onLift={setLifted}
            onPlace={(move) => {
              setPlaced(move)
              setLifted(null)
              leaning.lean(move === null ? null : { kind: 'move', move })
            }}
            placed={placed}
          />
        )
      )}
      <section
        className='answer-form matchsticks-move'
        data-sent={sent !== null || undefined}
      >
        <p className='hint' role='status'>
          {translate(hintKey)}
        </p>
        <div
          className='fold'
          data-open={sent === null || undefined}
          inert={sent !== null}
        >
          <div className='presses'>
            <Button
              isDisabled={placed === null}
              onPress={() => {
                setPlaced(null)
                setLifted(null)
                setPutBackCount((count) => count + 1)
                leaning.lean(null)
              }}
              size='large'
              variant='outlined'
            >
              {translate('matchsticks.move.undo')}
            </Button>
            <Button
              autoFocus={placed !== null}
              isDisabled={placed === null}
              key={placed === null ? 'nothing-to-send' : 'ready'}
              onPress={() => {
                if (
                  placed !== null &&
                  onAnswer({ kind: 'move', move: placed })
                ) {
                  leaning.cancel()
                  setSentMove(placed)
                }
              }}
              size='large'
            >
              {translate('matchsticks.move.send')}
            </Button>
          </div>
        </div>
      </section>
    </>
  )
}
