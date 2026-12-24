import type React from 'react'
import { Suspense, use, useEffect, useRef, useState } from 'react'
import {
  DialogTrigger,
  Button as ReactAriaButton,
  Link as ReactAriaLink
} from 'react-aria-components'

import { lazyModule } from '@/infrastructure/lazy-module'
import {
  homePathFor,
  paths,
  usePageKey,
  usePathname
} from '@/infrastructure/router/navigation'
import { useOwnSound } from '@/presentation/audio/own-sound'
import { ChatDoor } from '@/presentation/chat/chat-door'
import { useConnection } from '@/presentation/connection/connection-provider'
import { useI18n } from '@/presentation/i18n/i18n-provider'
import {
  usePanelDoor,
  useRoomActions
} from '@/presentation/room-actions/room-actions-provider'

import type { AppMenuLeaflet } from './app-menu-leaflet'
import { ConnectionDot, connectionStatusKey } from './connection-status'
import { LabelTip } from './label-tip'
import { LeavesInPlace } from './leaves-in-place'
import { HomeIcon, MenuIcon, SettingsIcon, SoundOffIcon } from './shell-icons'
import { Spinner } from './spinner'
import { useDeployedBuild } from './use-deployed-build'
import { useMenuWidth } from './use-menu-width'

import './app-menu.sass'

/**
 * The pages away from any room that keep the way back to the games in the
 * corner, beside the menu; a room's screens keep the corner to the menu alone.
 */
const PAGES_WITH_A_HOME_DOOR = [
  paths.admin,
  paths.assistant,
  paths.compose,
  paths.credits,
  paths.legal
].map((path) => path.replace('/:locale', ''))

const hasHomeDoor = (pageKey: string): boolean =>
  PAGES_WITH_A_HOME_DOOR.some(
    (page) => pageKey === page || pageKey.startsWith(`${page}/`)
  )

const leafletModule = lazyModule(() => import('./app-menu-leaflet'))

/**
 * The menu itself, read through `lazyModule` rather than `React.lazy`: a lazy
 * component suspends its first render even on a chunk already fetched, and
 * React then holds the content back 300ms behind the empty fallback — the
 * "loads on the first press" the idle fetch alone never cured.
 */
const LoadedLeaflet: React.FC<React.ComponentProps<typeof AppMenuLeaflet>> = (
  props
) => {
  const leaflet = use(leafletModule.load())

  return <leaflet.AppMenuLeaflet {...props} />
}

const seatRowsModule = lazyModule(() => import('./menu-seat-rows'))

/**
 * The seat rows, drawn at once when the idle fetch has landed them, and
 * suspending the whole menu otherwise rather than popping in under it. Only
 * a screen in a room draws them, and its room page has already loaded the
 * pawn picker and the invitation square they are made of.
 */
const LoadedMenuSeatRows: React.FC = () => {
  const { MenuSeatRows } = use(seatRowsModule.load())

  return <MenuSeatRows />
}

const loadMenu = async (hasSeatRows: boolean): Promise<void> => {
  await Promise.all([
    leafletModule.load(),
    hasSeatRows ? seatRowsModule.load() : null
  ])
}

const isMenuLoaded = (hasSeatRows: boolean): boolean =>
  leafletModule.loaded() !== null &&
  (!hasSeatRows || seatRowsModule.loaded() !== null)

const preloadMenu = (hasSeatRows: boolean): void => {
  loadMenu(hasSeatRows).catch(() => undefined)
}

/**
 * The one piece of chrome on every screen, including the ones a player reaches
 * straight from a QR code: a player who never passes through the home page
 * still needs to switch language, and everyone needs a way out of a room.
 *
 * A healthy socket says nothing beyond the dot on the trigger. Any other state
 * tints the trigger and is announced, and takes no room from the game.
 */
