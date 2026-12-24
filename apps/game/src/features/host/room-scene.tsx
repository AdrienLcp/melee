import { useMediaQuery } from '@adrienlcp/browser/react'
import type React from 'react'
import { useEffect, useRef, useState } from 'react'
import { ToggleButton, ToggleButtonGroup } from 'react-aria-components'

import type { RoomCode } from '@melee/protocol/identifiers'
import { type HostRoomView, MAX_PLAYERS_PER_ROOM } from '@melee/protocol/room'
import type { Speaker, WallScreen } from '@melee/protocol/sound'

import { launchesWithHostSeated } from '@melee/core/room/play-right-away'
import { isRoundInPlay } from '@melee/core/room/room-phase'

import { prefersReducedMotion } from '@/infrastructure/browser'
import { inviteUrlFor, wallUrlFor } from '@/infrastructure/router/navigation'
import { Button } from '@/presentation/components/button'
import { HandOverDoor } from '@/presentation/components/hand-over-door'
import {
  IdentifyIcon,
  PlusIcon,
  ScreenIcon
} from '@/presentation/components/icons'
import { Link } from '@/presentation/components/link'
import { Pawn } from '@/presentation/components/pawn'
import { SegmentedControl } from '@/presentation/components/segmented-control'
import { WallPairingForm } from '@/presentation/components/wall-pairing-form'
import { useTranslate } from '@/presentation/i18n/i18n-provider'
import { useRoomActions } from '@/presentation/room-actions/room-actions-provider'
import { DESK_SCREEN_QUERY } from '@/presentation/styles/wide-screen'

import { HostSeat } from './host-seat'
import { RoomRecovery } from './room-recovery'
import { useCrossFadeOnReshape } from './use-cross-fade-on-reshape'

import './room-scene.sass'

type Spot = 'here' | 'seat' | 'wall'

/** Where the others sit round the table top, in percent of its box: the rim, clear of the count in the middle. */
const RIM: readonly (readonly [number, number])[] = [
  [12, 34],
  [30, 10],
  [50, 6],
  [70, 10],
  [88, 34],
  [86, 72],
  [14, 72]
]

const isSpot = (key: React.Key): key is Spot =>
  key === 'here' || key === 'seat' || key === 'wall'

type RoomSceneProps = {
  isLive: boolean
  /** Has the clip and the cues play here or on one wall. */
  onChooseSpeaker: (speaker: Speaker) => void
  /** Lets every wall go, so this screen is the room's speaker again. */
  onDismissWall: () => void
  /** Has every wall show its own number for a moment. */
  onIdentifyWalls: () => void
  onLeaveSeat: () => void
  onTakeSeat: (nickname: string) => void
  view: HostRoomView
}

/** The box an element scrolls in: its nearest ancestor that scrolls, or the page. */
const scrollerOf = (element: HTMLElement): HTMLElement => {
  for (let at = element.parentElement; at !== null; at = at.parentElement) {
    const { overflowY } = getComputedStyle(at)

    if (
      (overflowY === 'auto' || overflowY === 'scroll') &&
      at.scrollHeight > at.clientHeight
    ) {
      return at
    }
  }

  return document.scrollingElement instanceof HTMLElement
    ? document.scrollingElement
    : document.documentElement
}

/**
 * How much further its box must be able to scroll for the field to stand in
 * its middle: a field near the end of the page otherwise stops at the foot of
 * the screen, since nothing below it lets it climb higher.
 */
const roomToCentre = (field: HTMLElement): number => {
  const scroller = scrollerOf(field)
  const isPage = scroller === document.scrollingElement
  const view = isPage
    ? { height: window.innerHeight, top: 0 }
    : scroller.getBoundingClientRect()
  const { height, top } = field.getBoundingClientRect()
  const wanted =
    scroller.scrollTop + top + height / 2 - (view.top + view.height / 2)

  return Math.max(
    0,
    Math.ceil(wanted - (scroller.scrollHeight - scroller.clientHeight))
  )
}

/**
 * The room drawn from above, as the one place the console says what each
 * screen is for: the room's own screen, the table with everyone else at it,
 * and the host's side — a seat and this screen. Each shape is the button for
 * what it does, and the pick opens under the drawing.
 *
 * It never suggests a second screen is needed: with no wall, this screen is
 * said to show the game, and the ways to add one are offered, not asked for.
 */
