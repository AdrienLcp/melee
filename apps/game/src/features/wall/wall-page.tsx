import { useScreenAwake } from '@adrienlcp/browser/react'
import { WaitingStatus } from '@adrienlcp/react'
import type React from 'react'
import { useEffect, useEffectEvent, useState } from 'react'

import type { RoomCode } from '@melee/protocol/identifiers'

import { trackPawnsOf } from '@melee/core/board/track-pawns'
import { isEveningSilent } from '@melee/core/room/game-capabilities'

import { BandInvitation } from '@/features/host/band-invitation'
import { clipOfferOf, useClipNotice } from '@/features/host/clip-offer'
import { ConsoleSkeleton } from '@/features/host/console-skeleton'
import { JoinReminder } from '@/features/host/join-reminder'
import { RoomStage } from '@/features/host/room-stage'
import { type ArmingAsked, useRoundAudio } from '@/features/host/round-audio'
import { useSilentClipReport } from '@/features/host/silent-clip-report'
import { useSlateWall } from '@/features/host/use-slate-wall'
import { NotFoundPage } from '@/features/not-found/not-found-page'
import {
  blackSquareContent,
  blindtestHostContent,
  clipRouteFor
} from '@/helpers/round-content'
import { useWallConnection } from '@/infrastructure/messaging/use-wall-connection'
import {
  hostFromWallPathFor,
  paths,
  useReturnToWallPairing,
  useRoomCodeParam
} from '@/infrastructure/router/navigation'
import { useAmbientMusic } from '@/presentation/audio/ambient-music'
import { audibleVolume } from '@/presentation/audio/audible-volume'
import { useBuzzCue } from '@/presentation/audio/buzz-cue'
import { unlockCues } from '@/presentation/audio/cue-audio'
import { useOfferOwnSound } from '@/presentation/audio/own-sound'
import { useOwnSoundChoice } from '@/presentation/audio/own-sound-choice'
import { useTimerCue } from '@/presentation/audio/timer-cue'
import { useVolume } from '@/presentation/audio/volume-provider'
import { useChatVoice, useOfferChat } from '@/presentation/chat/table-chat'
import { BlackSquareTurn } from '@/presentation/components/black-square-turn'
import { BoardTrack } from '@/presentation/components/board-track'
import { Button } from '@/presentation/components/button'
import { ConnectionRefused } from '@/presentation/components/connection-refused'
import { DuelBadge } from '@/presentation/components/duel-badge'
import { SoundIcon } from '@/presentation/components/icons'
import { useWorldMapAhead } from '@/presentation/components/lazy-world-map'
import { LeavesInPlace } from '@/presentation/components/leaves-in-place'
import { Link } from '@/presentation/components/link'
import { Main } from '@/presentation/components/main'
import { PawnPiecesProvider } from '@/presentation/components/pawn-pieces'
import { RoundGame } from '@/presentation/components/round-game'
import { VisuallyHidden } from '@/presentation/components/visually-hidden'
import { useReportConnection } from '@/presentation/connection/connection-provider'
import { RoomDocumentTitle } from '@/presentation/head/room-document-title'
import { useTranslate } from '@/presentation/i18n/i18n-provider'
import { useGuestsNamed } from '@/presentation/i18n/use-guests-named'
import {
  NOBODY,
  useReportRoomActions
} from '@/presentation/room-actions/room-actions-provider'
import { fadeOffAStillCopy } from '@/presentation/still-copy'
import { useMarkingField } from '@/presentation/theme/use-marking-field'
import { usePhaseField } from '@/presentation/theme/use-phase-field'
import { useIdleChrome } from '@/presentation/use-idle-chrome'
import { useRoundDealt } from '@/presentation/use-round-dealt'

import { publishHostAwayHeight } from './host-away-height'
import { useAbsentFor } from './use-absent-for'
import { useWallShape } from './use-wall-shape'
import { WallIdentify } from './wall-identify'
import { useWallSoundCheck } from './wall-sound-check'
import { asRoomScreenView } from './wall-view'

import '@/features/host/host-console-page.sass'
import './wall-page.sass'

/**
 * The skeleton held whole over the first stage until that stage has replaced
 * it, then faded off: the console's landing (`fadeOffTheStage`).
 */
const fadeOffTheSkeleton = (): void => {
  const skeleton = document.querySelector<HTMLElement>(
    '.wall-page > .console-skeleton'
  )

  if (skeleton !== null && skeleton.getClientRects().length > 0) {
    fadeOffAStillCopy({
      className: 'stage-leaving-copy',
      element: skeleton,
      isFramed: true,
      isHeldUntilReplaced: true
    })
  }
}

/**
 * Long enough for a lid closing and reopening, or a phone's screen locking and
 * waking, to come and go without the wall saying anything about it.
 */
const HOST_AWAY_GRACE_MS = 5_000

