import type React from 'react'

import {
  EmptySockets,
  PAWNS_IN_THE_BOX
} from '@/presentation/components/empty-sockets'
import { TableTicket } from '@/presentation/components/table-ticket'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

// The lobby's own rules, which lay the skeleton out: drawn before the console's
// chunk has landed, it cannot count on that chunk to have brought them.
import '@/presentation/components/room-invitation.sass'
import './host-console-page.sass'
import './console-skeleton.sass'

/**
 * The console's lobby before its room is there: the invitation and the roster
 * at their real places and sizes, built from the lobby's own classes so the two
 * cannot drift apart, each piece the room has not sent yet drawn as an empty
 * socket with a sheen crossing it. Only what every lobby says is written — the
 * two instructions under the code and the square — and the code itself, its
 * address and its presses wait as sockets.
 *
 * Drawn while a table opens and while the console waits for its first
 * snapshot, which fades it off over the stage that snapshot lays down.
 */
export const ConsoleSkeleton: React.FC = () => {
  const translate = useTranslate()

  return (
    <div aria-hidden='true' className='stage lobby console-skeleton'>
      <section className='room-invitation'>
        <TableTicket>
          <div className='code'>
            <p className='room-code'>
              <span className='bone' />
            </p>
            <p className='code-caption'>{translate('invite.typeIt')}</p>
          </div>
        </TableTicket>
        <div className='qr'>
          <div className='qr-card'>
            <span className='bone' />
          </div>
          <div className='qr-words'>
            <p className='invite'>{translate('invite.title')}</p>
            <p className='join-url'>
              <span className='bone' />
            </p>
            <div className='link-actions'>
              <span className='bone' />
              <span className='bone' />
            </div>
          </div>
        </div>
      </section>
      <div className='host-side'>
        <section className='roster' style={{ '--seats': PAWNS_IN_THE_BOX }}>
          <h2>
            <span className='bone' />
          </h2>
          <EmptySockets seated={0} />
        </section>
      </div>
    </div>
  )
}