export const RoomScene: React.FC<RoomSceneProps> = ({
  isLive,
  onChooseSpeaker,
  onDismissWall,
  onIdentifyWalls,
  onLeaveSeat,
  onTakeSeat,
  view
}) => {
  const translate = useTranslate()
  const hasWall = view.isWallConnected
  const [pick, setPick] = useState<Spot>('here')
  const seatedAs =
    view.players.find((player) => player.id === view.youId)?.nickname ?? null
  const others = view.players.filter((player) => player.id !== view.youId)
  const detail = useRef<HTMLElement>(null)

  useCrossFadeOnReshape({
    box: detail,
    shape: `${pick} ${seatedAs !== null} ${hasWall} ${isRoundInPlay(view.phase)}`
  })

  // Every press of the big screen, the second one included, which the group
  // keeps selected and so reports no change: once the detail has drawn its
  // field, the caret goes into the code and the field is brought to the middle.
  const [wallPresses, setWallPresses] = useState(0)

  useEffect(() => {
    if (wallPresses === 0) {
      return
    }

    const field = detail.current?.querySelector<HTMLInputElement>(
      'input[name="wallCode"]'
    )

    if (field == null) {
      return
    }

    field.focus({ preventScroll: true })

    // After the detail's height has glided to its own: scrolled from the
    // height it is leaving, the page stops short of the field.
    let isCurrent = true
    const glides = detail.current?.getAnimations() ?? []

    void Promise.allSettled(glides.map((glide) => glide.finished)).then(() => {
      if (isCurrent && detail.current !== null) {
        detail.current.style.setProperty(
          '--centring-room',
          `${roomToCentre(field)}px`
        )
        field.scrollIntoView({
          behavior: prefersReducedMotion() ? 'auto' : 'smooth',
          block: 'center'
        })
      }
    })

    return () => {
      isCurrent = false
    }
  }, [wallPresses])

  useEffect(() => {
    if (pick !== 'wall') {
      detail.current?.style.removeProperty('--centring-room')
    }
  }, [pick])

  return (
    <>
      <ToggleButtonGroup
        aria-label={translate('host.roomScene.label')}
        className='room-scene'
        disallowEmptySelection
        onSelectionChange={(keys) => {
          const [key] = keys

          if (key !== undefined && isSpot(key)) {
            setPick(key)
          }
        }}
        selectedKeys={[pick]}
        selectionMode='single'
      >
        <ToggleButton
          aria-controls='room-spot-detail'
          className='spot wall'
          data-absent={!hasWall || undefined}
          id='wall'
          onPress={() => setWallPresses((count) => count + 1)}
        >
          <span className='face'>
            {hasWall ? <ScreenIcon /> : <PlusIcon />}
          </span>
          <span className='name'>{translate('host.roomScene.wall.name')}</span>
          <span className='state'>
            {hasWall
              ? translate('host.roomScene.wall.on', { count: view.wallCount })
              : translate('host.roomScene.wall.off')}
          </span>
        </ToggleButton>
        <div aria-hidden='true' className='table'>
          <span className='top' />
          {others.slice(0, RIM.length).map((player, index) => (
            <span
              className='other'
              key={player.id}
              style={{
                '--x': `${RIM[index]?.[0]}%`,
                '--y': `${RIM[index]?.[1]}%`
              }}
            >
              <Pawn seat={view.players.indexOf(player)} />
            </span>
          ))}
          <span className='count'>
            {others.length === 0
              ? translate(
                  seatedAs === null
                    ? 'host.roomScene.table.empty'
                    : 'host.roomScene.table.emptyButYou'
                )
              : translate('host.roomScene.table.count', {
                  count: others.length
                })}
          </span>
        </div>
        <div className='host-side'>
          <ToggleButton
            aria-controls='room-spot-detail'
            className='spot seat'
            data-absent={seatedAs === null || undefined}
            id='seat'
          >
            <span className='face'>
              {seatedAs === null ? (
                <PlusIcon />
              ) : (
                <Pawn
                  seat={view.players.findIndex((p) => p.id === view.youId)}
                />
              )}
            </span>
            <span className='name'>
              {translate('host.roomScene.seat.name')}
            </span>
            <span className='state'>
              {seatedAs ?? translate('host.roomScene.seat.free')}
            </span>
          </ToggleButton>
          <ToggleButton
            aria-controls='room-spot-detail'
            className='spot here'
            id='here'
          >
            <span className='face'>
              <span className='mark'>
                {translate('host.roomScene.here.mark')}
              </span>
            </span>
            <span className='name'>
              {translate('host.roomScene.here.name')}
            </span>
            <span className='state'>
              {translate('host.roomScene.here.state')}
            </span>
          </ToggleButton>
        </div>
      </ToggleButtonGroup>
      <section
        aria-live='polite'
        className='spot-detail'
        id='room-spot-detail'
        ref={detail}
      >
        {pick === 'wall' && (
          <WallDetail
            hasWall={hasWall}
            isLive={isLive}
            onChooseSpeaker={onChooseSpeaker}
            onDismissWall={onDismissWall}
            onIdentifyWalls={onIdentifyWalls}
            view={view}
          />
        )}
        {pick === 'seat' && (
          <SeatDetail
            isSeated={seatedAs !== null}
            onLeaveSeat={onLeaveSeat}
            onTakeSeat={onTakeSeat}
            view={view}
          />
        )}
        {pick === 'here' && (
          <HereDetail
            hasWall={hasWall}
            isSeated={seatedAs !== null}
            onChooseSpeaker={onChooseSpeaker}
            onIdentifyWalls={onIdentifyWalls}
            view={view}
          />
        )}
      </section>
    </>
  )
}

