import {
  isThemePreference,
  THEME_PREFERENCES,
  type ThemePreference
} from '@adrienlcp/theme-preference'
import { useThemePreference } from '@adrienlcp/theme-preference/react'
import type React from 'react'
import { useEffect, useState, useSyncExternalStore } from 'react'
import type { PressEvent } from 'react-aria-components'
import { flushSync } from 'react-dom'

import { LOCALES } from '@melee/protocol/locale'

import {
  canGoFullscreen,
  isFullscreen,
  isStandaloneDisplay,
  onFullscreenChange,
  reloadPage,
  toggleFullscreen,
  turnFromPress
} from '@/infrastructure/browser'
import { promptInstall, useInstallState } from '@/infrastructure/install-prompt'
import {
  assistantPathFor,
  creditsPathFor,
  homePathFor,
  legalPathFor,
  paths,
  useIsCurrentPath,
  useIsOnWall,
  useNavigateToLocale
} from '@/infrastructure/router/navigation'
import { preloadPage } from '@/infrastructure/router/routes'
import { useConnection } from '@/presentation/connection/connection-provider'
import { useI18n, useTranslate } from '@/presentation/i18n/i18n-provider'
import type { PlainTranslationKey } from '@/presentation/i18n/translation'
import {
  useIsInsideRoom,
  useRoomActions
} from '@/presentation/room-actions/room-actions-provider'
import { themeStore } from '@/presentation/theme/theme-store'

import { Button } from './button'
import { ConnectionStatus } from './connection-status'
import {
  FullscreenEnterIcon,
  FullscreenExitIcon,
  InstallIcon,
  ReloadIcon,
  ScreenIcon,
  ShareIcon,
  SoundIcon,
  StopIcon
} from './icons'
import { LanguageChoice } from './language-choice'
import { Leaflet } from './leaflet'
import { Link } from './link'
import { opensFromPress } from './page-off-the-menu'
import { ProjectWithCode } from './project-with-code'
import { ReportProblem } from './report-problem'
import { SegmentedControl } from './segmented-control'
import { Slider } from './slider'
import { TextLink } from './text-link'

/**
 * React Aria takes the lower of this and the room left below the trigger, so a
 * short screen still scrolls inside the card; a tall one stops it at a card's
 * length rather than at the bottom of the screen. The narrow screen's sheet
 * is bounded by the screen instead.
 */
const MENU_MAX_HEIGHT_PX = 520

/**
 * The ways out of a room, in the one piece of chrome that is on every screen at
 * every phase. A stage carries the action the room is waiting on and nothing
 * else, so an exit that must be reachable mid-round lives here instead — behind
 * a leaflet, where it cannot be pressed by a player aiming at the game.
 *
 * Closing asks twice, because it is the only one that cannot be undone: the
 * code stops resolving, so a player cannot reload their way back in. Changing
 * the game asks twice too, because it wipes every score on one press.
 */
/** Long enough for the menu to have drawn, short enough to land before a press that reads it. */
const WALL_PRELOAD_DELAY_MS = 600

/**
 * Its page's chunk is fetched once the menu has been open a moment, never as it
 * opens — a press on the menu must fetch nothing — so the press that follows
 * commits at once: the router holds the address until a lazy page has landed,
 * which on staging was a second of nothing on the screen it left.
 */
const BecomeWallLink: React.FC<{ onPress: () => void }> = ({ onPress }) => {
  const translate = useTranslate()

  useEffect(() => {
    const timer = window.setTimeout(() => {
      preloadPage(paths.wallPairing)
    }, WALL_PRELOAD_DELAY_MS)

    return () => {
      window.clearTimeout(timer)
    }
  }, [])

  return (
    <Link
      className='become-wall'
      href={paths.wallPairing}
      onPress={onPress}
      variant='outlined'
    >
      <ScreenIcon />
      <span className='name'>{translate('menu.thisDevice.wall.label')}</span>
    </Link>
  )
}

