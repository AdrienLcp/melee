import { useMediaQuery } from '@adrienlcp/browser/react'
import type React from 'react'
import { useCallback, useEffect, useId, useState } from 'react'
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
  readStoredPanelFolded,
  writeStoredPanelFolded
} from '@/infrastructure/storage/preferences-storage'
import {
  CrossIcon,
  DiceIcon,
  PanelFoldIcon,
  PanelOpenIcon,
  PlayersIcon,
  SoundIcon,
  StageIcon,
  TableRulesIcon
} from '@/presentation/components/icons'
import { LabelTip } from '@/presentation/components/label-tip'
import { useLastShown } from '@/presentation/components/use-last-shown'
import { useTranslate } from '@/presentation/i18n/i18n-provider'
import type { PlainTranslationKey } from '@/presentation/i18n/translation'
import { useOfferPanelDoor } from '@/presentation/room-actions/room-actions-provider'
import { DESK_SCREEN_QUERY } from '@/presentation/styles/wide-screen'

import './host-panel.sass'

/** The panel's own tabs, in the order they stand. */
export type PanelTab = 'game' | 'players' | 'room' | 'table'

/** What a narrow console shows: the game itself, or one of the panel's tabs in its place. */
export type NarrowScreen = PanelTab | 'stage'

/**
 * How a desk's panel stands: put away behind the corner's press, hung under
 * it over the stage, or beside the stage, which makes room for it.
 */
type DeskPanel = 'beside' | 'closed' | 'over'