/**
 * Folded behind a press: the square hands the table to whoever
 * scans it, and this tab is often open on the screen the whole room is facing.
 */
const HandOverWay: React.FC<{ roomCode: RoomCode }> = ({ roomCode }) => {
  const { handOver } = useRoomActions()

  return handOver === null ? null : (
    <HandOverDoor onOpen={handOver} roomCode={roomCode} />
  )
}

/**
 * The room's screen opened beside the console on this machine: a new tab, since
 * a plain navigation off the console would close its socket and the server
 * cannot tell that from a closed tab. That tab can be dragged onto the screen
 * wired to the projector — the invitation for a crowd that only has to get in,
 * the wall for the whole game.
 */
const TabWay: React.FC<{ roomCode: RoomCode }> = ({ roomCode }) => {
  const translate = useTranslate()

  return (
    <div className='way'>
      <h4>{translate('host.roomScene.wall.tabTitle')}</h4>
      <Link
        href={wallUrlFor(roomCode)}
        rel='noreferrer'
        target='_blank'
        variant='underlined'
      >
        {translate('wall.menu.openHere')}
      </Link>
      <Link
        href={inviteUrlFor(roomCode)}
        rel='noreferrer'
        target='_blank'
        variant='underlined'
      >
        {translate('invite.project')}
      </Link>
    </div>
  )
}

const CONSOLE_SPEAKER = 'console'
const EVERY_SCREEN = 'everywhere'

const speakerOf = (value: string): Speaker =>
  value === CONSOLE_SPEAKER || value === EVERY_SCREEN
    ? { kind: value }
    : { kind: 'wall', wallId: value }

/**
 * Where the room hears the game: one screen, because two a few metres apart
 * are an echo, or all of them for a table that is not in one room. Only the
 * default: each screen's own menu turns its sound on or off after that. How
 * loud is the slider's over the drawing, which reaches every screen but a
 * player's.
 */
const SoundWay: React.FC<{
  onChooseSpeaker: (speaker: Speaker) => void
  onIdentifyWalls: () => void
  soundsEverywhere: boolean
  walls: readonly WallScreen[]
}> = ({ onChooseSpeaker, onIdentifyWalls, soundsEverywhere, walls }) => {
  const translate = useTranslate()
  const speaking = soundsEverywhere
    ? EVERY_SCREEN
    : (walls.find((wall) => wall.isSpeaker)?.id ?? CONSOLE_SPEAKER)

  return (
    <div className='way sound'>
      <div className='sound-head'>
        <h4>{translate('host.roomScene.sound.title')}</h4>
        {walls.length > 1 && (
          <Button
            aria-label={translate('host.roomScene.sound.identify')}
            onPress={onIdentifyWalls}
            size='small'
            variant='outlined'
          >
            <IdentifyIcon />
          </Button>
        )}
      </div>
      <SegmentedControl
        label={translate('host.roomScene.sound.playsOn')}
        onChange={(value) => {
          onChooseSpeaker(speakerOf(value))
        }}
        options={[
          {
            label: translate('host.roomScene.sound.here'),
            value: CONSOLE_SPEAKER
          },
          ...walls.map((wall) => ({
            glyph: (
              <span
                aria-hidden='true'
                className='wall-shape'
                data-known={wall.aspect !== null || undefined}
                style={{ '--aspect': wall.aspect ?? 1 }}
              />
            ),
            label:
              walls.length === 1
                ? translate('host.roomScene.sound.wall')
                : translate('host.roomScene.sound.wallNumbered', {
                    number: wall.number
                  }),
            value: wall.id
          })),
          {
            label: translate('host.roomScene.sound.everywhere'),
            value: EVERY_SCREEN
          }
        ]}
        value={speaking}
      />
    </div>
  )
}

