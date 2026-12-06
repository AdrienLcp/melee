import { classNames } from '@adrienlcp/react'
import type React from 'react'
import { useState } from 'react'

import { DEFAULT_BOARD_SETTINGS } from '@melee/protocol/board'
import type { ClientMessage } from '@melee/protocol/client-message'
import type { PlayerId, RoomCode } from '@melee/protocol/identifiers'
import type {
  HostRoomView,
  RoomSettings,
  RoundView
} from '@melee/protocol/room'
import type { ProtocolErrorMessage } from '@melee/protocol/server-message'

import { isRoundJudgedByHost } from '@melee/core/room/game-modes'
import type { HostPreferences } from '@melee/core/room/host-preferences'
import { buildScoreboard } from '@melee/core/scoring/scoreboard'
import { playsThisRound as seatPlaysRound } from '@melee/core/team/duel'
import { buildTeamBoard } from '@melee/core/team/team-board'
import type { ClockEstimate } from '@melee/core/time/clock-sync'

import { LightsBoard } from '@/features/player/lights-board'
import { PairsSeat } from '@/features/player/pairs-seat'
import { PetitBacSheet, PetitBacVote } from '@/features/player/petit-bac-sheet'
import { PuzzlesSeat } from '@/features/player/puzzles-seat'
import { RoundClock } from '@/features/player/round-clock'
import { RushSeat } from '@/features/player/rush-seat'
import { ScaleSeat } from '@/features/player/scale-seat'
import { TrailsSeat } from '@/features/player/trails-seat'
import { revealHoldOf } from '@/helpers/reveal-hold'
import {
  holdsTheAnswer,
  innerclockContent,
  matchsticksContent
} from '@/helpers/round-content'
import { BoardKindProvider } from '@/presentation/components/board-kind'
import { CountPrompt } from '@/presentation/components/count-prompt'
import { Countdown } from '@/presentation/components/countdown'
import { MatchsticksPrompt } from '@/presentation/components/matchsticks-prompt'
import { NoticeCard } from '@/presentation/components/notice-card'
import { OpeningRefusalNotice } from '@/presentation/components/opening-refusal-notice'
import { RevealHold } from '@/presentation/components/round-progress'
import { useTranslate } from '@/presentation/i18n/i18n-provider'
import { gameNameKey } from '@/presentation/i18n/translation'
import { currentDeadline } from '@/presentation/timing/last-seconds'

import { ChallengePlacing } from './challenge-placing'
import { ConsoleSkeleton } from './console-skeleton'
import { FinalBoard } from './final-board'
import { FiveCluesClimb } from './five-clues-climb'
import { InnerclockStage } from './innerclock-stage'
import { LightsRace } from './lights-race'
import { LobbyStage } from './lobby-stage'
import { MakeNumberShortest } from './make-number-shortest'
import { PairsTable } from './pairs-table'
import { PetitBacStage } from './petit-bac-stage'
import { PlayingStage } from './playing-stage'
import { PuzzlesTable } from './puzzles-table'
import { ReflexStage } from './reflex-stage'
import { RevealPanel } from './reveal-panel'
import { RushTable } from './rush-table'
import { ScaleTable } from './scale-table'
import { ScoreTrack } from './score-track'
import { SlateCorrectionStage, SlateWritingStage } from './slate-stages'
import { type StandingBefore, Standings, standingsRowsOf } from './standings'
import { isSetAsTable, TableLobby } from './table-lobby'
import { TableStartHold } from './table-start-hold'
import { TeamVerdicts } from './team-verdicts'
import { TrailsTable } from './trails-table'
import type { SlateWall } from './use-slate-wall'
import { VerdictPanel } from './verdict-panel'

/** What the console can do to the room from its stage. A wall has none of it. */
export type StageControls = {
  /**
   * The answer is behind a press rather than printed, because this console
   * took over from the wall while its host was away, so the room may be
   * reading it.
   */
  isAnswerFolded: boolean
  isLive: boolean
  /**
   * The roster stands in a column beside the stage and the wall shows the
   * code, so the lobby drops its invitation and its own list of seats.
   */
  isRosterBeside: boolean
  /** The server's last refusal to this console, which its seat says in place when it answers a try of its own. */
  lastRefusal: ProtocolErrorMessage | null
  /** Keeps a key typed mid-sheet for the next sheet this host opens. */
  onRememberSlateKey: (itemIndex: number, key: string) => void
  /** Aimed at the console's own seat too, which is why it is not a bare frame. */
  onRemovePlayer: (playerId: PlayerId) => void
  onSettingsChange: (settings: RoomSettings) => void
  /** Reopens the socket with a name on it, which is what takes the lobby's seat. */
  onTakeSeat: (nickname: string) => void
  /** What this host last left each game set to, for the lobby's picker. */
  preferences: HostPreferences | null
  /** The slate's answer key as typed on this tab, never sent before the sheet opens. */
  preparedSlateKeys: readonly (string | null)[]
  send: (message: ClientMessage) => boolean
}

