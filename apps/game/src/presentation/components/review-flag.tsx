import type React from 'react'

import type { FlagRoundMessage } from '@melee/protocol/client-message'
import type { RoomPhase, RoundView } from '@melee/protocol/room'

import { hasAQuestionToReview } from '@melee/core/room/game-capabilities'

import { ReviewIcon } from '@/presentation/components/icons'
import { ToggleButton } from '@/presentation/components/toggle-button'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import './review-flag.sass'

type ReviewFlagProps = {
  isDisabled?: boolean
  phase: RoomPhase
  round: RoundView | null
  send: (message: FlagRoundMessage) => boolean
  /** Whether it opens across a line of presses or down a column of blocks. */
  unfolds?: 'across' | 'down'
}

/**
 * One tap saying the revealed question needs another look, and a second
 * taking it back: on the reveal of a game that serves its own content, on
 * every screen that plays and on the console, never the wall. Mounted on
 * every round and opened on the reveal, so it slides in beside the press that
 * goes on rather than appearing.
 */
export const ReviewFlag: React.FC<ReviewFlagProps> = ({
  isDisabled = false,
  phase,
  round,
  send,
  unfolds = 'across'
}) => {
  const translate = useTranslate()
  const isAsked =
    phase === 'revealed' &&
    round !== null &&
    hasAQuestionToReview(round.content.kind)

  return (
    <div
      className='review-flag'
      data-open={isAsked || undefined}
      data-unfolds={unfolds}
      inert={!isAsked}
    >
      <div>
        <ToggleButton
          aria-label={translate('round.reviewFlag.label')}
          isDisabled={isDisabled}
          isSelected={round?.isFlaggedForReview ?? false}
          onChange={(isFlagged) => {
            if (round !== null) {
              send({ isFlagged, roundId: round.id, type: 'round.flag' })
            }
          }}
          size='small'
        >
          <ReviewIcon />
        </ToggleButton>
      </div>
    </div>
  )
}
