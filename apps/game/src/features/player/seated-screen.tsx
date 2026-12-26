import { useScreenAwake } from '@adrienlcp/browser/react'
import type React from 'react'
import { Suspense, use, useEffect, useState } from 'react'

import type { RoomCode, RoundId } from '@melee/protocol/identifiers'
import type { PlayerRoomView } from '@melee/protocol/room'

import { slateContent } from '@/helpers/round-content'
import { isPickingTeam, watchesTheRound } from '@/helpers/watched-round'
import { onceIdle } from '@/infrastructure/browser'
import { lazyModule } from '@/infrastructure/lazy-module'
import type { PlayerConnection } from '@/infrastructure/messaging/use-player-connection'
import { ConnectionRefused } from '@/presentation/components/connection-refused'
import { useWorldMapAhead } from '@/presentation/components/lazy-world-map'
import { Main } from '@/presentation/components/main'
import { NoticeCard } from '@/presentation/components/notice-card'
import { PawnPiecesProvider } from '@/presentation/components/pawn-pieces'
import { RoundChrome } from '@/presentation/components/round-chrome'
import { useReportConnection } from '@/presentation/connection/connection-provider'
import { useTimeOutNudge } from '@/presentation/haptics/time-out-nudge'
import { useTranslate } from '@/presentation/i18n/i18n-provider'
import { useMarkingField } from '@/presentation/theme/use-marking-field'
import { usePhaseField } from '@/presentation/theme/use-phase-field'
import { useRoundDealt } from '@/presentation/use-round-dealt'

import { LiftedNotice } from './lifted-notice'
import { PauseHold } from './pause-hold'
import {
  PlayerRound,
  roundStageModule,
  showsTheHostAwayCard
} from './player-round'
import { RoundClock } from './round-clock'
import { SeatSkeleton } from './seat-skeleton'
import { useFirstViewAfterMove } from './use-first-view-after-move'
import { usePlayerSound } from './use-player-sound'
import type { WatchedRoundProps } from './watched-round'

const watchedRoundModule = lazyModule(() => import('./watched-round'))

const LoadedWatchedRound: React.FC<WatchedRoundProps> = (props) => {
  const { WatchedRound } = use(watchedRoundModule.load())

  return <WatchedRound {...props} />
}

/**
 * Fetches the watched round before it is drawn, where a duel can come or a team
 * is still to be picked: left to the round, a skeleton crosses the screen
 * between the countdown and the question.
 */
const useWatchedRoundAhead = (isAhead: boolean): void => {
  useEffect(
    () =>
      isAhead ? onceIdle(() => void watchedRoundModule.load()) : undefined,
    [isAhead]
  )
}

/**
 * True through a round this screen walked in on before the stage's chunk
 * landed: the stage is then laid down as it mounts, where it would come up at
 * once on an empty page. Asks for the chunk as the screen mounts, ahead of the
 * first view.
 */
const useStageLandsLate = (view: PlayerRoomView | null): boolean => {
  const [lateRoundId, setLateRoundId] = useState<RoundId | null>(null)
  const [hasSeenView, setHasSeenView] = useState(false)

  useEffect(() => {
    void roundStageModule.load()
  }, [])

  if (view !== null && !hasSeenView) {
    setHasSeenView(true)
    setLateRoundId(
      roundStageModule.loaded() === null ? (view.round?.id ?? null) : null
    )
  }

  return view?.phase === 'playing' && view.round?.id === lateRoundId
}

export type SeatedScreenProps = {
  /** The room socket the page opened, so the hello went out before this module landed. */
  connection: PlayerConnection
  /** The name the hello asked a seat under, which the skeleton writes in; `null` for a guest's. */
  nickname: string | null
  roomCode: RoomCode
}

/**
 * A player's screen from its arrival on: the wait for a seat, the lobby,
 * every round and the final board. Split from the page so the form a refusal
 * brings back, and the skeleton drawn while this loads, wait on nothing.
 */
