import type React from 'react'

import type { RoomCode } from '@melee/protocol/identifiers'

import { RoomInvitation } from '@/presentation/components/room-invitation'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import './band-invitation.sass'

type BandInvitationProps = {
  /** Whether the way in is on screen at all: every moment `JoinReminder` is drawn for. */
  isShown: boolean
  roomCode: RoomCode
}

/**
 * `JoinReminder` at the lobby's size, on a screen that leaves a band beside
 * a stage at its cap: a square a camera reads from across the room, where
 * the header's is read from a chair. The stylesheet trades the two
 * (`layout.banded`), so no screen draws both.
 *
 * Mounted beside the page rather than in it, and from the room's first frame:
 * it holds its place while a seated host's tiles replace the desk, and it has
 * somewhere to arrive from when the game starts.
 */
export const BandInvitation: React.FC<BandInvitationProps> = ({
  isShown,
  roomCode
}) => {
  const translate = useTranslate()

  return (
    <aside
      aria-label={translate('invite.joinLate')}
      className='band-invitation'
      data-shown={isShown || undefined}
      inert={!isShown}
    >
      <RoomInvitation isUnattended roomCode={roomCode} />
    </aside>
  )
}
