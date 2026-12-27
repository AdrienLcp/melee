import { AriaRouterProvider } from '@adrienlcp/react-router'
import type React from 'react'
import { useLayoutEffect, ViewTransition } from 'react'
import { Outlet } from 'react-router'

import {
  paths,
  useNewPageOpensAtTop,
  usePageKey
} from '@/infrastructure/router/navigation'
import { OwnSoundProvider } from '@/presentation/audio/own-sound'
import { LazyChatBubbles } from '@/presentation/chat/lazy-chat-bubbles'
import { TableChatProvider } from '@/presentation/chat/table-chat'
import { AppMenu } from '@/presentation/components/app-menu'
import { CutTextTip } from '@/presentation/components/cut-text-tip'
import { LazyNoticeRegion } from '@/presentation/components/lazy-notice-region'
import { LazyTooSmallScreen } from '@/presentation/components/lazy-too-small-screen'
import {
  PageOffTheMenu,
  pageOpensNoLonger
} from '@/presentation/components/page-off-the-menu'
import { SkipLink } from '@/presentation/components/skip-link'
import { ConnectionProvider } from '@/presentation/connection/connection-provider'
import { ReconnectingNotice } from '@/presentation/connection/reconnecting-notice'
import { CrashRehearsal } from '@/presentation/crash-rehearsal'
import { useResumeLandingArrival } from '@/presentation/landing-arrival'
import { RoomActionsProvider } from '@/presentation/room-actions/room-actions-provider'
import { useFocusMainOnNavigation } from '@/presentation/use-focus-main-on-navigation'
import { useGutterStripeWarning } from '@/presentation/use-gutter-stripe-warning'
import { usePublishShownViewport } from '@/presentation/use-shown-viewport'
import { useUntranslatedRooms } from '@/presentation/use-untranslated-rooms'

import './app-shell.sass'

/** The pages the menu opens, as `usePageKey` names them. */
const PAGES_OFF_THE_MENU = new Set(
  [paths.assistant, paths.credits, paths.legal].map((path) =>
    path.replace('/:locale', '')
  )
)

/**
 * The router provider is what makes an `href` on a `Link` a client-side
 * navigation. Without it the browser reloads the page, which on the player
 * screen means dropping the socket and re-claiming the seat.
 *
 * A change of page is a view transition React starts around the outlet: the
 * page left lifts off above the one arriving (`page-leaving` and
 * `page-arriving` in `globals.sass`), and nothing else on a page animates
 * through it (`default='none'`). A page the menu opens grows from the link
 * pressed as a circle instead, and folds back into it as it is left
 * (`open-from-press`, `close-to-press`).
 */
export const AppShell: React.FC = () => {
  const pageKey = usePageKey()
  const isOffTheMenu = PAGES_OFF_THE_MENU.has(pageKey)
  useNewPageOpensAtTop()
  useFocusMainOnNavigation()
  useGutterStripeWarning()
  useResumeLandingArrival()
  usePublishShownViewport()
  useUntranslatedRooms()

  useLayoutEffect(() => {
    if (!isOffTheMenu) {
      pageOpensNoLonger()
    }
  }, [isOffTheMenu])

  return (
    <AriaRouterProvider>
      <ConnectionProvider>
        <OwnSoundProvider>
          <TableChatProvider>
            <RoomActionsProvider>
              <div className='app-shell'>
                <CrashRehearsal />
                <SkipLink />
                <AppMenu />
                <span aria-hidden='true' className='navigation-progress' />
                <ViewTransition
                  default='none'
                  enter={isOffTheMenu ? 'open-from-press' : 'page-arriving'}
                  exit={isOffTheMenu ? 'close-to-press' : 'page-leaving'}
                  key={pageKey}
                >
                  {isOffTheMenu ? (
                    <PageOffTheMenu>
                      <Outlet />
                    </PageOffTheMenu>
                  ) : (
                    <Outlet />
                  )}
                </ViewTransition>
                <ReconnectingNotice />
                <CutTextTip />
                <LazyChatBubbles />
                <LazyNoticeRegion />
                <LazyTooSmallScreen />
              </div>
            </RoomActionsProvider>
          </TableChatProvider>
        </OwnSoundProvider>
      </ConnectionProvider>
    </AriaRouterProvider>
  )
}
