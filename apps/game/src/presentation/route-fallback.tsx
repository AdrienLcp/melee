import type React from 'react'

import { Main } from '@/presentation/components/main'
import { WaitingStatus } from '@/presentation/components/waiting-status'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import './route-fallback.sass'

/**
 * Named, because the build-time prerender refuses to write a document carrying
 * it: an unresolved `lazy` route renders this into every file with the
 * build green, and a skeleton is what a crawler would then index.
 */
export const ROUTE_FALLBACK_CLASS = 'route-fallback'

/**
 * Only ever seen on a cold load: a client-side navigation holds the current
 * screen up while the next chunk arrives, so what reaches this is the player
 * who scanned the QR code and is downloading the app on a party's Wi-Fi.
 *
 * A page's skeleton rather than each page's own: the screens it stands for —
 * a console, a seat, a wall, the admin — bring their own skeleton with their
 * chunk, which takes this one's place through the view transition, and
 * drawing each here would load every room screen's rules on every page.
 *
 * It replaces the shell for the same reason `ErrorScreen` does — the menu reads
 * a connection no page has reported yet.
 */
export const RouteFallback: React.FC = () => {
  const translate = useTranslate()

  return (
    <Main className={ROUTE_FALLBACK_CLASS}>
      <div aria-hidden='true' className='page-skeleton'>
        <span className='bone heading' />
        <span className='bone panel' />
        <span className='bone press' />
      </div>
      <WaitingStatus label={translate('loading')} />
    </Main>
  )
}
