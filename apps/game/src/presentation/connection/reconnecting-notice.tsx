import type React from 'react'
import { useState } from 'react'

import type { SocketStatus } from '@/infrastructure/messaging/use-room-socket'
import { isBootedOntoNewBuild } from '@/infrastructure/stale-build'
import {
  ConnectionDot,
  connectionStatusKey
} from '@/presentation/components/connection-status'
import { useLastShown } from '@/presentation/components/use-last-shown'
import { useConnection } from '@/presentation/connection/connection-provider'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import './reconnecting-notice.sass'

type ShownStatus = Extract<SocketStatus, 'closed' | 'connecting'>

const isShownStatus = (
  status: SocketStatus | undefined
): status is ShownStatus => status === 'connecting' || status === 'closed'

/**
 * Why the page went quiet under the hand: the one line that says the screen
 * is on its way back while `Main` stands its controls down. It stays in the
 * tree and `data-shown` opens it, so it can fade out on the line it last said
 * once the screen is back.
 */
export const ReconnectingNotice: React.FC = () => {
  const translate = useTranslate()
  const connection = useConnection()
  const status = connection?.status
  const [hasBeenOpen, setHasBeenOpen] = useState(false)

  if (status === 'open' && !hasBeenOpen) {
    setHasBeenOpen(true)
  }

  // Its socket opens before the room welcomes it: `openings` would end the
  // line on a flash of "Connecting" just as the round came back.
  const isUpdating =
    isBootedOntoNewBuild && !hasBeenOpen && status !== 'refused'

  const isShown = isUpdating || isShownStatus(status)
  const said =
    useLastShown(
      isUpdating ? 'updating' : isShownStatus(status) ? status : null
    ) ?? 'connecting'

  return (
    <p
      className='reconnecting-notice'
      data-at-once={isUpdating || undefined}
      data-shown={isShown || undefined}
      role='status'
    >
      <ConnectionDot status={said === 'updating' ? 'connecting' : said} />
      {translate(
        said === 'updating' ? 'connection.updating' : connectionStatusKey(said)
      )}
    </p>
  )
}
