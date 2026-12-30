import { useMediaQuery, useScreenAwake } from '@adrienlcp/browser/react'
import { WaitingStatus } from '@adrienlcp/react'
import type React from 'react'
import { useCallback, useEffect, useEffectEvent, useRef, useState } from 'react'
import { flushSync } from 'react-dom'

import { DEFAULT_BOARD_SETTINGS } from '@melee/protocol/board'
import type { ScoreChange, ScoreTarget } from '@melee/protocol/client-message'
import type { Deck } from '@melee/protocol/deck'
import type { HostToken, PlayerId, RoomCode } from '@melee/protocol/identifiers'
import type {
  HostRoomView,
  RoomSettings,
  Soundtrack
} from '@melee/protocol/room'

import { trackPawnsOf } from '@melee/core/board/track-pawns'
import {
  type ChallengeChoice,
  challengeHandOf,
  FIRST_HAND_LINE
} from '@melee/core/challenge/challenge-hand'
import { drawTargetSeconds } from '@melee/core/innerclock/target'
import { seatWithheldReason } from '@melee/core/room/game-modes'
import {
  askedIn,
  type HostPreferences,
  rememberSettings
} from '@melee/core/room/host-preferences'
import { launchesWithHostSeated } from '@melee/core/room/play-right-away'
import {
  type ReadyMadeLineUpId,
  readyMadeLineUpsFor,
  withReadyMadeFiled
} from '@melee/core/room/ready-made-line-ups'
import { isGameInPlay } from '@melee/core/room/room-phase'
import { withPreparedKey } from '@melee/core/slate/prepared-keys'

import { NotFoundPage } from '@/features/not-found/not-found-page'
import { ChoosingRound } from '@/features/player/choosing-round'
import { isWordRefusal } from '@/features/player/longest-word-answer'
import { isCalculationRefusal } from '@/features/player/make-number-answer'
import { isTryRefusal } from '@/features/player/mystery-word-answer'
import { StakedRound } from '@/features/player/staked-round'
import {
  blackSquareContent,
  longestWordContent,
  makeNumberContent,
  mysteryWordContent,
  blindtestHostContent,
  clipRouteFor,
  petitBacContent
} from '@/helpers/round-content'
import {
  hasPageBeenPressed,
  onEveryPress,
  replaceScreen
} from '@/infrastructure/browser'
import { useHostConnection } from '@/infrastructure/messaging/use-host-connection'
import {
  useCameFromWall,
  useHandedHostToken,
  usePageNavigation,
  useRoomCodeParam,
  wallPathFor
} from '@/infrastructure/router/navigation'
import {
  readStoredHostPreferences,
  writeStoredHostPreferences,
  writeStoredNickname
} from '@/infrastructure/storage/preferences-storage'
import {
  readPreparedSlateKeys,
  writePreparedSlateKeys
} from '@/infrastructure/storage/prepared-keys-storage'
import {
  forgetHostToken,
  forgetSeatNickname,
  forgetSessionId,
  readSeatNickname,
  writeHostToken,
  writeSeatNickname
} from '@/infrastructure/storage/session-storage'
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
import { DuelBadge } from '@/presentation/components/duel-badge'
import { useWorldMapAhead } from '@/presentation/components/lazy-world-map'
import { LeavesInPlace } from '@/presentation/components/leaves-in-place'
import { Main } from '@/presentation/components/main'
import { PawnPiecesProvider } from '@/presentation/components/pawn-pieces'
import { RefusalNote } from '@/presentation/components/refusal-note'
import { RoundChrome } from '@/presentation/components/round-chrome'
import { RoundGame } from '@/presentation/components/round-game'
import { RoundProgress } from '@/presentation/components/round-progress'
import { useReportConnection } from '@/presentation/connection/connection-provider'
import {
  reflexOutcome,
  useBuzzOutcome
} from '@/presentation/haptics/buzz-outcome'
import { useTimeOutNudge } from '@/presentation/haptics/time-out-nudge'
import { RoomDocumentTitle } from '@/presentation/head/room-document-title'
import { useI18n } from '@/presentation/i18n/i18n-provider'
import { nicknameRefusalKey } from '@/presentation/i18n/translation'
import { useGuestsNamed } from '@/presentation/i18n/use-guests-named'
import {
  NOBODY,
  useReportRoomActions
} from '@/presentation/room-actions/room-actions-provider'
import { useSeatPawn } from '@/presentation/room-actions/use-seat-pawn'
import { DESK_SCREEN_QUERY } from '@/presentation/styles/wide-screen'
import { useMarkingField } from '@/presentation/theme/use-marking-field'
import { usePhaseField } from '@/presentation/theme/use-phase-field'
import { currentDeadline } from '@/presentation/timing/last-seconds'
import { useRoundDealt } from '@/presentation/use-round-dealt'

