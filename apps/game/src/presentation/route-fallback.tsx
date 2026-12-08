import { WaitingStatus } from '@adrienlcp/react'
import type React from 'react'

import { Main } from '@/presentation/components/main'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import './route-fallback.sass'

/**
 * Named, because the build-time prerender refuses to write a document carrying
 * it: an unresolved `lazy` route renders this into every file with the
 * build green, and a skeleton is what a crawler would then index.
 */
export const ROUTE_FALLBACK_CLASS = 'route-fallback'

/**
 * The shell's own words (`index.html`) are on screen as the bundle starts:
 * read before React replaces them, and never on the server.
 */
const shellWordsStood =
  typeof document !== 'undefined' &&
  [...document.querySelectorAll('#root > .route-fallback > p')].some(
    (words) => Number(getComputedStyle(words).opacity) > 0
  )

/**
 * Only ever seen on a cold load: a client-side navigation holds the current
 * screen up while the next chunk arrives, so what reaches this is the player
 * who scanned the QR code and is downloading the app on a party's Wi-Fi.
 *
 * It draws no blocks. The shape of the screen to come lives in that screen's
 * chunk — a console, a seat, a wall and the admin each bring their own
 * skeleton, which takes this one's place through the view transition — and a
 * guessed shape announces blocks the page never has. So the wait is said in
 * words, once it outlasts a beat.
 *
 * It replaces the shell for the same reason `ErrorScreen` does — the menu reads
 * a connection no page has reported yet.
 */
export const RouteFallback: React.FC = () => {
  const translate = useTranslate()

  return (
    <Main className={ROUTE_FALLBACK_CLASS}>
      <p
        aria-hidden='true'
        className='route-fallback-words'
        data-stood={shellWordsStood || undefined}
      >
        {translate('loading')}
      </p>
      <WaitingStatus label={translate('loading')} />
    </Main>
  )
}
