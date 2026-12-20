import { classNames } from '@adrienlcp/react'
import type React from 'react'
import { useState } from 'react'
import { Button as ReactAriaButton } from 'react-aria-components'

import type { RoundView } from '@melee/protocol/room'
import type { ProtocolErrorMessage } from '@melee/protocol/server-message'

import { isPressBelieved, type SentPress } from '@/helpers/believed-press'
import { innerclockContent } from '@/helpers/round-content'
import { buzzFeedback } from '@/infrastructure/browser'
import { CountPrompt } from '@/presentation/components/count-prompt'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import './innerclock-press.sass'

type InnerclockPressProps = {
  /** `false` from the socket means the frame was never written. */
  onPress: (roundId: string) => boolean
  /** The server's last refusal to this screen, whatever it answered: one newer than the press hands the piece back. */
  refusal: ProtocolErrorMessage | null
  round: RoundView
}

/**
 * A player's count: the target on its card, and the one piece to press when
 * they think they are there. Pressed, the piece leaves the box and says so, and
 * nothing else changes — not the time, which the room learns at the reveal.
 */
export const InnerclockPress: React.FC<InnerclockPressProps> = ({
  onPress,
  refusal,
  round
}) => {
  const translate = useTranslate()
  const [sent, setSent] = useState<SentPress | null>(null)
  const content = innerclockContent(round)

  if (content === null) {
    return null
  }

  const hasPressed =
    content.hasPressed || isPressBelieved({ refusal, roundId: round.id, sent })

  return (
    <section className='player-round innerclock-press buzzer-area'>
      <CountPrompt isCompact targetSeconds={content.targetSeconds} />
      <div className='press'>
        <ReactAriaButton
          className={classNames('buzzer', hasPressed && 'claimed')}
          isDisabled={hasPressed}
          onPressStart={() => {
            buzzFeedback('press')
            setSent(
              onPress(round.id)
                ? { refusalAtPress: refusal, roundId: round.id }
                : null
            )
          }}
        >
          <span className='word'>{translate('innerclock.press')}</span>
        </ReactAriaButton>
        <p
          className='pressed'
          data-shown={hasPressed || undefined}
          role='status'
        >
          {hasPressed ? translate('innerclock.pressed') : null}
        </p>
      </div>
    </section>
  )
}
