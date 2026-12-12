import { useMediaQuery } from '@adrienlcp/browser/react'
import type React from 'react'
import { useCallback, useEffect, useState } from 'react'
import {
  Button as ReactAriaButton,
  Tab,
  TabList,
  TabPanel,
  Tabs
} from 'react-aria-components'
import { flushSync } from 'react-dom'

import { moveLayout, replaceScreen } from '@/infrastructure/browser'
import {
  type PanelSide,
  readStoredPanelFolded,
  readStoredPanelSide,
  writeStoredPanelFolded,
  writeStoredPanelSide
} from '@/infrastructure/storage/preferences-storage'
import {
  AppMenuItems,
  RoomExit
} from '@/presentation/components/app-menu-leaflet'
import {
  ControlsIcon,
  CrossIcon,
  DiceIcon,
  PanelFoldIcon,
  PanelOpenIcon,
  PanelSideIcon,
  PlayersIcon,
  ScreenIcon,
  StageIcon,
  TableIcon
} from '@/presentation/components/icons'
import { LabelTip } from '@/presentation/components/label-tip'
import { MenuSeatRows } from '@/presentation/components/menu-seat-rows'
import { useDeployedBuild } from '@/presentation/components/use-deployed-build'
import { useLastShown } from '@/presentation/components/use-last-shown'
import { useTranslate } from '@/presentation/i18n/i18n-provider'
import type { PlainTranslationKey } from '@/presentation/i18n/translation'
import { useOfferPanel } from '@/presentation/room-actions/room-actions-provider'
import { DESK_SCREEN_QUERY } from '@/presentation/styles/wide-screen'

import './host-panel.sass'

/** The panel's own tabs, in the order they stand. */
export type PanelTab = 'game' | 'players' | 'room' | 'table'

/** What a narrow console shows: the game itself, or one of the panel's tabs in its place. */
export type NarrowScreen = PanelTab | 'stage'

/** A desk's tabs: the panel's own, then this screen's, which the menu holds off the desk. */
type DeskTab = PanelTab | 'screen'

type PanelTabFace<Id extends DeskTab = PanelTab> = {
  heading: PlainTranslationKey
  icon: React.FC
  id: Id
  label: PlainTranslationKey
}

const PANEL_TABS: readonly PanelTabFace[] = [
  {
    heading: 'host.game.label',
    icon: DiceIcon,
    id: 'game',
    label: 'host.panel.tabs.game'
  },
  {
    heading: 'host.setup.group.table',
    icon: TableIcon,
    id: 'table',
    label: 'host.panel.tabs.table'
  },
  {
    heading: 'host.setup.group.room',
    icon: ControlsIcon,
    id: 'room',
    label: 'host.panel.tabs.room'
  },
  {
    heading: 'host.panel.tabs.players',
    icon: PlayersIcon,
    id: 'players',
    label: 'host.panel.tabs.players'
  }
]

const SCREEN_TAB: PanelTabFace<'screen'> = {
  heading: 'host.panel.screen',
  icon: ScreenIcon,
  id: 'screen',
  label: 'host.panel.tabs.screen'
}

const DESK_TABS: readonly PanelTabFace<DeskTab>[] = [...PANEL_TABS, SCREEN_TAB]

const isPanelTab = (key: React.Key): key is PanelTab =>
  PANEL_TABS.some((tab) => tab.id === key)

const isDeskTab = (key: React.Key): key is DeskTab =>
  DESK_TABS.some((tab) => tab.id === key)

/**
 * What the menu holds on every other screen, as this screen's tab of the
 * panel: the exits are at the panel's foot, and the table's sound in its
 * room tab. The build is asked for as the tab is first drawn, as the menu
 * asks for it as it first opens.
 */
const ScreenTab: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  const build = useDeployedBuild(true)

  return (
    <div className='menu-items screen-items'>
      <AppMenuItems
        build={build}
        close={onDone}
        hasExits={false}
        seatRows={<MenuSeatRows />}
      />
    </div>
  )
}

const storedFoldOrNone = (): boolean | null => {
  const stored = readStoredPanelFolded()

  return stored.status === 'success' ? stored.data : null
}

const storedSideOrRight = (): PanelSide => {
  const stored = readStoredPanelSide()

  return stored.status === 'success' ? stored.data : 'right'
}