type RoomStageProps = {
  clock: ClockEstimate | null
  /** `null` on the wall, which shows the room and changes nothing about it. */
  controls: StageControls | null
  /**
   * The whole track is drawn around the stage on this screen, so its lobby owes
   * the room no preview of it.
   */
  isBoardAround: boolean
  roomCode: RoomCode
  slateWall: SlateWall
  view: HostRoomView | null
}

/**
 * The room as the screen everyone reads draws it, phase by phase. The console
 * and the wall render the same stage — one with its hands on it, one without —
 * so what the room reads is the same whichever of them it is looking at.
 */
export const RoomStage: React.FC<RoomStageProps> = (props) => {
  const translate = useTranslate()

  // Over every phase, the reveal included: the room stopped to wait for
  // somebody, and a question left up is one the rest go on thinking about.
  // The stage stays mounted behind the card and is hidden by the sheet, so
  // what a seated console had half written is still there on the way back.
  return (
    <BoardKindProvider
      board={props.view?.settings.board ?? DEFAULT_BOARD_SETTINGS}
    >
      {props.view?.isPaused === true && (
        <div className='stage solo paused'>
          <NoticeCard
            detail={translate('room.pause.detail')}
            title={translate('room.pause.title')}
          />
        </div>
      )}
      <PhaseStage {...props} />
    </BoardKindProvider>
  )
}