const WallDetail: React.FC<{
  hasWall: boolean
  isLive: boolean
  onChooseSpeaker: (speaker: Speaker) => void
  onDismissWall: () => void
  onIdentifyWalls: () => void
  view: HostRoomView
}> = ({
  hasWall,
  isLive,
  onChooseSpeaker,
  onDismissWall,
  onIdentifyWalls,
  view
}) => {
  const translate = useTranslate()
  const isDesk = useMediaQuery(DESK_SCREEN_QUERY)

  if (hasWall) {
    return (
      <>
        <h3>{translate('host.roomScene.wall.titleOn')}</h3>
        <p className='lines'>
          {translate('host.roomScene.wall.linesOn', { count: view.wallCount })}
        </p>
        <Button
          isDisabled={!isLive}
          onPress={onDismissWall}
          size='small'
          variant='underlined'
        >
          {translate('host.roomScene.wall.dismiss', { count: view.wallCount })}
        </Button>
        <SoundWay
          onChooseSpeaker={onChooseSpeaker}
          onIdentifyWalls={onIdentifyWalls}
          soundsEverywhere={view.soundsEverywhere}
          walls={view.walls}
        />
        <div className='way'>
          <h4>{translate('host.roomScene.wall.anotherTitle')}</h4>
          <WallPairingForm
            description={translate('host.roomScene.wall.anotherLines')}
            roomCode={view.code}
          />
        </div>
      </>
    )
  }

  return (
    <>
      <h3>{translate('host.roomScene.wall.titleOff')}</h3>
      <p className='lines'>{translate('host.roomScene.wall.linesOff')}</p>
      <div className='way'>
        <h4>{translate('host.roomScene.wall.pairTitle')}</h4>
        <WallPairingForm
          description={translate('host.roomScene.wall.pairLines')}
          roomCode={view.code}
        />
      </div>
      <TabWay roomCode={view.code} />
      {isDesk && <HandOverWay roomCode={view.code} />}
    </>
  )
}

/**
 * The seat waits out a round in play, because taking it reopens the socket
 * beneath a running clip; and at an empty table the launch takes it itself,
 * so the form would be a second way to do the same thing.
 */
const SeatDetail: React.FC<{
  isSeated: boolean
  onLeaveSeat: () => void
  onTakeSeat: (nickname: string) => void
  view: HostRoomView
}> = ({ isSeated, onLeaveSeat, onTakeSeat, view }) => {
  const translate = useTranslate()
  const launchSeats =
    view.phase === 'lobby' &&
    launchesWithHostSeated({
      seated: view.players.length,
      settings: view.settings
    })

  return (
    <>
      <h3>
        {translate(
          isSeated
            ? 'host.roomScene.seat.titleTaken'
            : 'host.roomScene.seat.title'
        )}
      </h3>
      {!isSeated && (
        <p className='lines'>{translate('host.roomScene.seat.lines')}</p>
      )}
      {isRoundInPlay(view.phase) && !isSeated ? (
        <p className='lines'>
          {translate('host.roomScene.seat.betweenRounds')}
        </p>
      ) : launchSeats ? (
        <p className='lines'>{translate('host.roomScene.seat.launchSeats')}</p>
      ) : !isSeated && view.players.length >= MAX_PLAYERS_PER_ROOM ? (
        <p className='lines'>{translate('error.room_full')}</p>
      ) : (
        <HostSeat
          onLeaveSeat={onLeaveSeat}
          onTakeSeat={onTakeSeat}
          view={view}
        />
      )}
    </>
  )
}

const HereDetail: React.FC<{
  hasWall: boolean
  isSeated: boolean
  onChooseSpeaker: (speaker: Speaker) => void
  onIdentifyWalls: () => void
  view: HostRoomView
}> = ({ hasWall, isSeated, onChooseSpeaker, onIdentifyWalls, view }) => {
  const translate = useTranslate()
  const isDesk = useMediaQuery(DESK_SCREEN_QUERY)

  return (
    <>
      <h3>{translate('host.roomScene.here.name')}</h3>
      <p className='lines'>
        <strong>{translate('host.roomScene.here.runs')}</strong>
        {!hasWall && ` ${translate('host.roomScene.here.showsGame')}`}
        {isSeated && ` ${translate('host.roomScene.here.playsToo')}`}
      </p>
      {!hasWall && isDesk && <HandOverWay roomCode={view.code} />}
      <SoundWay
        onChooseSpeaker={onChooseSpeaker}
        onIdentifyWalls={onIdentifyWalls}
        soundsEverywhere={view.soundsEverywhere}
        walls={view.walls}
      />
      <RoomRecovery roomCode={view.code} />
    </>
  )
}