import { ArrivalNotice, useArrival } from './arrival-notice'
import { BandInvitation } from './band-invitation'
import type { ChallengeLine } from './challenge-line'
import { clipOfferOf, useClipNotice } from './clip-offer'
import { ConsoleFooter } from './console-footer'
import {
  HostActions,
  type HostActionsProps,
  MID_ROUND_PHASES
} from './host-actions'
import { HostPanel } from './host-panel'
import { HostPodium } from './host-podium'
import { HostRefused } from './host-refused'
import { InvitePiece } from './invite-piece'
import { JoinReminder } from './join-reminder'
import { NextRoundCard } from './next-round-card'
import { RoomStage, type StageControls } from './room-stage'
import { type ArmingAsked, useRoundAudio } from './round-audio'
import { seatedChoosingRound } from './seated-choosing-round'
import {
  GameTab,
  PlayersTab,
  RoomTab,
  type SetupTabsProps,
  TableTab
} from './setup-tabs'
import { useSilentClipReport } from './silent-clip-report'
import { SlateEditors } from './slate-stages'
import { useSoundCheck } from './sound-check'
import { StageGame } from './stage-game'
import { fadeOffTheStage } from './stage-leaving-copy'
import { useCrossFadeOnReshape } from './use-cross-fade-on-reshape'
import { useLaidOutWall } from './use-laid-out-wall'
import { useLineUpDraw } from './use-line-up-draw'
import { useOwnLines } from './use-own-lines'
import { useOwnLinesInRoom } from './use-own-lines-in-room'
import { useRecordRecentTable } from './use-record-recent-table'
import { useRememberPlayedContent } from './use-remember-played-content'
import { useRestoreStoredSetup } from './use-restore-stored-setup'
import { useRoomVolume } from './use-room-volume'
import { useSlateWall } from './use-slate-wall'

import './host-console-page.sass'

/** Where a press to play right away is: waiting for its seat, or for its first round. */
type RightAwayStart = 'idle' | 'seating' | 'starting'

const storedHostPreferencesOrNone = (): HostPreferences | null => {
  const stored = readStoredHostPreferences()

  return stored.status === 'success' ? stored.data : null
}

export const HostConsolePage: React.FC = () => {
  const roomCode = useRoomCodeParam()

  // The socket hook must not be called with a code the server would refuse, and
  // hooks cannot be conditional — so the guard lives above the component that
  // owns them.
  return roomCode === null ? (
    <NotFoundPage />
  ) : (
    <HostConsole roomCode={roomCode} />
  )
}