const RoomExit: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  const { locale } = useI18n()
  const { changeGame, closeRoom, endGame, leaveSeat } = useRoomActions()
  const [isConfirmingClose, setIsConfirmingClose] = useState(false)
  const [isConfirmingChange, setIsConfirmingChange] = useState(false)
  const connection = useConnection()
  const translate = useTranslate()
  const isOnHome = useIsCurrentPath(homePathFor(locale))
  // Every exit here but the plain navigation sends a frame, and a frame written
  // to a socket that is not open is dropped with nothing to show for it.
  const isLive = connection?.status === 'open'

  // The front door is not somewhere you leave for the front door, and no room
  // path is the home path — so the ladder has no rung here at all rather than a
  // rung that does nothing when it is pressed.
  if (isOnHome) {
    return null
  }

  // A game that ends under an open menu folds the press away, and it must come
  // back asking rather than already confirming.
  if (changeGame === null && isConfirmingChange) {
    setIsConfirmingChange(false)
  }

  // Leaving the room is what pressing this *means* on a screen that holds a
  // seat, and saying so is the only way the roster on the console can be true
  // rather than true in ten minutes. A closing socket cannot carry it: a
  // player who locks their screen closes one too, and that seat has to come
  // back.
  if (closeRoom === null) {
    return (
      <div className='exits'>
        <Link
          href={homePathFor(locale)}
          onPress={() => {
            leaveSeat?.()
            onDone()
          }}
          variant='outlined'
        >
          {translate(leaveSeat === null ? 'menu.home' : 'menu.leaveRoom')}
        </Link>
      </div>
    )
  }

  return (
    <div className='exits'>
      {/*
        Widest scope last, and this is the only screen that shows more than
        one of them: a host who took a seat can give it back without giving up
        the room, which is what makes the three separate scopes worth having.
      */}
      <HeldPress isOpen={leaveSeat !== null}>
        <Button
          isDisabled={!isLive}
          onPress={() => {
            leaveSeat?.()
            onDone()
          }}
          variant='outlined'
        >
          {translate('host.seat.leave')}
        </Button>
      </HeldPress>

      <HeldPress isOpen={endGame !== null}>
        <Button
          isDisabled={!isLive}
          onPress={() => {
            endGame?.()
            onDone()
          }}
          variant='outlined'
        >
          {translate('host.endGame')}
        </Button>
      </HeldPress>

      {/*
        Beside ending the game, and asked twice like closing the room: it
        wipes the scores mid-round, and a press meant for the one above must
        not cost the table its evening.
      */}
      <HeldPress isOpen={changeGame !== null}>
        <div
          className='asked-twice'
          data-confirming={isConfirmingChange || undefined}
        >
          <div className='presses'>
            <Button
              className='ask'
              isDisabled={!isLive || isConfirmingChange}
              onPress={() => {
                setIsConfirmingChange(true)
              }}
              variant='outlined'
            >
              {translate('host.changeGame.label')}
            </Button>
            <Button
              className='confirm'
              isDisabled={!isLive || !isConfirmingChange}
              onPress={() => {
                changeGame?.()
                setIsConfirmingChange(false)
                onDone()
              }}
            >
              {translate('host.changeGame.confirm')}
            </Button>
          </div>
          <p className='warning'>{translate('host.changeGame.warning')}</p>
        </div>
      </HeldPress>

      <div
        className='asked-twice'
        data-confirming={isConfirmingClose || undefined}
      >
        <div className='presses'>
          <Button
            className='ask'
            isDisabled={!isLive || isConfirmingClose}
            onPress={() => {
              setIsConfirmingClose(true)
            }}
            variant='outlined'
          >
            {translate('host.closeRoom.label')}
          </Button>
          <Link
            className='confirm'
            href={homePathFor(locale)}
            onPress={() => {
              closeRoom()
              onDone()
            }}
          >
            {translate('host.closeRoom.confirm')}
          </Link>
        </div>
        <p className='warning'>{translate('host.closeRoom.warning')}</p>
      </div>
    </div>
  )
}

type HeldPressProps = {
  children: React.ReactNode
  /** Whether the room asks for the press now. */
  isOpen: boolean
}

/**
 * A press the room asks for only at some moments — a round to reveal, a game
 * to end — kept mounted and folded open while it asks, so a round moving on
 * under an open menu folds it away rather than dropping it.
 */
const HeldPress: React.FC<HeldPressProps> = ({ children, isOpen }) => (
  <div className='held-press' data-open={isOpen || undefined} inert={!isOpen}>
    <div>{children}</div>
  </div>
)

/**
 * Offered, never pushed: the front door promises a room with nothing to
 * install, so the app is one row of the menu for whoever wants the browser's
 * bars gone, and nothing at all where the page cannot lead to an install.
 */
const InstallApp: React.FC = () => {
  const install = useInstallState()
  const translate = useTranslate()

  if (install === 'offered') {
    return (
      <Button
        className='install-app'
        onPress={() => {
          void promptInstall()
        }}
        variant='outlined'
      >
        <InstallIcon />
        <span className='name'>{translate('menu.install.action')}</span>
      </Button>
    )
  }

  // Safari keeps the install behind its own Share menu, so the most a page
  // can do there is say where it is.
  if (install === 'manual') {
    return (
      <p className='install-hint'>
        <ShareIcon />
        <span>{translate('menu.install.apple')}</span>
      </p>
    )
  }

  return null
}

/**
 * The browser's bars gone for a screen the room reads from across the table,
 * without anybody having to know the key their browser keeps it behind.
 */