const PhaseStage: React.FC<RoomStageProps> = ({
  clock,
  controls,
  isBoardAround,
  roomCode,
  slateWall,
  view
}) => {
  const translate = useTranslate()
  const lastRevealed = useRoundStillBeingTalkedAbout(view)
  const rankedBefore = useStandingBeforeTheReveal(view)

  // A skeleton, not an invitation guessed from the address bar: a reload
  // mid-round, or a wall whose table sits down in teams, flashed the lobby's
  // real invitation before the snapshot swapped in a different stage. Keyed,
  // so the stage the snapshot brings is a new node and runs its own arrival
  // while the skeleton fades off over it (`consoleStageLanding`).
  if (view === null) {
    return <ConsoleSkeleton key='awaiting-view' />
  }

  const round = view.round

  // The room's answer, never what this console asked for: a seat can go without
  // this screen deciding it — the host takes it off the roster, or the sweeper
  // gives it up — and a screen still drawing its own answer form owns nothing.
  const isSeated =
    controls !== null && view.youId !== null && !isRoundJudgedByHost(round)
  const youId = isSeated ? view.youId : null
  const playsThisRound =
    isSeated &&
    seatPlaysRound({ duel: round?.duel ?? null, seatId: view.youId })

  // A seated console steers its own line on the board everyone sees; the room
  // watches it on the wall, or on this screen when it is the only one. The
  // count-in is the same board standing still under the countdown, one tree
  // with the round, so the lines start where the room was looking.
  const trailsCountsInTo =
    view.phase === 'countdown' ? (round?.startsAt ?? null) : null

  if (
    (view.phase === 'playing' || trailsCountsInTo !== null) &&
    round?.content.kind === 'trails'
  ) {
    return (
      <div className='stage solo trails-stage'>
        {youId !== null && playsThisRound ? (
          <TrailsSeat
            clock={clock}
            countsInTo={trailsCountsInTo}
            onTurn={(turn) =>
              controls?.send({ ...turn, type: 'trails.turn' }) ?? false
            }
            players={view.players}
            round={round}
            youId={youId}
          />
        ) : (
          <TrailsTable
            clock={clock}
            countsInTo={trailsCountsInTo}
            players={view.players}
            round={round}
            youId={youId}
          />
        )}
      </div>
    )
  }

  // The count is said before it starts, so the room has read the target by
  // the time the countdown lands rather than reading it while counting.
  const counting = innerclockContent(round)

  if (
    view.phase === 'countdown' &&
    round?.startsAt != null &&
    counting !== null
  ) {
    return (
      <div className='stage counting-in'>
        <Countdown clock={clock} target={round.startsAt} />
        <CountPrompt targetSeconds={counting.targetSeconds} />
      </div>
    )
  }

  if (view.phase === 'countdown' && round?.startsAt != null) {
    // The round that just ran, still up while the next one counts in — but only
    // when the hold opened it: the room was still reading the answer then. A
    // host who pressed *Next round* has said the room is done with it, and a
    // switch to another game has the room asking what comes next instead.
    const recap =
      lastRevealed?.advancesAt != null &&
      round.startsAt >= lastRevealed.advancesAt &&
      lastRevealed.content.kind === round.content.kind
        ? lastRevealed
        : null

    return (
      <div className={recap === null ? 'stage solo' : 'stage counting-in'}>
        {recap === null && <NextGameName settings={view.settings} />}
        <Countdown clock={clock} target={round.startsAt} />
        {recap !== null && (
          <RevealPanel
            isWallShowing={view.isWallConnected}
            lineUp={view.settings.lineUp}
            players={view.players}
            round={recap}
            youId={null}
          />
        )}
      </div>
    )
  }

  // The one playing stage with nothing beside it. The room is staring at this
  // screen waiting for it to change, and standings under the flip would be a
  // second thing to look at on a screen whose whole job is to carry one event.
  if (view.phase === 'playing' && round?.content.kind === 'reflex') {
    return (
      <div className='stage solo'>
        <ReflexStage
          clock={clock}
          onBuzz={(roundId) =>
            controls?.send({ roundId, type: 'player.buzz' }) ?? false
          }
          players={view.players}
          round={round}
          youId={youId}
        />
      </div>
    )
  }

  // A seated console plays on its own board; the room watches the race on
  // the wall, or on this screen when it is the only one.
  if (view.phase === 'playing' && round?.content.kind === 'lights') {
    return (
      <div className='stage solo lights-stage'>
        {youId !== null && playsThisRound ? (
          <LightsBoard
            clock={clock}
            onTap={(tap) =>
              controls?.send({ ...tap, type: 'lights.tap' }) ?? false
            }
            round={round}
            youId={youId}
          />
        ) : (
          <LightsRace
            clock={clock}
            players={view.players}
            round={round}
            youId={youId}
          />
        )}
      </div>
    )
  }

  // A seated console turns its own cards on the board everyone sees; the room
  // watches it on the wall, or on this screen when it is the only one.
  if (view.phase === 'playing' && round?.content.kind === 'pairsbrawl') {
    return (
      <div className='stage solo pairs-stage'>
        {youId !== null && playsThisRound ? (
          <PairsSeat
            clock={clock}
            onFlip={(flip) =>
              controls?.send({ ...flip, type: 'pairsbrawl.flip' }) ?? false
            }
            players={view.players}
            round={round}
            youId={youId}
          />
        ) : (
          <PairsTable
            clock={clock}
            players={view.players}
            round={round}
            youId={youId}
          />
        )}
      </div>
    )
  }

  // A seated console plays its own boards; the room watches which board each
  // seat is on, on the wall or on this screen when it is the only one.
  if (view.phase === 'playing' && round?.content.kind === 'puzzles') {
    return (
      <div className='stage solo puzzles-stage'>
        {youId !== null && playsThisRound ? (
          <PuzzlesSeat
            clock={clock}
            onPuzzleMove={(frame) => controls?.send(frame) ?? false}
            round={round}
            view={view}
          />
        ) : (
          <PuzzlesTable
            players={view.players}
            round={round}
            roundClock={<RoundClock clock={clock} view={view} />}
            youId={youId}
          />
        )}
      </div>
    )
  }

  // A seated console resizes its own figure; the room watches who has sent,
  // on the wall or on this screen when it is the only one.
  if (view.phase === 'playing' && round?.content.kind === 'scale') {
    return (
      <div className='stage solo scale-stage'>
        {youId !== null && playsThisRound ? (
          <ScaleSeat
            closesInMs={currentDeadline({ clock, view })?.remainingMs ?? null}
            key={round.id}
            onAnswer={(answer) =>
              controls?.send({
                answer,
                roundId: round.id,
                type: 'player.answer'
              }) ?? false
            }
            onLean={(answer) =>
              controls?.send({
                answer,
                roundId: round.id,
                type: 'player.lean'
              }) ?? false
            }
            round={round}
            seat={view.players.findIndex((player) => player.id === youId)}
            youId={youId}
          />
        ) : (
          <ScaleTable
            players={view.players}
            round={round}
            roundClock={<RoundClock clock={clock} view={view} />}
            youId={youId}
          />
        )}
      </div>
    )
  }

  // A seated console takes the pot from its own button; the room watches the
  // seats cross over on the wall, or on this screen when it is the only one.
  if (view.phase === 'playing' && round?.content.kind === 'rush') {
    return (
      <div className='stage solo rush-stage'>
        {youId !== null && playsThisRound ? (
          <RushSeat
            clock={clock}
            onBuzz={(roundId) =>
              controls?.send({ roundId, type: 'player.buzz' }) ?? false
            }
            players={view.players}
            round={round}
            youId={youId}
          />
        ) : (
          <RushTable
            clock={clock}
            players={view.players}
            round={round}
            youId={youId}
          />
        )}
      </div>
    )
  }

  // Nothing beside it either, and for the opposite reason: the room is not
  // waiting for this screen to change, and it must not.
  if (view.phase === 'playing' && round?.content.kind === 'innerclock') {
    return (
      <div className='stage solo'>
        <InnerclockStage
          onPress={(roundId) =>
            controls?.send({ roundId, type: 'player.buzz' }) ?? false
          }
          refusal={controls?.lastRefusal ?? null}
          round={round}
          youId={youId}
        />
      </div>
    )
  }

  if (view.phase === 'playing' && round?.content.kind === 'slate') {
    return slateWall.isOnWall ? (
      <SlateCorrectionStage controls={controls} view={view} />
    ) : (
      <SlateWritingStage controls={controls} view={view} />
    )
  }

  if (view.phase === 'playing' && round?.content.kind === 'petitbac') {
    const roundId = round.id

    // A seat stamped on the round writes and votes here like any other; one
    // that arrived after it watches the wall's stage until the next.
    if (
      controls !== null &&
      youId !== null &&
      round.content.yourSheet !== null
    ) {
      const reading = { ...view, youId }

      return (
        <div className='stage petit-bac-seat'>
          {round.content.sheetsClosed ? (
            <PetitBacVote
              onDone={(categoryIndex) =>
                controls.send({
                  categoryIndex,
                  roundId,
                  type: 'petitbac.doneVoting'
                })
              }
              onVote={(vote) =>
                controls.send({ ...vote, roundId, type: 'petitbac.vote' })
              }
              round={round}
              view={reading}
            />
          ) : (
            <PetitBacSheet
              clock={clock}
              onStop={() => controls.send({ roundId, type: 'petitbac.stop' })}
              onWrite={(categoryIndex, answer) =>
                controls.send({
                  answer,
                  categoryIndex,
                  roundId,
                  type: 'petitbac.write'
                })
              }
              round={round}
              view={reading}
            />
          )}
        </div>
      )
    }

    return <PetitBacStage round={round} view={view} />
  }

  if (view.phase === 'playing' && round != null) {
    return (
      <PlayingStage
        answersAs={
          playsThisRound ? youId : (round.openedWithPlayerIds?.[0] ?? null)
        }
        clock={clock}
        onAnswer={
          playsThisRound
            ? (answer) =>
                controls.send({
                  answer,
                  roundId: round.id,
                  type: 'player.answer'
                })
            : null
        }
        onLean={
          playsThisRound
            ? (answer) =>
                controls.send({
                  answer,
                  roundId: round.id,
                  type: 'player.lean'
                })
            : null
        }
        onTick={
          playsThisRound
            ? (cell, isTicked) =>
                controls.send({
                  cell,
                  isTicked,
                  roundId: round.id,
                  type: 'blacksquare.tick'
                })
            : null
        }
        refusal={controls?.lastRefusal ?? null}
        round={round}
        view={view}
      >
        {controls !== null && round.content.kind === 'challenge' && (
          <ChallengePlacing
            isLive={controls.isLive}
            key={round.id}
            round={round}
            send={controls.send}
            view={view}
          />
        )}
        {/* The answer, where the host alone reads it: never on a console the
            room is watching. */}
        {controls?.isRosterBeside === true &&
          round.content.kind === 'makenumber' &&
          view.currentContent?.kind === 'makenumber' &&
          view.currentContent.solution !== null && (
            <MakeNumberShortest
              solution={view.currentContent.solution}
              target={round.content.target}
              tiles={round.content.tiles}
            />
          )}
        {controls !== null &&
          view.settings.teams.kind === 'aloud' &&
          round.content.kind !== 'challenge' && (
            <TeamVerdicts
              isLive={controls.isLive}
              key={round.id}
              round={round}
              send={controls.send}
              view={view}
            />
          )}
      </PlayingStage>
    )
  }

  if (view.phase === 'buzzed' && round?.activeBuzz != null) {
    const buzzerId = round.activeBuzz.playerId
    const buzzerSeat = view.players.findIndex(
      (player) => player.id === buzzerId
    )
    const content = view.currentContent
    const matchsticks = matchsticksContent(round)

    // The console judges, and has to hold the answer to; the wall only says who
    // has the floor and for how long.
    const judging =
      controls !== null && content !== null && holdsTheAnswer(content)
        ? { content, controls }
        : null

    if (controls !== null && judging === null) {
      return <div className='stage solo' />
    }

    return (
      <div className='stage solo'>
        <VerdictPanel
          buzz={round.activeBuzz}
          clock={clock}
          content={judging?.content ?? null}
          isAnswerFolded={judging?.controls.isAnswerFolded ?? false}
          key={round.activeBuzz.atServerTime}
          matchsticksGlyphs={matchsticks?.puzzle.glyphs ?? null}
          nickname={view.players[buzzerSeat]?.nickname ?? '—'}
          onJudge={
            judging === null
              ? null
              : (verdict) => {
                  judging.controls.send({
                    playerId: buzzerId,
                    roundId: round.id,
                    type: 'host.judge',
                    verdict
                  })
                }
          }
          seat={Math.max(buzzerSeat, 0)}
          stimulus={
            matchsticks !== null ? (
              <MatchsticksPrompt
                answerMode={round.answerMode}
                puzzle={matchsticks.puzzle}
              />
            ) : round.content.kind === 'fiveclues' ? (
              <FiveCluesClimb
                clock={clock}
                isResumed
                players={view.players}
                round={round}
              />
            ) : null
          }
        />
      </div>
    )
  }

  if (view.phase === 'revealed' && round != null) {
    const hold = revealHoldOf({ round, settings: view.settings })

    // The standings, at the one moment the room asks for them. They are on this
    // screen during `playing` already, where nobody is looking at them — the
    // reveal is when the table wants to know what the round did to the game.
    return (
      // How many rows the standings hold, for the same reason the board carries
      // its own count: beside a board and on half the width, this one buys its
      // height by dividing its box rather than by taking a second column.
      //
      // `holding` is what the height budgets read: a bar spends a row of the
      // screen the three formulas below are dividing, so they have to know
      // whether it is there.
      <>
        <ScoreTrack
          players={view.players}
          teams={view.teams}
          trackLength={
            view.settings.board.kind === 'track'
              ? view.settings.board.length
              : undefined
          }
          youId={youId}
        />
        <div
          className={classNames('stage revealed', hold !== null && 'holding')}
          style={{
            '--standings-rows': standingsRowsOf({
              board: view.settings.board,
              players: view.players,
              teams: view.teams
            })
          }}
        >
          <RevealPanel
            isWallShowing={view.isWallConnected}
            lineUp={view.settings.lineUp}
            onRegroup={
              controls === null
                ? undefined
                : (regroup) => controls.send({ ...regroup, roundId: round.id })
            }
            onStrike={
              controls === null
                ? undefined
                : (strike) =>
                    controls.send({
                      ...strike,
                      roundId: round.id,
                      type: 'host.strikeRow'
                    })
            }
            players={view.players}
            round={round}
            youId={youId}
          />
          {/* On the podium the players' column already ranks them. */}
          {controls?.isRosterBeside !== true && (
            <Standings
              board={view.settings.board}
              marksReady
              onAdjust={
                controls === null
                  ? undefined
                  : (team, cases) => {
                      controls.send({
                        change: { cases, kind: 'cases' },
                        target: { kind: 'team', teamId: team.id },
                        type: 'host.adjustScore'
                      })
                    }
              }
              players={view.players}
              rankedBefore={rankedBefore}
              teams={view.teams}
              youId={youId}
            />
          )}
          <OpeningRefusalNotice refusal={view.openingRefusedFor} />
          {hold !== null && (
            <RevealHold
              clock={clock}
              label={
                round.isReadyHold ? translate('host.ready.everyone') : undefined
              }
              {...hold}
            />
          )}
        </div>
      </>
    )
  }

  if (view.phase === 'finished') {
    return (
      <div className='stage finished'>
        <FinalBoard
          board={view.settings.board}
          isRankedBeside={
            controls?.isRosterBeside === true && view.teams.length === 0
          }
          playedGames={view.playedGames}
          players={view.players}
          teams={view.teams}
          youId={youId}
        />
        <TableStartHold clock={clock} view={view} />
      </div>
    )
  }

  // A table of teams sitting down, read across the room: the setup is the
  // panel's, and what the room reads is who sits with whom.
  if (controls === null && isSetAsTable(view.settings)) {
    return (
      <TableLobby clock={clock} roomCode={roomCode} view={view} youId={youId} />
    )
  }

  return (
    <LobbyStage
      clock={clock}
      controls={controls}
      isBoardAround={isBoardAround}
      roomCode={roomCode}
      view={view}
      youId={youId}
    />
  )
}

