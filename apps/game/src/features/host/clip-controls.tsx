import type React from 'react'

import type { ClipAction } from '@melee/protocol/client-message'

import { blindtestContent, blindtestHostContent } from '@/helpers/round-content'
import { Button } from '@/presentation/components/button'
import {
  PauseIcon,
  PlayIcon,
  ReplayIcon
} from '@/presentation/components/icons'
import { LeavesInPlace } from '@/presentation/components/leaves-in-place'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import type { HostActionsProps } from './host-actions'

import './clip-controls.sass'

type ClipControlsProps = Pick<HostActionsProps, 'isLive' | 'send' | 'view'>

/**
 * The host's hand on the clip under a blind test's reveal, wherever it plays —
 * the wall's speaker as much as this screen's — so the table can argue over it.
 */
export const ClipControls: React.FC<ClipControlsProps> = ({
  isLive,
  send,
  view
}) => {
  const translate = useTranslate()
  const blindtest = blindtestContent(view.round)
  const roundId = view.round?.id ?? null

  if (
    blindtest === null ||
    blindtestHostContent(view)?.audioUrl == null ||
    roundId === null
  ) {
    return null
  }

  const steer = (action: ClipAction) => {
    send({ action, roundId, type: 'host.controlClip' })
  }

  const { hasEnded, isPaused } = blindtest.playback

  return (
    <div className='clip-controls'>
      {/* A clip that ran out has nothing left to pause: only a replay. */}
      <LeavesInPlace value={hasEnded ? null : isPaused}>
        {(isShownPaused) => (
          <Button
            icon={isShownPaused ? <PlayIcon /> : <PauseIcon />}
            isDisabled={!isLive}
            onPress={() => steer(isShownPaused ? 'resume' : 'pause')}
            variant='outlined'
          >
            {translate(
              isShownPaused ? 'blindtest.audio.resume' : 'blindtest.audio.pause'
            )}
          </Button>
        )}
      </LeavesInPlace>
      <Button
        icon={<ReplayIcon />}
        isDisabled={!isLive}
        onPress={() => steer('restart')}
        variant='outlined'
      >
        {translate('blindtest.audio.replay')}
      </Button>
    </div>
  )
}