const Fullscreen: React.FC = () => {
  const translate = useTranslate()
  const isActive = useSyncExternalStore(onFullscreenChange, isFullscreen)

  if (!canGoFullscreen()) {
    return null
  }

  return (
    <Button
      className='fullscreen'
      onPress={() => {
        void toggleFullscreen()
      }}
      variant='outlined'
    >
      {isActive ? <FullscreenExitIcon /> : <FullscreenEnterIcon />}
      <span className='name' key={String(isActive)}>
        {translate(isActive ? 'menu.fullscreen.exit' : 'menu.fullscreen.enter')}
      </span>
    </Button>
  )
}

/**
 * An installed app and a fullscreen tab show none of the browser's bars, and
 * the pull-down no longer reloads, so this row is the one way left to fetch
 * the page again. A tab with its bars has the browser's own.
 */
const ReloadApp: React.FC = () => {
  const translate = useTranslate()
  const isFullscreenTab = useSyncExternalStore(onFullscreenChange, isFullscreen)

  if (!isStandaloneDisplay() && !isFullscreenTab) {
    return null
  }

  return (
    <Button className='reload-app' onPress={reloadPage} variant='outlined'>
      <ReloadIcon />
      <span className='name'>{translate('menu.reload')}</span>
    </Button>
  )
}

const THEME_KEYS: Record<ThemePreference, PlainTranslationKey> = {
  dark: 'preferences.theme.dark',
  light: 'preferences.theme.light',
  system: 'preferences.theme.system'
}

/** What the server says it was deployed from. */
export type DeployedBuild = {
  /** The deployed commit, short; `dev` from a checkout. */
  commit: string
  /** When that commit was made, in epoch milliseconds; `null` from a checkout. */
  committedAt: number | null
}

type AppMenuLeafletProps = {
  /** The build the server reports, once the first open has asked for it. */
  build: DeployedBuild | null
  /**
   * The rows of a screen in a room — invitation, seat name, pawn — or `null`
   * where there is none: a chunk of their own, loaded by the trigger.
   */
  /** The console's choice of soundtrack, under the room volume; `null` elsewhere. */
  musicChoice: React.ReactNode
  seatRows: React.ReactNode
}

/**
 * What the menu opens, in one order on every screen: what the round and the
 * room ask for, drawn only while they ask; the seat; what every screen has;
 * the jobs only somebody running a table reaches for, done once by one screen
 * of the evening; then the exits. Its own chunk, because every page draws the
 * trigger and almost nobody opens it — bundled, its slider, radio groups,
 * invitation square and react-aria's popover were a sixth of what the front
 * door downloads.
 */