export const SeatedScreen: React.FC<SeatedScreenProps> = ({
  connection,
  nickname,
  roomCode
}) => {
  const translate = useTranslate()
  const { clock, error, openings, send, status } = connection
  const view = useFirstViewAfterMove(connection.view)

  useWorldMapAhead(view?.settings.lineUp ?? [])

  useReportConnection({ clock, openings, refusal: error, status })
  usePhaseField(view?.phase ?? null)
  const isRoundDealt = useRoundDealt(view)
  const isStageLate = useStageLandsLate(view)
  const slate = slateContent(view?.round)
  useMarkingField(
    view?.phase === 'playing' &&
      slate?.currentItemIndex != null &&
      !slate.itemStates.includes('open')
  )
  usePlayerSound({ clock, roomCode, view })
  useWatchedRoundAhead(
    view !== null &&
      (view.teams.length > 0 || view.round?.joinedAfterStart === true)
  )
  useScreenAwake(status !== 'refused' && view?.phase !== 'finished')
  useTimeOutNudge({
    clock,
    view: view?.round?.joinedAfterStart === true ? null : view
  })
  const roundOnScreen =
    view === null || view.phase === 'lobby' || view.phase === 'finished'
      ? null
      : view.round

  // A table answering aloud turns every phone away without closing the
  // socket, since the host may switch it back; until then this is a dead end.
  if (
    status === 'refused' ||
    (view === null && error?.code === 'room_plays_aloud')
  ) {
    return (
      <Main className='player-page'>
        <ConnectionRefused error={error} />
      </Main>
    )
  }

  const hostReturns = (
    <LiftedNotice
      isShown={view !== null && showsTheHostAwayCard(view)}
      liftsInPlace={view?.isHostConnected === true}
    >
      <NoticeCard title={translate('buzz.blocked.host_away')} />
    </LiftedNotice>
  )

  if (view !== null && watchesTheRound(view)) {
    return (
      <PawnPiecesProvider view={view}>
        <Suspense
          fallback={
            <Main className='player-page playing'>
              <SeatSkeleton
                isPageReplaced
                nickname={nickname}
                roomCode={roomCode}
              />
            </Main>
          }
        >
          <LoadedWatchedRound clock={clock} roomCode={roomCode} view={view} />
        </Suspense>
      </PawnPiecesProvider>
    )
  }

  if (view !== null && isFramed(view)) {
    return (
      <PawnPiecesProvider view={view}>
        <Main
          className='player-page playing framed'
          data-round-dealt={isRoundDealt || isStageLate || undefined}
        >
          {hostReturns}
          <RoundChrome
            duel={view.round?.duel ?? null}
            lineUp={view.settings.lineUp}
            players={view.players}
            round={view.round}
            roundCount={view.settings.roundCount}
            roundIndex={view.round?.index ?? 0}
            teams={view.teams}
            youId={view.youId}
          />
          <div className='card-clock'>
            <RoundClock clock={clock} view={view} />
          </div>
          <PauseHold isPaused={view.isPaused}>
            <PlayerRound
              clock={clock}
              onAnswer={(answer, roundId) =>
                send({ answer, roundId, type: 'player.answer' })
              }
              onBuzz={(roundId) => send({ roundId, type: 'player.buzz' })}
              onFlip={(flip) => send({ ...flip, type: 'pairsbrawl.flip' })}
              onLean={(answer, roundId) =>
                send({ answer, roundId, type: 'player.lean' })
              }
              onPetitBac={(message) => send(message)}
              onPuzzleMove={send}
              onReady={(isReady) => send({ isReady, type: 'player.ready' })}
              onReviewFlag={send}
              onStake={(stake, roundId) =>
                send({ roundId, stake, type: 'player.stake' })
              }
              onTap={(tap) => send({ ...tap, type: 'lights.tap' })}
              onTeam={(message) => send(message)}
              onTick={(tick) => send({ ...tick, type: 'blacksquare.tick' })}
              onWriteLine={(itemIndex, answer, roundId) =>
                send({ answer, itemIndex, roundId, type: 'slate.write' })
              }
              refusal={error}
              view={view}
            />
          </PauseHold>
        </Main>
      </PawnPiecesProvider>
    )
  }

  return (
    <PawnPiecesProvider view={view}>
      <Main
        className='player-page playing'
        data-round-dealt={isRoundDealt || isStageLate || undefined}
      >
        {hostReturns}
        {view === null ? (
          <SeatSkeleton nickname={nickname} roomCode={roomCode} />
        ) : (
          <>
            <RoundChrome
              duel={view.round?.duel ?? null}
              lineUp={view.settings.lineUp}
              players={view.players}
              roomCode={roomCode}
              round={roundOnScreen}
              roundCount={view.settings.roundCount}
              roundIndex={roundOnScreen?.index ?? null}
              teams={view.teams}
              youId={view.youId}
            />
            <PauseHold isPaused={view.isPaused}>
              <PlayerRound
                clock={clock}
                onAnswer={(answer, roundId) =>
                  send({ answer, roundId, type: 'player.answer' })
                }
                onBuzz={(roundId) => send({ roundId, type: 'player.buzz' })}
                onFlip={(flip) => send({ ...flip, type: 'pairsbrawl.flip' })}
                onLean={(answer, roundId) =>
                  send({ answer, roundId, type: 'player.lean' })
                }
                onPetitBac={(message) => send(message)}
                onPuzzleMove={send}
                onReady={(isReady) => send({ isReady, type: 'player.ready' })}
                onReviewFlag={send}
                onStake={(stake, roundId) =>
                  send({ roundId, stake, type: 'player.stake' })
                }
                onTap={(tap) => send({ ...tap, type: 'lights.tap' })}
                onTeam={(message) => send(message)}
                onTick={(tick) => send({ ...tick, type: 'blacksquare.tick' })}
                onWriteLine={(itemIndex, answer, roundId) =>
                  send({ answer, itemIndex, roundId, type: 'slate.write' })
                }
                refusal={error}
                view={view}
              />
            </PauseHold>
          </>
        )}
      </Main>
    </PawnPiecesProvider>
  )
}

/**
 * The screens held to the viewport: four tiles, or the buzzer and the floor it
 * hands over, visible at once on any screen at any ratio. Everything else on a
 * player's screen may scroll; these may not, because the tile or the buzzer
 * that scrolled away is the round.
 */
const isFramed = (view: PlayerRoomView): boolean =>
  view.isHostConnected &&
  view.round !== null &&
  !view.round.joinedAfterStart &&
  !isPickingTeam(view) &&
  ((view.phase === 'playing' &&
    (view.round.answerMode === 'choice' ||
      view.round.answerMode === 'staked' ||
      view.round.answerMode === 'tap')) ||
    ((view.phase === 'playing' || view.phase === 'buzzed') &&
      view.round.answerMode === 'buzzer'))