export const AppMenu: React.FC = () => {
  const { locale, translate } = useI18n()
  const connection = useConnection()
  const pageKey = usePageKey()
  const homeLabel = translate('navigation.back')
  const [hasOpened, setHasOpened] = useState(false)
  const build = useDeployedBuild(hasOpened)
  const [isWaitingForMenu, setIsWaitingForMenu] = useState(false)
  const corner = useRef<HTMLDivElement>(null)
  const { invitation, pawnRoom, rename } = useRoomActions()
  const panelDoor = usePanelDoor()
  const ownSound = useOwnSound()
  const hasSeatRows =
    invitation !== null || pawnRoom !== null || rename !== null
  // Open on one page only: a console handed over becomes the wall under a menu
  // still open on the square that handed it, in front of the whole room.
  const pathname = usePathname()
  const [openOn, setOpenOn] = useState<string | null>(null)

  useMenuWidth(corner)

  // Fetched as the page arrives: the press on the menu is often the first
  // thing a hand does on a page, so waiting for a gesture or a quiet moment
  // left that press paying the download — 1.4s on a front door.
  useEffect(() => {
    preloadMenu(hasSeatRows)
  }, [hasSeatRows])

  const alert =
    connection === null || connection.status === 'open'
      ? ''
      : translate(connectionStatusKey(connection.status))

  return (
    <div className='app-menu' data-connection={connection?.status}>
      {/* Always mounted, empty when all is well: a live region that appears
          together with its first message is a message nobody hears. */}
      <p className='alert' role='status'>
        {alert}
      </p>

      <div className='corner' ref={corner}>
        {/* Beside the menu and never in it: the menu is the same list on
            every screen, and a panel is this screen's alone. Outside the
            trigger below, which hands every press it wraps the menu. */}
        <LeavesInPlace
          value={hasHomeDoor(pageKey) ? homePathFor(locale) : null}
        >
          {(home) => (
            <LabelTip isShown label={homeLabel}>
              <ReactAriaLink
                aria-label={homeLabel}
                className='panel-door home-door'
                href={home}
              >
                <HomeIcon />
              </ReactAriaLink>
            </LabelTip>
          )}
        </LeavesInPlace>

        <LeavesInPlace value={panelDoor}>
          {(door) => (
            <ReactAriaButton
              aria-controls={door.panelId}
              aria-expanded={door.isOpen}
              className='panel-door'
              onPress={door.toggle}
            >
              <SettingsIcon />
              <span>{translate('host.panel.label')}</span>
            </ReactAriaButton>
          )}
        </LeavesInPlace>

        {/* A glyph and no press drawn around it: most tables sit in one room
            and hear its speaker, so it asks for nothing. */}
        <LeavesInPlace value={ownSound?.isMissed === true ? ownSound : null}>
          {({ play }) => (
            <LabelTip isShown label={translate('menu.sound.on')}>
              <ReactAriaButton
                aria-label={translate('menu.sound.on')}
                className='sound-door'
                onPress={() => {
                  play(true)
                }}
              >
                <SoundOffIcon />
              </ReactAriaButton>
            </LabelTip>
          )}
        </LeavesInPlace>

        <ChatDoor />

        <DialogTrigger
          isOpen={openOn === pathname}
          onOpenChange={(isOpen) => {
            if (!isOpen) {
              setOpenOn(null)
              return
            }

            const open = () => {
              panelDoor?.makeWay()
              setOpenOn(pathname)
              setHasOpened(true)
            }

            // Opened once the menu's code is in hand, never on a suspended
            // render: React holds what a fallback stood in for 300ms past it.
            if (isMenuLoaded(hasSeatRows)) {
              open()
              return
            }

            setIsWaitingForMenu(true)
            void loadMenu(hasSeatRows)
              .catch(() => undefined)
              .then(() => {
                setIsWaitingForMenu(false)
                open()
              })
          }}
        >
          <ReactAriaButton className='trigger' isPending={isWaitingForMenu}>
            {connection !== null && (
              <ConnectionDot status={connection.status} />
            )}
            <MenuIcon />
            <span className='trigger-label'>
              <span>{translate('menu.label')}</span>
            </span>
            <Spinner />
          </ReactAriaButton>

          {/* Mounted from the first open on, so a close still plays out. */}
          {hasOpened && (
            <Suspense fallback={null}>
              <LoadedLeaflet
                build={build}
                seatRows={hasSeatRows ? <LoadedMenuSeatRows /> : null}
              />
            </Suspense>
          )}
        </DialogTrigger>
      </div>
    </div>
  )
}