const HostConsole: React.FC<{ roomCode: RoomCode }> = ({ roomCode }) => {
  const { locale, translate } = useI18n()
  // Read from storage rather than started empty, because this is the only thing
  // that puts the name back on the next `hello` — and a console whose tab was
  // discarded on a screen lock reloads rather than blinks, so a seat kept in
  // component state alone came back as no seat at all.
  const [seatNickname, setSeatNickname] = useState(() =>
    readSeatNickname({ role: 'host', roomCode })
  )
  // Kept before the socket opens, so the claim it makes carries the token and
  // takes the room from the screen that handed it over.
  useHandedHostToken((hostToken) => {
    writeHostToken({ hostToken, roomCode })
  })
  // A seat asked under no name, which nothing on this device remembers: the
  // room keeps a seat for the session that holds it, so a reload finds it.
  const [takesGuestSeat, setTakesGuestSeat] = useState(false)
  const [hasClosedRoom, setHasClosedRoom] = useState(false)
  const { say } = useChatVoice()
  const {
    clearError,
    clock,
    error,
    isChattingTooFast,
    openings,
    retry,
    send,
    status,
    view: roomView
  } = useHostConnection({
    fadeOffTheStage,
    isLeaving: hasClosedRoom,
    nickname: seatNickname,
    onChat: say,
    roomCode,
    takesGuestSeat
  })
  const view = useGuestsNamed(roomView)
  useOfferChat({
    connection: { clearError, isChattingTooFast, send },
    view,
    youId: view?.youId ?? null
  })

  useWorldMapAhead(view?.settings.lineUp ?? [])

  const [requestedNickname, setRequestedNickname] = useState<string | null>(
    null
  )
  const [hasOfferedToken, setHasOfferedToken] = useState(false)
  const { setVolume: keepVolume, volume: ownVolume } = useVolume()
  const [preferences, setPreferences] = useState(() => {
    const stored = storedHostPreferencesOrNone()

    return stored === null ? null : askedIn({ locale, preferences: stored })
  })
  const [preparedKeys, setPreparedKeys] = useState(readPreparedSlateKeys)
  const [readyMade, setReadyMade] = useState<ReadyMadeLineUpId | null>(null)
  const [challengeText, setChallengeText] = useState('')
  const [challengeChoice, setChallengeChoice] =
    useState<ChallengeChoice>(FIRST_HAND_LINE)
  const ownChallengeLines = useOwnLines('challenge')
  const [targetSeconds, setTargetSeconds] = useState(drawTargetSeconds)
  const arrival = useArrival(view)
  // Set by the empty lobby's launch, spent on the first view that holds this
  // console's seat, and done once the room has left the lobby — never kept
  // anywhere a reload would find it again.
  const [rightAway, setRightAway] = useState<RightAwayStart>('idle')

  useReportConnection({ clock, openings, refusal: error, status })
  useOwnLinesInRoom({ send, view })
  usePhaseField(view?.phase ?? null)
  const slateWall = useSlateWall(view)
  useMarkingField(view?.phase === 'playing' && slateWall.isOnWall)
  useScreenAwake(status !== 'refused' && view?.phase !== 'finished')

  // One screen sounds, and two a few milliseconds apart are heard as a
  // flange — so the console falls silent while a wall is the speaker, and
  // picks the clip up again where the room's clock says it is.
  const isSpeaker = view?.walls.some((wall) => wall.isSpeaker) !== true
  const ownSound = useOwnSoundChoice({
    role: 'host',
    roomCode,
    soundsEverywhere: view?.soundsEverywhere === true
  })
  // The room's speaker, or this console sounding beside it.
  const soundingView = isSpeaker || ownSound.isOn ? view : null
  const roomVolume = useRoomVolume({
    keep: keepVolume,
    roomVolume: view?.volume ?? ownVolume,
    send: (volume) => {
      send({ type: 'host.setVolume', volume })
    }
  })
  const playedVolume = audibleVolume(roomVolume.volume)
  const isLaidOutForWall = useLaidOutWall(view?.isWallConnected ?? null)
  const isDesk = useMediaQuery(DESK_SCREEN_QUERY)
  const { canPlay, fault, refusal, unlock } = useRoundAudio({
    audioUrl: blindtestHostContent(soundingView)?.audioUrl ?? null,
    backupUrl: clipRouteFor({ roomCode, round: soundingView?.round }),
    clock,
    isSounding: isSpeaker || ownSound.isOn,
    joinsReveal: !isSpeaker,
    onClipEnded: (roundId) =>
      !isSpeaker || send({ roundId, type: 'speaker.clipEnded' }),
    view,
    volume: playedVolume
  })

  useSilentClipReport({
    fault,
    roundId: isSpeaker ? (view?.round?.id ?? null) : null,
    send
  })

  useBuzzCue({
    buzzedAt: soundingView?.round?.activeBuzz?.atServerTime ?? null,
    volume: playedVolume
  })
  useTimerCue({ clock, view: soundingView, volume: playedVolume })
  useTimeOutNudge({ clock, view: view?.youId == null ? null : view })
  useBuzzOutcome(
    reflexOutcome({ round: view?.round ?? null, youId: view?.youId ?? null })
  )

  // One press, two permissions: the clip's element and the cue's audio context
  // are both granted only from a real gesture, and neither can be asked for
  // later — so the console arms them together or not at all.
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

  // A round started by the seats' ready finds no press of the console's own
  // behind it, so the sound is armed on arrival when an earlier page was
  // pressed, and by whatever is pressed here first — never a press of its own.
  const armOnArrival = useEffectEvent(() => {
    if (hasPageBeenPressed()) {
      armAudio('unasked')
    }
  })
  const armOnAnyPress = useEffectEvent(() => {
    armAudio('press')
  })

  useEffect(() => {
    armOnArrival()
  }, [])

  useEffect(() => {
    if (canPlay) {
      return
    }

    return onEveryPress(armOnAnyPress)
  }, [canPlay])

  const isLive = status === 'open'

  // Every way the console has of changing a setting comes through here, so what
  // the next room opens on is whatever this one was last left on. The stored
  // value is re-read rather than taken from state: two controls pressed in one
  // tick would otherwise have the second overwrite the first's.
  const changeSettings = useCallback(
    (settings: RoomSettings) => {
      const remembered = rememberSettings({
        preferences: storedHostPreferencesOrNone(),
        settings
      })

      writeStoredHostPreferences(remembered)
      setPreferences(remembered)

      // The server takes the seat back on this frame, and the console follows
      // it here rather than by watching the answer come back: a name still
      // remembered would put the seat on the next reconnect, under a room that
      // would then have to refuse it — and inferring the loss from the room's
      // view cannot tell "refused" from "the reconnect has not answered yet".
      if (seatWithheldReason(settings) !== null) {
        forgetSeatNickname({ role: 'host', roomCode })
        setSeatNickname(null)
      }

      send({ settings, type: 'host.updateSettings' })
    },
    [roomCode, send]
  )

  const loadDecks = (decks: (Deck | null)[]) => {
    send({ decks, type: 'host.setDecks' })
  }

  // Called after the frame that put the room on the line-up, which has just
  // filed that frame's own game: the stored value is the one to build on.
  const markReadyMade = (id: ReadyMadeLineUpId | null) => {
    setReadyMade(id)

    const lineUp = readyMadeLineUpsFor(locale).find(
      (readyMadeLineUp) => readyMadeLineUp.id === id
    )
    const stored = storedHostPreferencesOrNone()

    if (lineUp === undefined || stored === null) {
      return
    }

    const filed = withReadyMadeFiled({ lineUp, locale, preferences: stored })

    writeStoredHostPreferences(filed)
    setPreferences(filed)
  }

  useRestoreStoredSetup({
    onLoadDecks: loadDecks,
    onReadyMadeLoaded: markReadyMade,
    onRestore: changeSettings,
    preferences,
    view
  })
  useRecordRecentTable({ readyMade, view })
  useRememberPlayedContent(view)

  useLineUpDraw({
    isLive,
    onSettingsChange: changeSettings,
    preferences,
    view
  })

  const startFirstRound = useEffectEvent(() => {
    send({ type: 'host.startRound' })
  })

  // After the restore above, so the frame carrying the remembered setup
  // reaches the server ahead of the one that builds a round from it.
  useEffect(() => {
    if (rightAway === 'idle' || view === null) {
      return
    }

    if (view.phase !== 'lobby' || error !== null) {
      setRightAway('idle')

      return
    }

    if (rightAway === 'seating' && isLive && view.youId !== null) {
      setRightAway('starting')
      startFirstRound()
    }
  }, [error, isLive, rightAway, view])

  const rememberPreparedKey = (itemIndex: number, key: string) => {
    const remembered = withPreparedKey({
      itemIndex,
      key,
      keys: readPreparedSlateKeys()
    })

    writePreparedSlateKeys(remembered)
    setPreparedKeys(remembered)
  }

  const preparedSlateKeys =
    view?.settings.game?.kind === 'slate' ? preparedKeys : undefined

  const endGame = useCallback(() => {
    send({ type: 'host.endGame' })
  }, [send])

  const changeGame = useCallback(() => {
    send({ type: 'host.changeGame' })
  }, [send])

  // The frame goes first: navigating away closes the socket, and a room closed
  // after that is a room nobody was told about. The stored claim goes with it —
  // it is worth nothing once the code stops resolving.
  const closeRoom = useCallback(() => {
    setHasClosedRoom(true)
    send({ type: 'host.closeRoom' })
    forgetSessionId({ role: 'host', roomCode })
    forgetHostToken(roomCode)
  }, [roomCode, send])

  // The frame first again, and for a second reason: dropping the nickname
  // reopens the socket, so a seat given up on the reconnect alone would sit on
  // the roster until the server timed it out.
  const leaveSeat = useCallback(() => {
    send({ type: 'player.leave' })
    forgetSeatNickname({ role: 'host', roomCode })
    setSeatNickname(null)
    setTakesGuestSeat(false)
  }, [roomCode, send])

  // Kept before the socket carries it, for the same reason the token is: the
  // reopen this triggers builds its `hello` out of storage. No name asks a
  // guest's seat, and keeps nothing: a guest's name is never the device's.
  const takeSeat = (nickname: string) => {
    if (nickname === '') {
      setTakesGuestSeat(true)

      return
    }

    writeStoredNickname(nickname)
    writeSeatNickname({ nickname, role: 'host', roomCode })
    setSeatNickname(nickname)
  }

  const playRightAway = (nickname: string) => {
    clearError()
    takeSeat(nickname)
    // The lobby gives way to the countdown's empty token as one screen
    // replacing another, the press being what leaves it.
    replaceScreen(() => {
      flushSync(() => {
        setRightAway('seating')
      })
    })
  }

  // A frame, and the store — never `setSeatNickname`, which is what the socket
  // is keyed on: reopening it to change a label would freeze the round on every
  // player's screen in the room. The stored name is what a reload re-seats
  // under if the seat itself has since expired.
  const renameSeat = useCallback(
    (nickname: string) => {
      clearError()
      setRequestedNickname(nickname)
      writeStoredNickname(nickname)
      writeSeatNickname({ nickname, role: 'host', roomCode })
      send({ nickname, type: 'player.rename' })
    },
    [clearError, roomCode, send]
  )

  // The roster's ✕ sits beside the console's own seat too, and removing
  // yourself is leaving it. Only `player.leave` also drops the nickname, which
  // the socket would otherwise re-seat this screen with on the next reconnect —
  // so an eviction aimed here would not survive a Wi-Fi blink.
  const removePlayer = (playerId: PlayerId) => {
    if (playerId === view?.youId) {
      leaveSeat()

      return
    }

    send({ playerId, type: 'host.removePlayer' })
  }

  // Offered to the menu above, which owns the only way off this screen. What a
  // dead socket takes away is the *press*, which the menu greys out itself —
  // dropping the item would make the menu's contents flap on a Wi-Fi blink.
  const seatedAs =
    view?.players.find((player) => player.id === view.youId)?.nickname ?? null

  const isRoundDealt = useRoundDealt(view)
  const choosing = view === null ? null : seatedChoosingRound(view)
  const choosingRoundId = choosing?.round.id ?? null

  const adjustScore = useCallback(
    (target: ScoreTarget, change: ScoreChange) => {
      send({ change, target, type: 'host.adjustScore' })
    },
    [send]
  )

  const pausableRoundId =
    view?.round != null && !view.isPaused && MID_ROUND_PHASES.has(view.phase)
      ? view.round.id
      : null
  const pauseRound = useCallback(() => {
    if (pausableRoundId !== null) {
      send({ isPaused: true, roundId: pausableRoundId, type: 'host.pause' })
    }
  }, [pausableRoundId, send])

  const revealRound = useCallback(() => {
    if (choosingRoundId !== null) {
      send({ roundId: choosingRoundId, type: 'host.reveal' })
    }
  }, [choosingRoundId, send])

  const setSoundtrack = useCallback(
    (soundtrack: Soundtrack) => {
      if (view !== null) {
        changeSettings({ ...view.settings, soundtrack })
      }
    },
    [changeSettings, view]
  )

  const soundCheck = useSoundCheck({
    isSpeaker,
    send,
    soundCheck: view?.soundCheck ?? null,
    volume: playedVolume
  })

  useAmbientMusic({
    isTestingSound: soundCheck.isTesting,
    view: soundingView,
    volume: playedVolume
  })

  const isVolumeUnsaid = isLive && view?.volume === null

  useEffect(() => {
    if (isVolumeUnsaid) {
      send({ type: 'host.setVolume', volume: ownVolume })
    }
  }, [isVolumeUnsaid, ownVolume, send])

  const [isHandingOver, setIsHandingOver] = useState(false)
  const handOver = useCallback(() => {
    setIsHandingOver(true)
  }, [])

  const pawn = useSeatPawn({ clearError, error, role: 'host', send, view })

  useReportRoomActions({
    adjustScore: view === null ? null : adjustScore,
    changeGame: view !== null && isGameInPlay(view.phase) ? changeGame : null,
    closeRoom,
    endGame: view !== null && isGameInPlay(view.phase) ? endGame : null,
    handOver,
    invitation:
      view === null ||
      view.phase === 'lobby' ||
      view.settings.teams.kind === 'aloud'
        ? null
        : roomCode,
    leaveSeat: view?.youId == null ? null : leaveSeat,
    pauseRound: pausableRoundId === null ? null : pauseRound,
    ...pawn,
    isTestingSound: soundCheck.isTesting,
    refusedNickname:
      requestedNickname !== null && error?.code === 'nickname_taken'
        ? requestedNickname
        : null,
    rename: seatedAs === null ? null : renameSeat,
    revealRound: choosing === null ? null : revealRound,
    roomVolume: view === null ? null : roomVolume.volume,
    scoredPlayers: view?.players ?? NOBODY,
    scoredTeams: view?.teams ?? NOBODY,
    seatNickname: seatedAs,
    setRoomVolume: view === null ? null : roomVolume.setVolume,
    setSoundtrack: view === null ? null : setSoundtrack,
    soundtrack: view?.settings.soundtrack ?? null,
    testSound:
      view?.phase === 'lobby' || soundCheck.isTesting
        ? soundCheck.onPress
        : null,
    trackLength:
      view?.settings.board.kind === 'track' ? view.settings.board.length : null
  })

  // Written before the socket carries it, because the hello is built from
  // storage: the retry is what sends it, and it reads what was just kept.
  const offerHostToken = (hostToken: HostToken) => {
    writeHostToken({ hostToken, roomCode })
    setHasOfferedToken(true)
    retry()
  }

  // A console the wall turned into steps back the moment the host's own screen
  // takes the room again, rather than showing that screen's owner a refusal —
  // and so does one that handed the room over, since the screen the room was
  // handed to is the one the host now holds.
  const cameFromWall = useCameFromWall()
  const navigate = usePageNavigation()
  const isDisplacedWall =
    (cameFromWall || isHandingOver) &&
    status === 'refused' &&
    error?.code === 'host_already_connected'

  useEffect(() => {
    if (isDisplacedWall) {
      void navigate(wallPathFor(roomCode), { replace: true })
    }
  }, [isDisplacedWall, navigate, roomCode])

  // The screen that closed the room is already on its way home, and the
  // refusal answering it is no news: shown, it cut the console out for a
  // line saying the host had closed the table, before the page change.
  const isClosedHere = hasClosedRoom && error?.code === 'room_closed'
  // A try the seat typed is answered under its grid, where the eyes already are.
  const isSaidOnTheSeat =
    error !== null &&
    ((isTryRefusal(error.code) && mysteryWordContent(view?.round) !== null) ||
      (isWordRefusal(error.code) && longestWordContent(view?.round) !== null) ||
      (isCalculationRefusal(error.code) &&
        makeNumberContent(view?.round) !== null))
  const shownError = isClosedHere || isSaidOnTheSeat ? null : error
  const footer = useRef<HTMLElement>(null)
  useCrossFadeOnReshape({
    box: footer,
    shape: pressesShapeOf({ isSlateOnWall: slateWall.isOnWall, view })
  })
  const shownRefusal =
    shownError === null
      ? null
      : translate(
          nicknameRefusalKey({
            code: shownError.code,
            nickname: requestedNickname
          })
        )
  const isNoticeOpen = shownRefusal !== null

  useClipNotice({
    canPlay,
    offer: clipOfferOf({ fault, isSpeaker, view }),
    onUnlockAudio: () => {
      armAudio('press')
    },
    refusal
  })

  if (status === 'refused' && !isClosedHere && !isDisplacedWall) {
    return (
      <Main className='host-console-page'>
        <RoomDocumentTitle settings={view?.settings ?? null} />
        <div className='stage solo'>
          <HostRefused
            error={error}
            hasOfferedToken={hasOfferedToken}
            onOfferToken={offerHostToken}
            onRetry={retry}
          />
        </div>
      </Main>
    )
  }

  // The lobby a press to play right away is on its way through: the seat is
  // being taken and the first round asked for, and drawing the table being
  // set for a few frames would be a screen nobody chose to see. What it waits
  // for is the countdown, so its token stands there empty, and the countdown
  // lands in it through the swap the first round's snapshot takes.
  if (
    rightAway !== 'idle' &&
    error === null &&
    (view === null || view.phase === 'lobby')
  ) {
    return (
      <HostPanel
        defaultTab='game'
        isLobby={false}
        isStageFull={false}
        narrowStart={null}
        playerCount={view?.players.length ?? 0}
        tabs={null}
      >
        <Main className='host-console-page'>
          <RoomDocumentTitle settings={view?.settings ?? null} />
          <header />
          <div aria-hidden='true' className='stage solo countdown-skeleton'>
            <p className='countdown'>
              <span className='bone' />
            </p>
          </div>
          <footer />
          <WaitingStatus label={translate('join.rightAway.starting')} />
        </Main>
      </HostPanel>
    )
  }

  const seatedRound =
    view !== null && choosing !== null ? (
      <>
        <RoundChrome
          duel={choosing.round.duel}
          invitation={<InvitePiece roomCode={roomCode} />}
          lineUp={view.settings.lineUp}
          notice={<ArrivalNotice arrival={arrival} />}
          players={view.players}
          round={choosing.round}
          roundCount={view.settings.roundCount}
          roundIndex={choosing.round.index}
          teams={view.teams}
          youId={choosing.youId}
        />
        <div className='card-clock'>
          {choosing.round.durationMs !== null && (
            <RoundProgress
              durationMs={choosing.round.durationMs}
              elapsedMs={view.roundElapsedMs}
            />
          )}
        </div>
        {choosing.round.answerMode === 'staked' ? (
          <StakedRound
            closesInMs={currentDeadline({ clock, view })?.remainingMs ?? null}
            key={choosing.round.id}
            onAnswer={(answer) =>
              send({
                answer,
                roundId: choosing.round.id,
                type: 'player.answer'
              })
            }
            onLean={(answer) =>
              send({ answer, roundId: choosing.round.id, type: 'player.lean' })
            }
            onStake={(stake) =>
              send({ roundId: choosing.round.id, stake, type: 'player.stake' })
            }
            round={choosing.round}
            verdict={view.yourVerdict}
            youId={choosing.youId}
          />
        ) : (
          <ChoosingRound
            onAnswer={(answer) =>
              send({
                answer,
                roundId: choosing.round.id,
                type: 'player.answer'
              })
            }
            round={choosing.round}
          />
        )}
        <div
          className='notice'
          data-open={isNoticeOpen || undefined}
          inert={!isNoticeOpen}
        >
          <div>
            <RefusalNote message={shownRefusal} />
          </div>
        </div>
      </>
    ) : null

  // The lobby is the one phase that excludes it, because the invitation is
  // already the stage's larger half there. `finished` used to be excluded
  // too and that was backwards: the final board is precisely when somebody
  // says *one more, I'll call Marc*, and the room still answers.
  const isWayInShown =
    view !== null &&
    view.phase !== 'lobby' &&
    !isLaidOutForWall &&
    view.settings.teams.kind !== 'aloud'

  // After the page in every return that draws a room, so it is one element
  // from the first frame to the last, whatever the page turns into.
  const bandInvitation = (
    <BandInvitation isShown={isWayInShown} roomCode={roomCode} />
  )

  if (view !== null && choosing !== null && !isLaidOutForWall) {
    return (
      <PawnPiecesProvider view={view}>
        <Main
          className='host-console-page framed'
          data-round-dealt={isRoundDealt || undefined}
        >
          <RoomDocumentTitle settings={view.settings} />
          {seatedRound}
        </Main>
        {bandInvitation}
      </PawnPiecesProvider>
    )
  }

  const challengeLineOf = (current: HostRoomView): ChallengeLine | null => {
    if (current.settings.game?.kind !== 'challenge') {
      return null
    }

    const hand = challengeHandOf({
      dealt: current.challengeHand.map((labels) => labels[locale]),
      own: ownChallengeLines.map((line) => line.text)
    })

    return {
      choice: challengeChoice,
      hand,
      onChange: (text) => {
        setChallengeText(text)
        setChallengeChoice({ kind: 'typed' })
      },
      onChoose: setChallengeChoice,
      onRedeal: (at) => {
        const card = hand[at]

        if (card !== undefined) {
          send({ at: card.slot, type: 'host.redealChallenge' })
        }
      },
      text: challengeText
    }
  }

  const hostActionsProps = (current: HostRoomView): HostActionsProps => {
    const challengeLine = challengeLineOf(current)

    return {
      challengeLine,
      innerclockTarget:
        current.settings.game?.kind === 'innerclock'
          ? { onChange: setTargetSeconds, seconds: targetSeconds }
          : null,
      isLive,
      onOpenRound: () => {
        // Inside the press, never in an effect: the autoplay policy grants
        // permission only from a real gesture, and it cannot be asked for later
        // when the track arrives.
        armAudio('press')
        setChallengeText('')
        setChallengeChoice(FIRST_HAND_LINE)
        setTargetSeconds(drawTargetSeconds())
      },
      onPlayRightAway: playRightAway,
      onSettingsChange: changeSettings,
      onTakeSeat: takeSeat,
      preferences,
      send,
      slateKeys: preparedSlateKeys,
      slateWall,
      view: current
    }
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

  const header = (
    <header data-phase={view?.phase}>
      <ArrivalNotice arrival={arrival} />
      {view !== null && <StageGame view={view} />}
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
      <LeavesInPlace value={isWayInShown ? roomCode : null}>
        {(code) => <JoinReminder roomCode={code} />}
      </LeavesInPlace>
    </header>
  )

  const controls: StageControls = {
    isAnswerFolded: cameFromWall,
    isLive,
    isRosterBeside: isLaidOutForWall,
    lastRefusal: error,
    onRememberSlateKey: rememberPreparedKey,
    onRemovePlayer: removePlayer,
    onSettingsChange: changeSettings,
    onTakeSeat: takeSeat,
    preferences,
    preparedSlateKeys: preparedKeys,
    send
  }

  const setupProps = (current: HostRoomView): SetupTabsProps => ({
    isLive,
    onChooseSpeaker: (speaker) => {
      send({ speaker, type: 'host.chooseSpeaker' })
    },
    onDismissWall: () => {
      send({ type: 'host.dismissWall' })
    },
    onIdentifyWalls: () => {
      send({ type: 'host.identifyWalls' })
    },
    onLeaveSeat: leaveSeat,
    onLoadDecks: loadDecks,
    onReadyMade: markReadyMade,
    onRememberSlateKey: rememberPreparedKey,
    onRemovePlayer: removePlayer,
    onSettingsChange: changeSettings,
    onTakeSeat: takeSeat,
    preferences,
    preparedSlateKeys: preparedKeys,
    readyMade,
    slateEditors:
      current.phase === 'playing' &&
      current.round?.content.kind === 'slate' &&
      !slateWall.isOnWall ? (
        <SlateEditors controls={controls} view={current} />
      ) : null,
    view: current
  })

  const page = (
    <Main
      className='host-console-page'
      data-round-dealt={isRoundDealt || undefined}
    >
      <RoomDocumentTitle settings={view?.settings ?? null} />
      {header}

      <RoomStage
        clock={clock}
        controls={controls}
        isBoardAround={isSpeaker && isDesk}
        roomCode={roomCode}
        slateWall={slateWall}
        view={view}
      />

      <ConsoleFooter ref={footer}>
        <RefusalNote className='error' message={shownRefusal} />
        {view !== null && <HostActions {...hostActionsProps(view)} />}
      </ConsoleFooter>
    </Main>
  )

  const boardTrack = view !== null && isSpeaker && (
    <BoardTrack
      board={isDesk ? view.settings.board : DEFAULT_BOARD_SETTINGS}
      pawns={trackPawnsOf(view)}
    />
  )

  if (view === null) {
    return (
      <PawnPiecesProvider view={view}>
        <HostPanel
          defaultTab='game'
          isLobby={false}
          isStageFull={false}
          narrowStart={null}
          playerCount={0}
          tabs={null}
        >
          {/* The room's desk below takes the same two children: one alone
              would mount the page again under the first view, cutting the
              page's transition short and laying it down twice. */}
          {page}
          {boardTrack}
        </HostPanel>
        {bandInvitation}
      </PawnPiecesProvider>
    )
  }

  const setup = setupProps(view)

  if (isLaidOutForWall) {
    const isRevealed = view.phase === 'revealed'

    return (
      <PawnPiecesProvider view={view}>
        <HostPodium
          next={
            isRevealed && (
              <NextRoundCard view={view}>
                <HostActions
                  {...hostActionsProps(view)}
                  isNextRoundNamedAbove
                />
              </NextRoundCard>
            )
          }
          round={
            choosing === null ? (
              <div
                className='host-console-page podium-round'
                data-round-dealt={isRoundDealt || undefined}
              >
                {header}
                <RoomStage
                  clock={clock}
                  controls={controls}
                  isBoardAround={false}
                  roomCode={roomCode}
                  slateWall={slateWall}
                  view={view}
                />
                <footer ref={footer}>
                  <RefusalNote className='error' message={shownRefusal} />
                  {!isRevealed && <HostActions {...hostActionsProps(view)} />}
                </footer>
              </div>
            ) : (
              <div className='framed-box'>
                <div
                  className='host-console-page framed podium-round'
                  data-round-dealt={isRoundDealt || undefined}
                >
                  {seatedRound}
                </div>
              </div>
            )
          }
          setup={setup}
          view={view}
        />
        {bandInvitation}
      </PawnPiecesProvider>
    )
  }

  return (
    <PawnPiecesProvider view={view}>
      <HostPanel
        defaultTab={view.phase === 'lobby' ? 'game' : 'room'}
        isLobby={view.phase === 'lobby'}
        isStageFull={
          view.phase === 'playing' && view.round?.answerMode === 'choice'
        }
        narrowStart={
          view.phase === 'lobby' && view.settings.game === null
            ? 'game'
            : 'stage'
        }
        playerCount={view.players.length}
        tabs={{
          game: <GameTab {...setup} />,
          players: <PlayersTab {...setup} />,
          room: <RoomTab {...setup} />,
          table: <TableTab {...setup} />
        }}
      >
        {page}
        {boardTrack}
      </HostPanel>
      {bandInvitation}
    </PawnPiecesProvider>
  )
}

/**
 * Which set of presses the footer holds inside one stage: a stage replaced
 * has its own motion (`replacesTheStage`), so only a set swapped where it
 * stands — the lobby's seat form giving way to the launch, the slate's
 * writing presses to its marking — cross-fades.
 */
const pressesShapeOf = ({
  isSlateOnWall,
  view
}: {
  isSlateOnWall: boolean
  view: HostRoomView | null
}): string => {
  if (
    view?.phase === 'lobby' &&
    view.settings.teams.kind !== 'aloud' &&
    launchesWithHostSeated({
      seated: view.players.length,
      settings: view.settings
    })
  ) {
    return 'seat-form'
  }

  if (view?.phase === 'playing' && view.round?.content.kind === 'slate') {
    return isSlateOnWall ? 'slate-marking' : 'slate-writing'
  }

  const petitBac = petitBacContent(view?.round)

  if (view?.phase === 'playing' && petitBac !== null) {
    const votingIndex = petitBac.categoryStates.indexOf('voting')
    const canCancelStop =
      view.currentContent?.kind === 'petitbac' &&
      view.currentContent.canCancelStop
    const step =
      votingIndex === -1
        ? 'writing'
        : votingIndex === petitBac.categories.length - 1
          ? 'last-category'
          : 'voting'

    const isStopCalled = petitBac.stopClosesAtElapsedMs !== null

    return `petit-bac-${step}${isStopCalled ? '-called' : ''}${canCancelStop ? '-stopped' : ''}`
  }

  return 'phase-presses'
}