export const WallPage: React.FC = () => {
  const roomCode = useRoomCodeParam()

  return roomCode === null ? <NotFoundPage /> : <Wall roomCode={roomCode} />
}

/**
 * The room on the screen everyone reads, with nobody at it: the same stage the
 * console draws, without a single control and without the answer, which the
 * server never sends here. One wall of several is the room's speaker, which
 * is the one thing it has to ask a hand for; the rest show the game in silence.
 * Every wall still arms its sound on arrival, so the one that inherits the
 * speaker can play at once.
 */
const Wall: React.FC<{ roomCode: RoomCode }> = ({ roomCode }) => {
  const translate = useTranslate()
  const [identifyAsks, setIdentifyAsks] = useState(0)
  const { say } = useChatVoice()
  const {
    clock,
    error,
    openings,
    send,
    status,
    view: roomView
  } = useWallConnection({
    fadeOffTheSkeleton,
    onChat: say,
    onIdentify: () => {
      setIdentifyAsks((previous) => previous + 1)
    },
    onSoundTest: (frame) => {
      onSoundTest(frame)
    },
    roomCode
  })
  const wallView = useGuestsNamed(roomView)
  const view = wallView === null ? null : asRoomScreenView(wallView)
  useOfferChat({ connection: null, view, youId: null })
  useWallShape({ openings, send })
  useWorldMapAhead(view?.settings.lineUp ?? [])
  const isSpeaker = wallView?.isSpeaker === true
  const ownSound = useOwnSoundChoice({
    role: 'wall',
    roomCode,
    soundsEverywhere: wallView?.soundsEverywhere === true
  })
  // The room's speaker, or a wall sounding beside it.
  const soundingView = isSpeaker || ownSound.isOn ? view : null
  const { volume: ownVolume } = useVolume()
  const volume = audibleVolume(wallView?.volume ?? ownVolume)
  const { isTesting: isTestingSound, onSoundTest } = useWallSoundCheck({
    send,
    volume
  })
  const slateWall = useSlateWall(view)
  const isRoundDealt = useRoundDealt(view)
  const isRefused = status === 'refused'
  const isLetGo = error?.code === 'wall_dismissed'
  const isHostAway = useAbsentFor({
    graceMs: HOST_AWAY_GRACE_MS,
    isAbsent: view !== null && !view.isHostConnected
  })

  useReportConnection({ clock, openings, refusal: error, status })
  useReturnToWallPairing(isLetGo)
  usePhaseField(view?.phase ?? null)
  useMarkingField(view?.phase === 'playing' && slateWall.isOnWall)
  useScreenAwake(!isRefused)
  useIdleChrome(!isRefused)

  const { canPlay, fault, refusal, unlock } = useRoundAudio({
    audioUrl: blindtestHostContent(soundingView)?.audioUrl ?? null,
    backupUrl: clipRouteFor({ roomCode, round: soundingView?.round }),
    clock,
    isSounding: isSpeaker || ownSound.isOn,
    joinsReveal: !isSpeaker,
    onClipEnded: (roundId) =>
      !isSpeaker || send({ roundId, type: 'speaker.clipEnded' }),
    view,
    volume
  })

  useSilentClipReport({
    fault,
    roundId: isSpeaker ? (view?.round?.id ?? null) : null,
    send
  })

  useBuzzCue({
    buzzedAt: soundingView?.round?.activeBuzz?.atServerTime ?? null,
    volume
  })
  useTimerCue({ clock, view: soundingView, volume })
  useAmbientMusic({ isTestingSound, view: soundingView, volume })
  useReportRoomActions({
    adjustScore: null,
    changeGame: null,
    closeRoom: null,
    endGame: null,
    handOver: null,
    invitation: null,
    isTestingSound: false,
    leaveSeat: null,
    pauseRound: null,
    pawnRoom: null,
    recolourPawn: null,
    refusedNickname: null,
    refusedRecolour: null,
    rename: null,
    revealRound: null,
    roomVolume: null,
    scoredPlayers: NOBODY,
    scoredTeams: NOBODY,
    seatNickname: null,
    setRoomVolume: null,
    setSoundtrack: null,
    soundtrack: null,
    testSound: null,
    trackLength: null
  })

  const armAudio = (asked: ArmingAsked) => {
    unlock(asked)
    unlockCues()
  }

  useOfferOwnSound(
    view === null || isSpeaker
      ? null
      : {
          hasVolume: false,
          isMissed: false,
          isPlaying: ownSound.isOn && canPlay,
          play: (isPlaying) => {
            ownSound.choose(isPlaying)
            armAudio('press')
          }
        }
  )

  // Tried once without a press, because a screen reached by a click inside
  // this tab already carries the browser's permission to play. When it does
  // not, the offer in the header stays until somebody presses it.
  const tryArmingUnasked = useEffectEvent(() => {
    armAudio('unasked')
  })

  useClipNotice({
    canPlay,
    offer: clipOfferOf({ fault, isSpeaker, view }),
    onUnlockAudio: () => {
      armAudio('press')
    },
    refusal
  })

  useEffect(() => {
    tryArmingUnasked()
  }, [])

  // A wall let go is already on its way back to offering a code, and a
  // refusal laid down for the page change to take away was a screen between.
  if (isRefused && !isLetGo) {
    return (
      <Main className='host-console-page wall-page'>
        <RoomDocumentTitle settings={view?.settings ?? null} />
        <div className='stage solo'>
          <ConnectionRefused error={error}>
            {error?.code === 'wall_not_paired' && (
              <Link href={paths.wallPairing} size='large' variant='filled'>
                {translate('wall.pairAgain')}
              </Link>
            )}
          </ConnectionRefused>
        </div>
      </Main>
    )
  }

  const spokenTurn = blackSquareContent(view?.round)?.spoken ?? null
  const isRoundOnScreen =
    view !== null && view.round !== null && view.phase !== 'finished'
  const roundIndex =
    view?.round == null || view.phase === 'finished'
      ? null
      : view.settings.roundCount === null
        ? translate('round.indexOpen', { index: view.round.index })
        : translate('round.index', {
            index: view.round.index,
            total: view.settings.roundCount
          })
  const isSoundOffered =
    !canPlay &&
    (view === null || (isSpeaker && !isEveningSilent(view.settings)))
  const isWayInShown =
    view !== null &&
    view.phase !== 'lobby' &&
    view.settings.teams.kind !== 'aloud'

  return (
    <PawnPiecesProvider view={view}>
      <Main
        className='host-console-page wall-page'
        data-round-dealt={isRoundDealt || undefined}
      >
        <RoomDocumentTitle settings={view?.settings ?? null} />
        <header>
          <RoundGame
            lineUp={view?.settings.lineUp ?? []}
            round={isRoundOnScreen ? view.round : null}
          />
          <LeavesInPlace value={roundIndex}>
            {(index) => (
              <p className='round-index'>
                <span key={index}>{index}</span>
              </p>
            )}
          </LeavesInPlace>
          <LeavesInPlace
            value={
              wallView !== null && wallView.wallCount > 1 ? wallView : null
            }
          >
            {(numbered) => (
              <p
                className='wall-number'
                data-speaker={numbered.isSpeaker || undefined}
              >
                <SoundIcon />
                <span aria-hidden='true'>
                  {translate('wall.number', { number: numbered.wallNumber })}
                </span>
                <VisuallyHidden elementType='span'>
                  {translate(
                    numbered.isSpeaker ? 'wall.numberSpeaking' : 'wall.number',
                    { number: numbered.wallNumber }
                  )}
                </VisuallyHidden>
              </p>
            )}
          </LeavesInPlace>
          <LeavesInPlace
            value={isRoundOnScreen ? (view.round?.duel ?? null) : null}
          >
            {(duel) =>
              view !== null && (
                <DuelBadge
                  duel={duel}
                  players={view.players}
                  seatId={view.youId}
                  teams={view.teams}
                />
              )
            }
          </LeavesInPlace>
          <LeavesInPlace value={isRoundOnScreen ? spokenTurn : null}>
            {(spoken) =>
              view !== null && (
                <BlackSquareTurn
                  players={view.players}
                  seatId={view.youId}
                  spoken={spoken}
                  teams={view.teams}
                />
              )
            }
          </LeavesInPlace>
          <LeavesInPlace value={isSoundOffered || null}>
            {() => (
              <Button
                className='sound-offer'
                onPress={() => {
                  armAudio('press')
                }}
                size='small'
                variant='outlined'
              >
                {translate('wall.sound')}
              </Button>
            )}
          </LeavesInPlace>
          <LeavesInPlace value={isWayInShown ? roomCode : null}>
            {(code) => <JoinReminder roomCode={code} />}
          </LeavesInPlace>
        </header>

        <aside
          className='host-away'
          data-shown={isHostAway || undefined}
          inert={!isHostAway}
          ref={publishHostAwayHeight}
        >
          <p>{translate('wall.hostAway.title')}</p>
          <Link
            href={hostFromWallPathFor(roomCode)}
            size='small'
            variant='outlined'
          >
            {translate('wall.hostAway.takeOver')}
          </Link>
        </aside>

        <WallIdentify
          asks={identifyAsks}
          number={wallView?.wallNumber ?? null}
        />

        {view === null ? (
          <>
            <ConsoleSkeleton isUnattended />
            <WaitingStatus label={translate('wall.arriving')} />
          </>
        ) : (
          <RoomStage
            clock={clock}
            controls={null}
            isBoardAround
            roomCode={roomCode}
            slateWall={slateWall}
            view={view}
          />
        )}
      </Main>
      {view !== null && (
        <BoardTrack board={view.settings.board} pawns={trackPawnsOf(view)} />
      )}
      <BandInvitation isShown={isWayInShown} roomCode={roomCode} />
    </PawnPiecesProvider>
  )
}