/**
 * The game about to open, named only on an evening of several, and by the
 * game alone: which of its entries it is belongs to the host's running order,
 * and an ordinal on the wall reads as the round count.
 */
const NextGameName: React.FC<{ settings: RoomSettings }> = ({ settings }) => {
  const translate = useTranslate()

  if (settings.lineUp.length < 2 || settings.game === null) {
    return null
  }

  return (
    <h2 className='next-game'>{translate(gameNameKey(settings.game.kind))}</h2>
  )
}

/**
 * The round the room is still talking about, which the view stops carrying the
 * moment the next one opens: `openRound` replaces `room.round`, so by the time
 * a countdown is on screen the reveal it interrupted is gone from the snapshot.
 *
 * Held here rather than added to the wire, because it is the screen's own
 * memory of what it drew — the server has nothing to say about a round it has
 * finished with, and a second round on the room view would have to be kept
 * honest through a reload, a takeover and a game change for one screen's sake.
 * A screen that reloads mid-countdown simply gets the number alone, which is
 * the screen this replaced.
 */
const useRoundStillBeingTalkedAbout = (
  view: HostRoomView | null
): RoundView | null => {
  const [lastRevealed, setLastRevealed] = useState<RoundView | null>(null)

  if (
    view?.phase === 'revealed' &&
    view.round !== null &&
    view.round !== lastRevealed
  ) {
    setLastRevealed(view.round)
  }

  // A game that ended and a room back in its lobby have nothing to recap, and
  // the next game must not open on the last one's answer.
  if (
    lastRevealed !== null &&
    (view === null || view.phase === 'lobby' || view.phase === 'finished')
  ) {
    setLastRevealed(null)
  }

  return lastRevealed
}