type HostPanelProps = {
  /** The console's page — its header, its stage and the phase's presses under it. */
  children: React.ReactNode
  /** The tab a wide panel opens on until the host picks one. */
  defaultTab: PanelTab
  /**
   * The lobby, whose invitation the table reads: a panel opened over it
   * stands beside it instead, rather than over the code and the square.
   */
  isLobby: boolean
  /**
   * The stage holds four tiles, which a screen lying down cannot spare a
   * column beside: off the desk, the bar steps aside until the round ends.
   */
  isStageFull: boolean
  /**
   * What a console off the desk opens on: the game, or a tab whose decision
   * the room is waiting on. `null` until the room's first view says which.
   * It is followed while the console sits on a desk, where no tab bar shows
   * it, and kept from the first time the tab bar does: a desk narrowed
   * mid-game opens on the game, never on the tab a lobby with no game
   * asked for.
   */
  narrowStart: NarrowScreen | null
  /** Shown on the players' tab, so a folded rail still counts who arrived. */
  playerCount: number
  /**
   * What each tab holds, or `null` before the room's first view: the panel
   * stands empty rather than absent, so the stage beside it is laid out at
   * its final width from the first frame, and holds its arrival until they
   * come, so it slides in once, filled.
   */
  tabs: Record<PanelTab, React.ReactNode> | null
}

/**
 * The host's controls on a screen only the host sees. On a desk, the one
 * door the host opens: the corner's menu opens the panel over the stage, its
 * four tabs and this screen's last, closed by its cross, by Escape or by a
 * press on the stage, and never over the phase's presses. Kept beside the
 * stage, and moved to the other edge, at the host's word and never on its
 * own; both are remembered on this machine. Off it, a tab bar — along the foot, or down the
 * side of a screen lying down — whose first tab is the game itself, each tab
 * replacing the whole screen: a panel sliding in over a phone hides the stage
 * it is setting up.
 *
 * The phase's presses are never in here: they stay under the stage, so a
 * folded panel or another tab never hides what the room is waiting on.
 */