type PanelTabFace = {
  heading: PlainTranslationKey
  icon: React.FC
  id: PanelTab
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
    icon: TableRulesIcon,
    id: 'table',
    label: 'host.panel.tabs.table'
  },
  {
    heading: 'host.setup.group.room',
    icon: SoundIcon,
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

const isPanelTab = (key: React.Key): key is PanelTab =>
  PANEL_TABS.some((tab) => tab.id === key)

/**
 * Hands the focus back to the corner's press when the panel holding it is
 * put away: left inside, it is lost with the panel going inert.
 */
const returnFocusToDoor = (): void => {
  if (document.activeElement?.closest('.host-panel') != null) {
    document.querySelector<HTMLElement>('.app-menu .panel-door')?.focus()
  }
}

/** What a panel shows that the phase decides: its tab until the host picks one, and its pin. */
type PanelFace = {
  hasPin: boolean
  tab: PanelTab
}

const isSameFace = (left: PanelFace, right: PanelFace): boolean =>
  left.hasPin === right.hasPin && left.tab === right.tab

const storedFoldOrNone = (): boolean | null => {
  const stored = readStoredPanelFolded()

  return stored.status === 'success' ? stored.data : null
}

type HostPanelProps = {
  /** The console's page — its header, its stage and the phase's presses under it. */
  children: React.ReactNode
  /** The tab a wide panel opens on until the host picks one. */
  defaultTab: PanelTab
  /**
   * The lobby, whose invitation the table reads: a panel opened there
   * stands beside it, never over the code and the square.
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
  /** Shown on the players' tab, which counts who arrived under any other. */
  playerCount: number
  /**
   * What each tab holds, or `null` before the room's first view: off the
   * desk the tab bar holds its arrival until they come, so it slides in
   * once, with the stage.
   */
  tabs: Record<PanelTab, React.ReactNode> | null
}

/**
 * The host's settings on a screen only the host sees. On a desk, behind a
 * press of their own in the corner, beside the menu: the panel hangs under
 * it over the stage, which keeps its whole width, from under the header
 * down to the phase's presses, and is put away by that press, its cross,
 * Escape or a press on the stage. Before the game starts, or kept beside at
 * the host's word — remembered on this machine — the stage makes room for
 * it instead. Off the desk, a tab bar — along the foot, or down the side of
 * a screen lying down — whose first tab is the game itself, each tab
 * replacing the whole screen: a panel sliding in over a phone hides the
 * stage it is setting up.
 *
 * The phase's presses are never in here, nor the game's exits, which the
 * menu holds on every screen: they stay where a panel put away or another
 * tab never hides what the room is waiting on.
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
  const panelId = useId()
  const isDesk = useMediaQuery(DESK_SCREEN_QUERY)
  const [isFolded, setIsFolded] = useState(storedFoldOrNone)
  const [chosenTab, setChosenTab] = useState<PanelTab | null>(null)
  const [shownScreen, setScreen] = useState<NarrowScreen | null>(null)
  const [isStageBack, setIsStageBack] = useState(false)
  const [isOpen, setIsOpen] = useState<boolean | null>(null)
  const screen = shownScreen ?? narrowStart ?? 'stage'
  const wideTab = chosenTab ?? defaultTab
  // Over the stage unless the host asked for it beside: a host who never
  // chose plays on the one screen, which the table reads whole.
  const isKeptBeside = isFolded === false
  const openAs: DeskPanel = isLobby || isKeptBeside ? 'beside' : 'over'
  const deskPanel: DeskPanel | null = isDesk
    ? isOpen === true
      ? openAs
      : 'closed'
    : null
  const isOver = deskPanel === 'over'

  // Decided once, on the first view: open where the table waits for its
  // game or the host keeps the panel beside, closed where the game is set.
  if (isOpen === null && narrowStart !== null) {
    setIsOpen(narrowStart === 'game' || isKeptBeside)
  }

  if (!isDesk && shownScreen === null && narrowStart !== null) {
    setScreen(narrowStart)
  }

  if (isDesk && isStageBack) {
    setIsStageBack(false)
  }

  // One move: the stage gives the panel its room, or takes it back.
  const fold = (next: boolean) => {
    writeStoredPanelFolded(next)
    moveLayout(() => {
      flushSync(() => {
        setIsFolded(next)
      })
    })
  }

  // A panel the lobby opened beside the invitation goes as the game starts:
  // over the first round it would hide what the table came to see. And a
  // table sent back to choose its game finds the panel open on that choice,
  // as the first view does: put away, the lobby asked for a game with
  // nowhere on it to pick one.
  const [wasLobby, setWasLobby] = useState(isLobby)

  if (wasLobby !== isLobby) {
    setWasLobby(isLobby)

    if (!isLobby && !isKeptBeside) {
      setIsOpen(false)
    }

    if (isLobby && narrowStart === 'game') {
      setIsOpen(true)
      setChosenTab(null)
    }
  }

  // A panel put away keeps the face it had while it goes: the game starting
  // changes its tab and hands it a pin, which popped in a panel fading off.
  // Never read in the pass that leaves the lobby, where it is still open.
  const face: PanelFace = { hasPin: !isLobby, tab: wideTab }
  const openFace = useLastShown(
    isOpen === true && wasLobby === isLobby ? face : null,
    isSameFace
  )
  const { hasPin, tab: shownTab } = isOpen === true ? face : (openFace ?? face)

  // Kept beside a round, it comes and goes as a layout move, the stage laid
  // out again under it in one step. Everywhere else the stylesheet moves it
  // and a press turns it back half-way: over the stage nothing else moves,
  // and the lobby gives it room at the panel's own pace.
  const isLaidOutAgain = isKeptBeside && !isLobby

  const toggle = useCallback(() => {
    const flip = () => {
      setIsOpen((open) => open !== true)
    }

    if (isLaidOutAgain) {
      moveLayout(() => {
        flushSync(flip)
      })
    } else {
      flip()
    }
  }, [isLaidOutAgain])

  const makeWay = useCallback(() => {
    if (isOver) {
      setIsOpen(false)
    }
  }, [isOver])

  useOfferPanelDoor(
    isDesk ? { isOpen: isOpen === true, makeWay, panelId, toggle } : null
  )

  // Opened from the corner, the focus follows into the panel, on its tab.
  // Over the stage it is put away by Escape, and by a press on the stage —
  // never on the phase's presses under it, which the panel leaves uncovered
  // for that reason, nor on anything portalled out of it, a list it opened
  // included.
  useEffect(() => {
    if (deskPanel === null || deskPanel === 'closed') {
      return
    }

    if (document.activeElement?.closest('.app-menu') != null) {
      document
        .querySelector<HTMLElement>(
          '.host-panel [role="tab"][aria-selected="true"]'
        )
        ?.focus()
    }

    if (deskPanel !== 'over') {
      return
    }

    const close = () => {
      returnFocusToDoor()
      setIsOpen(false)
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

    document.addEventListener('keydown', onKeyDown)
    document.addEventListener('pointerdown', onPointerDown)

    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('pointerdown', onPointerDown)
    }
  }, [deskPanel])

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

  const foldLabel = translate(
    isKeptBeside ? 'host.panel.fold' : 'host.panel.unfold'
  )
  const closeLabel = translate('host.panel.close')

  return (
    <div
      className='host-desk'
      data-lobby={isLobby || undefined}
      data-panel={deskPanel ?? undefined}
      data-screen={isDesk ? undefined : screen}
      data-stage-back={isStageBack || undefined}
      data-stage-full={isStageFull || undefined}
    >
      {children}
      <aside
        aria-label={translate('host.panel.label')}
        className='host-panel'
        data-waiting={tabs === null || undefined}
        id={panelId}
        inert={deskPanel === 'closed' || undefined}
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
            } else if (isPanelTab(key)) {
              moveLayout(() => {
                flushSync(() => {
                  setChosenTab(key)
                })
              })
            }
          }}
          selectedKey={isDesk ? shownTab : screen}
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
              {PANEL_TABS.map(({ icon: Icon, id, label }) => (
                <Tab className='panel-tab' id={id} key={id}>
                  <Icon />
                  {translate(label)}
                  {id === 'players' ? badge(id) : null}
                </Tab>
              ))}
            </TabList>
            {/* Where it stands is the lobby's own before the game starts,
                so the choice waits for the first round. */}
            {isDesk && hasPin && (
              <LabelTip isShown label={foldLabel}>
                <ReactAriaButton
                  aria-label={foldLabel}
                  className='panel-tool'
                  onPress={() => {
                    fold(isKeptBeside)
                  }}
                >
                  {isKeptBeside ? <PanelFoldIcon /> : <PanelOpenIcon />}
                </ReactAriaButton>
              </LabelTip>
            )}
            {isDesk && (
              <LabelTip isShown label={closeLabel}>
                <ReactAriaButton
                  aria-label={closeLabel}
                  className='panel-tool'
                  onPress={() => {
                    returnFocusToDoor()
                    toggle()
                  }}
                >
                  <CrossIcon />
                </ReactAriaButton>
              </LabelTip>
            )}
          </div>
          {PANEL_TABS.map(({ heading, id }) => (
            <TabPanel className='panel-screen' id={id} key={id}>
              <h2>{translate(heading)}</h2>
              {tabs?.[id]}
            </TabPanel>
          ))}
        </Tabs>
      </aside>
    </div>
  )
}