/**
 * The order the seats and the teams stood in before the reveal moved them, and
 * each seat's score, so the standings can travel to their new places and the
 * totals count up rather than arrive re-ranked and re-scored. The scores land
 * with the reveal, which leaves the last snapshot before it holding the old
 * ones. The screen's own memory again: one that reloads on a reveal draws the
 * board where it stands.
 */
const useStandingBeforeTheReveal = (
  view: HostRoomView | null
): StandingBefore | null => {
  const [rankedBefore, setRankedBefore] = useState<StandingBefore | null>(null)

  if (view !== null && view.phase !== 'revealed') {
    const ranked: StandingBefore = {
      scores: new Map(view.players.map((player) => [player.id, player.score])),
      seats: buildScoreboard(view.players).map(({ player }) => player.id),
      teams: buildTeamBoard(view.teams).map(({ team }) => team.id)
    }

    if (
      rankedBefore === null ||
      !isSameOrder({ left: ranked.seats, right: rankedBefore.seats }) ||
      !isSameOrder({ left: ranked.teams, right: rankedBefore.teams }) ||
      !isSameScores({ left: ranked.scores, right: rankedBefore.scores })
    ) {
      setRankedBefore(ranked)
    }
  }

  return rankedBefore
}

const isSameScores = ({
  left,
  right
}: {
  left: ReadonlyMap<string, number>
  right: ReadonlyMap<string, number>
}): boolean =>
  left.size === right.size &&
  [...left].every(([id, score]) => right.get(id) === score)

const isSameOrder = ({
  left,
  right
}: {
  left: readonly string[]
  right: readonly string[]
}): boolean =>
  left.length === right.length && left.every((id, at) => id === right[at])