export const HostPanel: React.FC<HostPanelProps> = ({
  children,
  defaultTab,
  isLobby,
  isStageFull,
  narrowStart,
  playerCount,
  tabs
}) => {
  const translate = useTranslate()
  const isDesk = useMediaQuery(DESK_SCREEN_QUERY)
  const [isFolded, setIsFolded] = useState(storedFoldOrNone)
  const [side, setSide] = useState(storedSideOrRight)
  const [chosenTab, setChosenTab] = useState<DeskTab | null>(null)
  const [shownScreen, setScreen] = useState<NarrowScreen | null>(null)
  const [isStageBack, setIsStageBack] = useState(false)
  const [isOpen, setIsOpen] = useState<boolean | null>(null)
  const screen = shownScreen ?? narrowStart ?? 'stage'
  const wideTab = chosenTab ?? defaultTab
  // Over the stage unless the host asked for it beside: a host who never
  // chose plays on the one screen, which the table reads whole.
  const isOver = isDesk && isFolded !== false
  const isShownOver = isOver && isOpen === true

  // Decided once, on the first view: open where the table waits for its
  // game, closed where the game is already set.
  if (isOpen === null && narrowStart !== null) {
    setIsOpen(narrowStart === 'game')
  }

  if (!isDesk && shownScreen === null && narrowStart !== null) {
    setScreen(narrowStart)
  }

  if (isDesk && isStageBack) {
    setIsStageBack(false)
  }

  const fold = (next: boolean) => {
    writeStoredPanelFolded(next)
    moveLayout(() => {
      flushSync(() => {
        setIsFolded(next)
        setIsOpen(false)
      })
    })
  }

  // Not a layout move: the stage stays where it is under a panel sliding
  // over it, and the lobby gives it room at the panel's own pace.
  const openOver = (next: boolean) => {
    setIsOpen(next)
  }

  // A panel the lobby opened beside the invitation goes as the game starts:
  // over the first round it would hide what the table came to see.
  const [wasLobby, setWasLobby] = useState(isLobby)

  if (wasLobby !== isLobby) {
    setWasLobby(isLobby)

    if (!isLobby) {
      setIsOpen(false)
    }
  }

  // The corner's menu opens the panel on a desk, as the one door to
  // everything the host can open: over the stage on the tab last shown,
  // or, beside it, on this screen's tab, which is what the menu holds on
  // every other screen.
  const show = useCallback(() => {
    if (isFolded === false) {
      moveLayout(() => {
        flushSync(() => {
          setChosenTab('screen')
        })
      })
    } else {
      setIsOpen(true)
    }
  }, [isFolded])

  useOfferPanel(isDesk ? show : null)

  // Closed by Escape, and by a press on the stage — never on the phase's
  // presses under it, which the panel leaves uncovered for that reason, nor
  // on anything portalled out of it, a list it opened included.
  useEffect(() => {
    if (!isShownOver) {
      return
    }

    const close = () => {
      const hadFocus = document.activeElement?.closest('.host-panel') != null

      setIsOpen(false)

      if (hadFocus) {
        document.querySelector<HTMLElement>('.app-menu .trigger')?.focus()
      }
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !event.defaultPrevented) {
        close()
      }
    }

    const onPointerDown = (event: PointerEvent) => {
      const target = event.target

      if (
        target instanceof Element &&
        target.closest('.host-desk > #main, .host-desk > .board-track') !==
          null &&
        target.closest('#main > footer') === null
      ) {
        close()
      }
    }

    // Opened from the menu, the focus follows into the panel, on its tab.
    if (document.activeElement?.closest('.app-menu') != null) {
      document
        .querySelector<HTMLElement>(
          '.host-panel [role="tab"][aria-selected="true"]'
        )
        ?.focus()
    }

    document.addEventListener('keydown', onKeyDown)
    document.addEventListener('pointerdown', onPointerDown)

    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('pointerdown', onPointerDown)
    }
  }, [isShownOver])

  const moveTo = (next: PanelSide) => {
    writeStoredPanelSide(next)
    moveLayout(() => {
      flushSync(() => {
        setSide(next)
      })
    })
  }

  const badgeCount = useLastShown(playerCount > 0 ? playerCount : null) ?? 0

  const badge = (id: PanelTab) =>
    id === 'players' ? (
      <span
        aria-hidden={playerCount === 0 || undefined}
        className='tab-badge'
        data-shown={playerCount > 0 || undefined}
        key={badgeCount}
      >
        {badgeCount}
      </span>
    ) : null

  const foldLabel = translate(isOver ? 'host.panel.unfold' : 'host.panel.fold')

  const foldTool = (
    <ReactAriaButton
      className='panel-tool layout-tool'
      onPress={() => {
        fold(!isOver)
      }}
    >
      {isOver ? <PanelOpenIcon /> : <PanelFoldIcon />}
      {foldLabel}
    </ReactAriaButton>
  )

  const closeLabel = translate('host.panel.close')

  const closeTool = (
    <LabelTip isShown label={closeLabel}>
      <ReactAriaButton
        aria-label={closeLabel}
        className='panel-tool'
        onPress={() => {
          openOver(false)
        }}
      >
        <CrossIcon />
      </ReactAriaButton>
    </LabelTip>
  )

  const closeOver = () => {
    if (isOver) {
      openOver(false)
    }
  }

  const sideLabel = translate(
    side === 'right' ? 'host.panel.toLeft' : 'host.panel.toRight'
  )

  const sideTool = (
    <ReactAriaButton
      className='panel-tool layout-tool'
      onPress={() => {
        moveTo(side === 'right' ? 'left' : 'right')
      }}
    >
      <PanelSideIcon />
      {sideLabel}
    </ReactAriaButton>
  )

  const hasExits = isDesk && wideTab !== 'screen'

  return (
    <div
      className='host-desk'
      data-folded={isOver || undefined}
      data-lobby={isLobby || undefined}
      data-open={isShownOver || undefined}
      data-screen={isDesk ? undefined : screen}
      data-side={isOver ? 'right' : side}
      data-stage-back={isStageBack || undefined}
      data-stage-full={isStageFull || undefined}
    >
      {children}
      <aside
        aria-label={translate('host.panel.label')}
        className='host-panel'
        data-waiting={tabs === null || undefined}
        inert={(isOver && !isShownOver) || undefined}
      >
        <Tabs
          onSelectionChange={(key) => {
            if (!isDesk) {
              replaceScreen(() => {
                flushSync(() => {
                  setScreen(isPanelTab(key) ? key : 'stage')
                  setIsStageBack(!isPanelTab(key))
                })
              })
            } else if (isDeskTab(key)) {
              moveLayout(() => {
                flushSync(() => {
                  setChosenTab(key)
                })
              })
            }
          }}
          selectedKey={isDesk ? wideTab : screen}
        >
          <div className='panel-head'>
            <TabList
              aria-label={translate('host.panel.label')}
              className='panel-tabs'
            >
              {!isDesk && (
                <Tab className='panel-tab' id='stage'>
                  <StageIcon />
                  {translate('host.panel.tabs.stage')}
                </Tab>
              )}
              {(isDesk ? DESK_TABS : PANEL_TABS).map(
                ({ icon: Icon, id, label }) => (
                  <Tab className='panel-tab' id={id} key={id}>
                    <Icon />
                    {translate(label)}
                    {id === 'players' ? badge(id) : null}
                  </Tab>
                )
              )}
            </TabList>
            {isOver && closeTool}
          </div>
          {PANEL_TABS.map(({ heading, id }) => (
            <TabPanel className='panel-screen' id={id} key={id}>
              <h2>{translate(heading)}</h2>
              {tabs?.[id]}
            </TabPanel>
          ))}
          {isDesk && (
            <TabPanel className='panel-screen' id={SCREEN_TAB.id}>
              <h2>{translate(SCREEN_TAB.heading)}</h2>
              <ScreenTab onDone={closeOver} />
            </TabPanel>
          )}
          {isDesk && (
            <div className='panel-foot'>
              {hasExits && (
                <div className='menu-items'>
                  <RoomExit onDone={closeOver} size='small' />
                </div>
              )}
              {/* Chosen once and rarely again, so they wait at the foot
                  rather than beside the tabs. */}
              <div className='layout-tools'>
                {foldTool}
                {!isOver && sideTool}
              </div>
            </div>
          )}
        </Tabs>
      </aside>
    </div>
  )
}