export const AppMenuLeaflet: React.FC<AppMenuLeafletProps> = ({
  build,
  musicChoice,
  seatRows
}) => {
  const { locale, setLocale, translate } = useI18n()
  const navigateToLocale = useNavigateToLocale()
  const { preference, setPreference } = useThemePreference(themeStore)
  const connection = useConnection()
  const isInsideRoom = useIsInsideRoom()
  const {
    isTestingSound,
    pauseRound,
    revealRound,
    roomVolume,
    setRoomVolume,
    testSound
  } = useRoomActions()
  const isOnAssistant = useIsCurrentPath(assistantPathFor(locale))
  const isOnCredits = useIsCurrentPath(creditsPathFor(locale))
  const isOnLegal = useIsCurrentPath(legalPathFor(locale))
  const isOnWallPairing = useIsCurrentPath(paths.wallPairing)
  const isOnWall = useIsOnWall()

  return (
    <Leaflet
      aria-label={translate('menu.label')}
      className='app-menu-leaflet'
      maxHeight={MENU_MAX_HEIGHT_PX}
      placement='bottom end'
    >
      {({ close }) => {
        const openFromPress = (event: PressEvent): void => {
          opensFromPress(event.target)
          close()
        }

        return (
          <>
            {connection !== null && (
              <ConnectionStatus
                clock={connection.clock}
                status={connection.status}
              />
            )}

            {/* First, because it is the one thing a seated host opens the
                  menu mid-round to press. */}
            <HeldPress isOpen={revealRound !== null}>
              <Button
                isDisabled={connection?.status !== 'open'}
                onPress={() => {
                  revealRound?.()
                  close()
                }}
                variant='outlined'
              >
                {translate('host.reveal')}
              </Button>
            </HeldPress>

            <HeldPress isOpen={pauseRound !== null}>
              <Button
                isDisabled={connection?.status !== 'open'}
                onPress={() => {
                  pauseRound?.()
                  close()
                }}
                variant='outlined'
              >
                {translate('room.pause.press')}
              </Button>
            </HeldPress>

            {/* Under the round's two presses, which a seated host opens the
                  menu mid-round for, and above everything that scrolls: a
                  screen across the room is put full screen first. */}
            <Fullscreen />

            {/*
                The room's volume, on the console alone: it reaches whichever
                screen is sounding, so a wall carries no slider of its own. In
                the menu because a buzz sounds under every game, not only the
                one that carries a track.
              */}
            {roomVolume !== null && setRoomVolume !== null && (
              <Slider
                formatOptions={{ style: 'percent' }}
                label={translate('preferences.volume')}
                maxValue={1}
                minValue={0}
                onChange={setRoomVolume}
                step={0.05}
                value={roomVolume}
              />
            )}

            {musicChoice}

            {/* Beside the level it checks, and the menu stays open on it: the
                  same press stops the sample while the level is set. */}
            <HeldPress isOpen={testSound !== null}>
              <Button
                className='sound-check-press'
                isDisabled={connection?.status !== 'open'}
                onPress={() => {
                  testSound?.()
                }}
                size='small'
                variant='outlined'
              >
                {isTestingSound ? <StopIcon /> : <SoundIcon />}
                {translate(
                  isTestingSound
                    ? 'preferences.soundCheck.stop'
                    : 'preferences.soundCheck.press'
                )}
              </Button>
            </HeldPress>

            {seatRows}

            <LanguageChoice
              label={translate('preferences.language')}
              languages={LOCALES}
              onChange={(next) => {
                if (!navigateToLocale(next)) {
                  setLocale(next)
                }
              }}
              value={locale}
            />

            <SegmentedControl
              className='theme-choice'
              label={translate('preferences.theme.label')}
              onChange={(next) => {
                if (isThemePreference(next)) {
                  // Found by its value: at `onChange` the focus has not reached
                  // the segment picked yet.
                  turnFromPress({
                    pressed:
                      document
                        .querySelector(`.theme-choice input[value="${next}"]`)
                        ?.closest('.segment-field')
                        ?.querySelector('.segment') ?? null,
                    update: () => {
                      flushSync(() => {
                        setPreference(next)
                      })
                    }
                  })
                }
              }}
              options={THEME_PREFERENCES.map((value) => ({
                label: translate(THEME_KEYS[value]),
                value
              }))}
              value={preference}
            />

            <InstallApp />

            <ReloadApp />

            <ReportProblem />

            {!isInsideRoom && !isOnWall && (
              <div className='this-device'>
                {!isOnWallPairing && <BecomeWallLink onPress={close} />}
                <ProjectWithCode onDone={close} />
              </div>
            )}

            <RoomExit onDone={close} />

            {/*
                The credit itself is a page. CC BY-SA §3(a)(2) names a link to
                a resource holding the required information as a reasonable
                way to satisfy attribution, and the list it asks for is longer
                than what anybody should meet while opening this to switch
                language mid-game.

                A front-door concern, and offered only there: following it out
                of a room unmounts the page and closes its socket, which the
                server reads as a screen that dropped off — a host would leave
                the round frozen on every player's screen to go and read a
                licence. The route stays, so a shared link and a reload still
                resolve.

                And not on the page it points at, for the reason the exit
                above is absent on the front door: a link to the screen it is
                drawn on is pressed and nothing happens.
              */}
            {!isInsideRoom && !isOnCredits && (
              <p className='credit'>
                <TextLink href={creditsPathFor(locale)} onPress={openFromPress}>
                  {translate('credits.title')}
                </TextLink>
              </p>
            )}

            {/* Out of a room for the reason the credits are. */}
            {!isInsideRoom && !isOnAssistant && (
              <p className='credit'>
                <TextLink
                  href={assistantPathFor(locale)}
                  onPress={openFromPress}
                >
                  {translate('assistant.title')}
                </TextLink>
              </p>
            )}

            {/*
                The law asks for this one on every screen, a room's included,
                so inside a room it opens a tab of its own instead: following
                it there would close the socket the credits above are kept
                out of a room to spare.
              */}
            {!isOnLegal && (
              <p className='credit'>
                {isInsideRoom ? (
                  <TextLink href={legalPathFor(locale)} target='_blank'>
                    {translate('legal.title')}
                  </TextLink>
                ) : (
                  <TextLink href={legalPathFor(locale)} onPress={openFromPress}>
                    {translate('legal.title')}
                  </TextLink>
                )}
              </p>
            )}

            {/* Asked for as the menu opens, so it unfolds once the answer lands. */}
            <div className='build-fold' data-open={build !== null || undefined}>
              <p className='build'>
                {build !== null &&
                  (build.committedAt === null
                    ? translate('menu.build', { build: build.commit })
                    : translate('menu.buildDated', {
                        build: build.commit,
                        date: new Intl.DateTimeFormat(locale, {
                          dateStyle: 'medium'
                        }).format(build.committedAt)
                      }))}
              </p>
            </div>
          </>
        )
      }}
    </Leaflet>
  )
}
