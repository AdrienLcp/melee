import { classNames } from '@adrienlcp/react'
import type React from 'react'
import { useId, useRef, useState } from 'react'
import { Button as ReactAriaButton } from 'react-aria-components'

import type { BlackSquareLabels } from '@melee/protocol/black-square'
import type {
  FlagRoundMessage,
  LeanAnswer
} from '@melee/protocol/client-message'
import type { SentEstimate } from '@melee/protocol/estimate'
import { FIVE_CLUES_CLUE_COUNT } from '@melee/protocol/five-clues'
import type { GameKind } from '@melee/protocol/game'
import { HIGHER_LOWER_PAIR_COUNT } from '@melee/protocol/higher-lower'
import type { PlayerId } from '@melee/protocol/identifiers'
import type { SentMove } from '@melee/protocol/matchsticks'
import type {
  ActiveBuzz,
  PlayerRoomView,
  PublicPlayer,
  RoundView
} from '@melee/protocol/room'
import type { ColourHex } from '@melee/protocol/swatch'
import type { DatedTimelineEvent } from '@melee/protocol/timeline'

import { cueOf, whatTheRoomNames } from '@melee/core/blindtest/typed-answer'
import { answerPointsOf } from '@melee/core/board/answer-points'
import { isSpotOn } from '@melee/core/estimate/estimate-pay'
import {
  type BuzzBlocker,
  findBuzzBlocker
} from '@melee/core/round/buzz-eligibility'
import { type GameBest, gameTitlesOf } from '@melee/core/scoring/best-per-game'
import {
  buildScoreboard,
  hasAnybodyScored,
  roundPlacingOf,
  standingOf,
  standsOnPodium
} from '@melee/core/scoring/scoreboard'
import { playsThisRound } from '@melee/core/team/duel'
import { teamOfSeat, teamStandingOf } from '@melee/core/team/team-board'
import {
  type ClockEstimate,
  millisecondsUntil
} from '@melee/core/time/clock-sync'

import { LightsRace } from '@/features/host/lights-race'
import { LightsRanking } from '@/features/host/lights-ranking'
import { PairsReveal } from '@/features/host/pairs-reveal'
import { PairsTable } from '@/features/host/pairs-table'
import { PuzzlesTable } from '@/features/host/puzzles-table'
import { RushTable } from '@/features/host/rush-table'
import { ScaleTable } from '@/features/host/scale-table'
import { useCrossFadeOnReshape } from '@/features/host/use-cross-fade-on-reshape'
import { type PlayerAnswer, TypedAnswer } from '@/features/player/answer-forms'
import { BackAtTheTable } from '@/features/player/back-at-the-table'
import { BlackSquareAnswer } from '@/features/player/black-square-answer'
import { ChoosingRound } from '@/features/player/choosing-round'
import { EstimateAnswer } from '@/features/player/estimate-answer'
import {
  FiveCluesSeat,
  FiveCluesSeatLadder
} from '@/features/player/five-clues-seat'
import { HigherLowerAnswer } from '@/features/player/higher-lower-answer'
import { InnerclockPress } from '@/features/player/innerclock-press'
import { LightsBoard } from '@/features/player/lights-board'
import { LongestWordAnswer } from '@/features/player/longest-word-answer'
import { LongestWordRevealed } from '@/features/player/longest-word-revealed'
import { MakeNumberAnswer } from '@/features/player/make-number-answer'
import { MakeNumberRevealed } from '@/features/player/make-number-revealed'
import { MapAnswer } from '@/features/player/map-answer'
import { MatchsticksMove } from '@/features/player/matchsticks-move'
import { MostLikelyBallot } from '@/features/player/most-likely-ballot'
import { MysteryWordAnswer } from '@/features/player/mystery-word-answer'
import { MysteryWordRevealed } from '@/features/player/mystery-word-revealed'
import { PairsSeat } from '@/features/player/pairs-seat'
import { PetitBacReveal } from '@/features/player/petit-bac-reveal'
import { PetitBacSheet, PetitBacVote } from '@/features/player/petit-bac-sheet'
import type { PlayerRoundProps } from '@/features/player/player-round'
import { TeamFinish } from '@/features/player/player-teams'
import { PuzzlesOutcome } from '@/features/player/puzzles-outcome'
import { PuzzlesSeat } from '@/features/player/puzzles-seat'
import { ReflexBuzzer } from '@/features/player/reflex-buzzer'
import { RoundClock } from '@/features/player/round-clock'
import { RoundQuestion } from '@/features/player/round-question'
import { RushOutcome } from '@/features/player/rush-outcome'
import { RushSeat } from '@/features/player/rush-seat'
import { ScaleOutcome } from '@/features/player/scale-outcome'
import { ScaleSeat } from '@/features/player/scale-seat'
import {
  SlateOnTheWall,
  SlateSheet,
  SlateWholeSheet
} from '@/features/player/slate-sheet'
import { StakedRound } from '@/features/player/staked-round'
import { SwatchRound } from '@/features/player/swatch-round'
import { ThinkAlikeAnswer } from '@/features/player/think-alike-answer'
import { ThinkAlikeRevealed } from '@/features/player/think-alike-revealed'
import { TimelineAnswer } from '@/features/player/timeline-answer'
import { TimelineThreads } from '@/features/player/timeline-threads'
import { YourTrackStrip } from '@/features/player/your-track-strip'
import { answerFitting } from '@/helpers/answer-fitting'
import {
  isHoldInReadyPress,
  revealHoldOf,
  tableStartHoldOf
} from '@/helpers/reveal-hold'
import {
  atlasContent,
  blackSquareContent,
  blindtestContent,
  estimateContent,
  estimateRatioOf,
  fiveCluesContent,
  higherLowerContent,
  innerclockContent,
  lightsContent,
  longestWordContent,
  makeNumberContent,
  matchsticksContent,
  mostLikelyContent,
  mysteryWordContent,
  pairsBrawlContent,
  petitBacContent,
  placesFromBestOf,
  puzzlesContent,
  quizContent,
  reflexContent,
  rightPairsOf,
  rushContent,
  scaleContent,
  sentOrderOf,
  swappedPairsOf,
  swatchContent,
  thinkAlikeContent,
  timelineContent
} from '@/helpers/round-content'
import { shownPoints } from '@/helpers/shown-points'
import { slateLabelsOf } from '@/helpers/slate-labels'
import { coverSourceOf } from '@/infrastructure/api/melee-api'
import { buzzFeedback } from '@/infrastructure/browser'
import { nowMs } from '@/infrastructure/clock'
import { AskedQuestion } from '@/presentation/components/asked-question'
import { BlackSquareReveal } from '@/presentation/components/black-square-reveal'
import { BlackSquareSpoken } from '@/presentation/components/black-square-spoken'
import { CountedBoard } from '@/presentation/components/counted-board'
import { CountrySilhouette } from '@/presentation/components/country-silhouette'
import { EstimateLine } from '@/presentation/components/estimate-line'
import { EstimatePhoto } from '@/presentation/components/estimate-photo'
import { EstimateQuestion } from '@/presentation/components/estimate-question'
import { FigurePicture } from '@/presentation/components/figure-picture'
import { FiveCluesReveal } from '@/presentation/components/five-clues-reveal'
import { FlagPicture } from '@/presentation/components/flag-picture'
import { FloorClock } from '@/presentation/components/floor-clock'
import { HigherLowerPairs } from '@/presentation/components/higher-lower-pairs'
import { MapPrompt } from '@/presentation/components/map-prompt'
import { MapReveal } from '@/presentation/components/map-reveal'
import { MatchstickRow } from '@/presentation/components/matchstick-row'
import { MatchsticksPrompt } from '@/presentation/components/matchsticks-prompt'
import { MostLikelyTally } from '@/presentation/components/most-likely-tally'
import { NoticeCard } from '@/presentation/components/notice-card'
import { Pawn } from '@/presentation/components/pawn'
import { PerGameList } from '@/presentation/components/per-game-list'
import { ReactionBoard } from '@/presentation/components/reaction-board'
import { RebusLine } from '@/presentation/components/rebus-line'
import { ReviewFlag } from '@/presentation/components/review-flag'
import { RoundPodium, useWordsOf } from '@/presentation/components/round-podium'
import { Scoreboard } from '@/presentation/components/scoreboard'
import { SeatPodium } from '@/presentation/components/seat-podium'
import { SectionHeading } from '@/presentation/components/section-heading'
import { SwatchChip } from '@/presentation/components/swatch-chip'
import { SwatchGuesses } from '@/presentation/components/swatch-guesses'
import { TeamMove } from '@/presentation/components/team-move'
import { TeamRoster } from '@/presentation/components/team-roster'
import { ThisRoundHeading } from '@/presentation/components/this-round-heading'
import { TimelineStrip } from '@/presentation/components/timeline-strip'
import { typedName } from '@/presentation/components/typed-name'
import {
  useMoveWords,
  useOrderWords
} from '@/presentation/components/use-distance-words'
import {
  useFactorWords,
  useQuantityWords
} from '@/presentation/components/use-quantity-words'
import { VisuallyHidden } from '@/presentation/components/visually-hidden'
import {
  floorOutcome,
  useBuzzOutcome
} from '@/presentation/haptics/buzz-outcome'
import { useI18n, useTranslate } from '@/presentation/i18n/i18n-provider'
import { RichText } from '@/presentation/i18n/rich-text'
import { buzzBlockerKey, type Translate } from '@/presentation/i18n/translation'
import { useTeamName } from '@/presentation/i18n/use-team-name'
import { currentDeadline } from '@/presentation/timing/last-seconds'

type RevealedRoundProps = {
  clock: ClockEstimate | null
  onReady: (isReady: boolean) => boolean
  onReviewFlag: (message: FlagRoundMessage) => boolean
  round: RoundView
  view: PlayerRoomView
}

/**
 * The game so far under the round, ruled off from it: the seats ranked, or in
 * a team room the teams — the place a seat is owed there is its team's, as on
 * the final board. Its heading carries this seat's place, and on a track the
 * case its pawn stands on comes first; no row carries what the round paid,
 * which is the round's block.
 */
const OverallStandings: React.FC<{
  view: PlayerRoomView
}> = ({ view }) => {
  const translate = useTranslate()
  const teamName = useTeamName()
  const titleId = useId()
  const { board } = view.settings
  const isByTeam = view.teams.length > 0
  const standing = isByTeam
    ? teamStandingOf({ playerId: view.youId, teams: view.teams })
    : standingOf({ players: view.players, youId: view.youId })
  const title = translate('round.overallStandings')
  const section = useRef<HTMLElement>(null)

  // A board laid or taken up mid-game brings the race's strip in over the
  // list, or takes it away: the block fades from one to the other and eases
  // to its new height rather than jump.
  useCrossFadeOnReshape({ box: section, shape: board.kind })

  return (
    <section aria-labelledby={titleId} className='overall' ref={section}>
      <SectionHeading
        aside={
          standing === null
            ? null
            : translate('player.standing.overall', {
                count: standing.roomSize,
                rank: standing.rank
              })
        }
        id={titleId}
      >
        {title}
      </SectionHeading>
      <YourTrackStrip isWhole view={view} />
      {isByTeam ? (
        <TeamRoster
          isRanked
          label={title}
          marksReady
          players={view.players}
          teamDetail={
            board.kind === 'track'
              ? (team) => (
                  <TeamMove
                    length={board.length}
                    name={teamName(team)}
                    position={team.board}
                  />
                )
              : undefined
          }
          teams={view.teams}
          youId={view.youId}
        />
      ) : (
        <Scoreboard
          hasPawns
          marksReady
          players={view.players}
          trackLength={board.kind === 'track' ? board.length : undefined}
          youId={view.youId}
        />
      )}
    </section>
  )
}

/**
 * Every seat's colour held against the one shown, after the press and before
 * the game so far: the first screen owes the round's own block, and the page
 * scrolls to the rest of the table.
 */
const TableColours: React.FC<{
  round: RoundView
  view: PlayerRoomView
}> = ({ round, view }) => {
  const translate = useTranslate()
  const titleId = useId()
  const colours = swatchContent(round)?.revealedColours ?? []

  if (colours.length === 0) {
    return null
  }

  return (
    <section aria-labelledby={titleId} className='table-colours'>
      <SectionHeading id={titleId}>
        {translate('swatch.reveal.table')}
      </SectionHeading>
      <SwatchGuesses
        layout='rows'
        players={view.players}
        round={round}
        youId={view.youId}
      />
    </section>
  )
}

type HostAwayFoldProps = Pick<PlayerRoomView, 'isHostConnected'>

/**
 * The console gone, said first on a screen that keeps what the round turned
 * out to be: the reveal and the final board stay readable under it, where a
 * round still running gives way to the card whole.
 */
const HostAwayFold: React.FC<HostAwayFoldProps> = ({ isHostConnected }) => {
  const translate = useTranslate()

  return (
    <div
      className='fold host-away'
      data-open={!isHostConnected || undefined}
      inert={isHostConnected}
    >
      <div>
        <NoticeCard title={translate('buzz.blocked.host_away')} />
      </div>
    </div>
  )
}

const RevealedRound: React.FC<RevealedRoundProps> = ({
  clock,
  onReady,
  onReviewFlag,
  round,
  view
}) => {
  const translate = useTranslate()
  const wordsOf = useWordsOf(round)
  const readyHold = isHoldInReadyPress({ round, settings: view.settings })
    ? revealHoldOf({ round, settings: view.settings })
    : null

  return (
    <section className='player-round revealed'>
      {/* Grouped here rather than placed in the stylesheet, because the wide
        screen lays the round beside the standings and a grid item spanning
        rows it never declared silently resolves back to the first one. */}
      <div className='outcome'>
        <HostAwayFold isHostConnected={view.isHostConnected} />
        <Revealed round={round} view={view} />
        {/* On the answer it questions, rather than among the presses. */}
        <ReviewFlag
          phase={view.phase}
          round={round}
          send={onReviewFlag}
          unfolds='down'
        />
        <ThisRoundHeading lineUp={view.settings.lineUp} round={round} />
        <YourRound round={round} view={view} />
      </div>
      {/* The server stops the hold while the console is away, so the slot
        that counted down to the next round closes with it: the card at the top
        of the round's block says why nothing comes next. */}
      <div className='hold'>
        {round.isFinal && (
          <div
            className='fold'
            data-open={view.isHostConnected || undefined}
            inert={!view.isHostConnected}
          >
            <div>
              <NoticeCard
                detail={translate('player.gameOver.detail')}
                title={translate('player.gameOver.title')}
              />
            </div>
          </div>
        )}
        <div
          className='fold'
          data-open={view.isHostConnected || undefined}
          inert={!view.isHostConnected}
        >
          <RoundClock clock={clock} view={view} />
        </div>
      </div>
      {/* Every seat the round opened on. Twenty-four rows push the press a
        screen down, so it is laid last and held to the foot of the screen
        until the page scrolls to where it rests. */}
      <RoundPodium
        isEverySeat
        players={view.players}
        round={round}
        wordsOf={wordsOf}
        youId={view.youId}
      />
      <TableColours round={round} view={view} />
      <OverallStandings view={view} />
      <BackAtTheTable
        clock={clock}
        hold={readyHold}
        onReady={onReady}
        view={view}
      />
    </section>
  )
}

/**
 * What a seated player's screen draws once the countdown is over — every
 * game's answer, its reveal and the final board — split from the page so a
 * player arriving loads the join form and the lobby alone. `PlayerRound`
 * fetches it from the lobby, well before a round needs it.
 */
export const PlayerRoundStage: React.FC<PlayerRoundProps> = ({
  clock,
  onAnswer,
  onBuzz,
  onLean,
  onStake,
  onPetitBac,
  onReady,
  onReviewFlag,
  onPuzzleMove,
  onTap,
  onFlip,
  onTick,
  onWriteLine,
  refusal,
  view
}) => {
  const { locale, translate } = useI18n()
  const round = view.round

  if (view.phase === 'revealed' && round != null) {
    return (
      <RevealedRound
        clock={clock}
        onReady={onReady}
        onReviewFlag={onReviewFlag}
        round={round}
        view={view}
      />
    )
  }

  if (view.phase === 'finished') {
    const again = (
      <BackAtTheTable
        clock={clock}
        hold={tableStartHoldOf(view)}
        onReady={onReady}
        view={view}
      />
    )

    const { bests, titles } = gameTitlesOf({
      games: view.playedGames,
      seatIds: view.players.map((player) => player.id)
    })
    const perGame = (
      <PerGame bests={bests} players={view.players} youId={view.youId} />
    )

    return (
      <section className='player-round finished'>
        <HostAwayFold isHostConnected={view.isHostConnected} />
        {view.teams.length > 0 ? (
          <>
            <TeamFinish titles={titles} view={view} />
            {perGame}
            {again}
          </>
        ) : (
          <>
            {hasAnybodyScored(view.players) ? (
              <SeatPodium
                isWinners
                players={view.players}
                titles={titles}
                titlesShown='marks'
                youId={view.youId}
              />
            ) : (
              <h1 className='final-nobody'>{translate('host.final.nobody')}</h1>
            )}
            <FinalRows titles={titles} view={view} />
            {perGame}
            {again}
          </>
        )}
      </section>
    )
  }

  // A duel between two other seats: this one is in the game and owes nothing,
  // so it reads the round over a duellist's shoulder — the room may have no
  // wall to watch it on.
  if (
    view.phase === 'playing' &&
    round != null &&
    round.duel !== null &&
    !playsThisRound({ duel: round.duel, seatId: view.youId })
  ) {
    return <WatchedDuel clock={clock} round={round} view={view} />
  }

  // Below the reveal and the final board on purpose: those are what the round
  // turned out to be, and a player who walked in on it is in the room for them.
  // What it must not be shown is the form, because the server refuses every
  // frame it could send — a field that cannot be submitted is worse than a wait.
  if (round?.joinedAfterStart === true) {
    return (
      <section className='player-round notice'>
        <NoticeCard
          detail={translate('player.midRound.detail')}
          title={translate('player.midRound.title')}
        />
      </section>
    )
  }

  // Nothing to press in any phase: the table plays it, the host calls who
  // won, and the server refuses a buzz.
  if (
    (view.phase === 'playing' || view.phase === 'buzzed') &&
    round?.content.kind === 'challenge'
  ) {
    return (
      <section className='player-round notice'>
        <NoticeCard
          detail={translate('challenge.atTheTable')}
          title={
            round.content.labels?.[locale] ?? translate('challenge.untitled')
          }
        />
      </section>
    )
  }

  if (view.phase === 'playing' && round?.content.kind === 'slate') {
    const labels = slateLabelsOf(view.settings)
    const hasOpenItem = round.content.itemStates.includes('open')

    return (
      <section className='player-round'>
        <SlateOnTheWall isCompact={hasOpenItem} labels={labels} round={round} />
        {hasOpenItem && (
          <SlateSheet
            labels={labels}
            onWrite={(itemIndex, answer) =>
              onWriteLine(itemIndex, answer, round.id)
            }
            round={round}
          />
        )}
        {round.content.currentItemIndex !== null && (
          <SlateWholeSheet labels={labels} round={round} />
        )}
      </section>
    )
  }

  if (view.phase === 'playing' && round?.content.kind === 'petitbac') {
    const roundId = round.id

    return (
      <section className='player-round petit-bac-round'>
        {round.content.sheetsClosed ? (
          <PetitBacVote
            onDone={(categoryIndex) =>
              onPetitBac({
                categoryIndex,
                roundId,
                type: 'petitbac.doneVoting'
              })
            }
            onVote={(vote) =>
              onPetitBac({ ...vote, roundId, type: 'petitbac.vote' })
            }
            round={round}
            view={view}
          />
        ) : (
          <PetitBacSheet
            clock={clock}
            onStop={() => onPetitBac({ roundId, type: 'petitbac.stop' })}
            onWrite={(categoryIndex, answer) =>
              onPetitBac({
                answer,
                categoryIndex,
                roundId,
                type: 'petitbac.write'
              })
            }
            round={round}
            view={view}
          />
        )}
      </section>
    )
  }

  if (view.phase === 'playing' && view.round !== null) {
    const round = view.round

    const answerWithRound = (answer: PlayerAnswer): boolean =>
      onAnswer(answer, round.id)
    const leanWithRound = (answer: LeanAnswer | null): boolean =>
      onLean(answer, round.id)
    const closesInMs = currentDeadline({ clock, view })?.remainingMs ?? null

    if (round.content.kind === 'innerclock') {
      return (
        <InnerclockPress onPress={onBuzz} refusal={refusal} round={round} />
      )
    }

    if (round.content.kind === 'lights') {
      return (
        <LightsBoard
          clock={clock}
          onTap={onTap}
          round={round}
          youId={view.youId}
        />
      )
    }

    if (round.content.kind === 'pairsbrawl') {
      return (
        <PairsSeat
          clock={clock}
          onFlip={onFlip}
          players={view.players}
          round={round}
          youId={view.youId}
        />
      )
    }

    if (round.content.kind === 'puzzles') {
      return (
        <PuzzlesSeat
          clock={clock}
          onPuzzleMove={onPuzzleMove}
          round={round}
          view={view}
        />
      )
    }

    if (round.content.kind === 'rush') {
      return (
        <RushSeat
          clock={clock}
          onBuzz={onBuzz}
          players={view.players}
          round={round}
          youId={view.youId}
        />
      )
    }

    if (round.content.kind === 'reflex') {
      return (
        <ReflexBuzzer
          clock={clock}
          onBuzz={onBuzz}
          round={round}
          youId={view.youId}
        />
      )
    }

    const atlas = atlasContent(round)

    if (atlas?.target != null) {
      return (
        <section className='player-round map-round'>
          <div className='round-card'>
            <MapPrompt target={atlas.target} />
            <RoundClock clock={clock} view={view} />
          </div>
          <MapAnswer
            closesInMs={closesInMs}
            key={round.id}
            onAnswer={answerWithRound}
            onLean={leanWithRound}
            round={round}
            seat={view.players.findIndex((player) => player.id === view.youId)}
            youId={view.youId}
          />
        </section>
      )
    }

    if (scaleContent(round) !== null) {
      return (
        <section className='player-round scale-round'>
          <RoundClock clock={clock} view={view} />
          <ScaleSeat
            closesInMs={closesInMs}
            key={round.id}
            onAnswer={answerWithRound}
            onLean={leanWithRound}
            round={round}
            seat={view.players.findIndex((player) => player.id === view.youId)}
            youId={view.youId}
          />
        </section>
      )
    }

    if (swatchContent(round) !== null) {
      return (
        <section className='player-round swatch-round'>
          <RoundClock clock={clock} view={view} />
          <SwatchRound
            clock={clock}
            closesInMs={closesInMs}
            onAnswer={answerWithRound}
            onLean={leanWithRound}
            round={round}
            youId={view.youId}
          />
        </section>
      )
    }

    const estimate = estimateContent(round)

    if (estimate !== null) {
      return (
        <section className='player-round estimate-round'>
          <div className='round-card'>
            <EstimateQuestion question={estimate.question} />
            <RoundClock clock={clock} view={view} />
          </div>
          <EstimateAnswer
            closesInMs={closesInMs}
            key={round.id}
            onAnswer={answerWithRound}
            onLean={leanWithRound}
            round={round}
            youId={view.youId}
          />
        </section>
      )
    }

    if (higherLowerContent(round) !== null) {
      return (
        <section className='player-round higher-lower-round'>
          <HigherLowerAnswer
            card={(prompt) => (
              <div className='round-card'>
                {prompt}
                <RoundClock clock={clock} view={view} />
              </div>
            )}
            key={round.id}
            onAnswer={answerWithRound}
            round={round}
            youId={view.youId}
          />
        </section>
      )
    }

    if (mysteryWordContent(round) !== null) {
      return (
        <section className='player-round mystery-word-round'>
          <RoundClock clock={clock} view={view} />
          <MysteryWordAnswer
            closesInMs={closesInMs}
            key={round.id}
            onAnswer={answerWithRound}
            onLean={leanWithRound}
            paysForSpeed={view.settings.paysForSpeed}
            players={view.players}
            refusal={refusal}
            round={round}
            youId={view.youId}
          />
        </section>
      )
    }

    if (longestWordContent(round) !== null) {
      return (
        <section className='player-round longest-word-round'>
          <RoundClock clock={clock} view={view} />
          <LongestWordAnswer
            closesInMs={closesInMs}
            key={round.id}
            onAnswer={answerWithRound}
            onLean={leanWithRound}
            refusal={refusal}
            round={round}
          />
        </section>
      )
    }

    if (makeNumberContent(round) !== null) {
      return (
        <section className='player-round make-number-round'>
          <RoundClock clock={clock} view={view} />
          <MakeNumberAnswer
            closesInMs={closesInMs}
            key={round.id}
            onAnswer={answerWithRound}
            onLean={leanWithRound}
            refusal={refusal}
            round={round}
          />
        </section>
      )
    }

    const thinkAlike = thinkAlikeContent(round)

    if (thinkAlike !== null) {
      return (
        <section className='player-round think-alike-round'>
          <div className='round-card'>
            <p className='think-alike-prompt'>{thinkAlike.prompt}</p>
            <RoundClock clock={clock} view={view} />
          </div>
          <ThinkAlikeAnswer
            closesInMs={closesInMs}
            key={round.id}
            onAnswer={answerWithRound}
            onLean={leanWithRound}
            players={view.players}
            round={round}
            youId={view.youId}
          />
        </section>
      )
    }

    const mostLikely = mostLikelyContent(round)

    if (mostLikely !== null) {
      return (
        <section className='player-round most-likely-round'>
          <div className='round-card'>
            <p className='most-likely-line'>{mostLikely.labels[locale]}</p>
            <RoundClock clock={clock} view={view} />
          </div>
          <MostLikelyBallot
            key={round.id}
            onAnswer={answerWithRound}
            players={view.players}
            round={round}
            youId={view.youId}
          />
        </section>
      )
    }

    if (timelineContent(round) !== null) {
      return (
        <section className='player-round timeline-round'>
          <RoundClock clock={clock} view={view} />
          <TimelineAnswer
            closesInMs={closesInMs}
            key={round.id}
            onAnswer={answerWithRound}
            onLean={leanWithRound}
            round={round}
            youId={view.youId}
          />
        </section>
      )
    }

    const blackSquare = blackSquareContent(round)

    if (blackSquare !== null) {
      return (
        <section className='player-round black-square-round'>
          <BlackSquareThemeCard
            clock={clock}
            theme={blackSquare.theme}
            view={view}
          />
          {blackSquare.spoken === null ? (
            <BlackSquareAnswer
              closesInMs={closesInMs}
              key={round.id}
              onAnswer={answerWithRound}
              onLean={leanWithRound}
              round={round}
              verdict={view.yourVerdict}
            />
          ) : (
            <BlackSquareSpoken
              cellTiers={blackSquare.cellTiers}
              key={round.id}
              onTick={(cell, isTicked) =>
                onTick({ cell, isTicked, roundId: round.id })
              }
              players={view.players}
              seatId={view.youId}
              spoken={blackSquare.spoken}
              teams={view.teams}
            />
          )}
        </section>
      )
    }

    const matchsticks = matchsticksContent(round)

    if (matchsticks !== null && round.answerMode === 'move') {
      return (
        <section className='player-round matchsticks-round'>
          <MatchsticksMove
            card={(sticks) => (
              <div className='round-card'>
                <MatchsticksPrompt
                  answerMode={round.answerMode}
                  puzzle={matchsticks.puzzle}
                >
                  {sticks}
                </MatchsticksPrompt>
                <RoundClock clock={clock} view={view} />
              </div>
            )}
            closesInMs={closesInMs}
            key={round.id}
            onAnswer={answerWithRound}
            onLean={leanWithRound}
            round={round}
          />
        </section>
      )
    }

    if (fiveCluesContent(round) !== null && round.answerMode !== 'buzzer') {
      return (
        <FiveCluesSeat
          clock={clock}
          closesInMs={closesInMs}
          onAnswer={answerWithRound}
          onLean={leanWithRound}
          players={view.players}
          round={round}
          youId={view.youId}
        />
      )
    }

    if (round.answerMode === 'choice') {
      return (
        <ChoosingRound
          onAnswer={answerWithRound}
          round={round}
          youId={view.youId}
        />
      )
    }

    if (round.answerMode === 'staked') {
      return (
        <StakedRound
          closesInMs={closesInMs}
          key={round.id}
          onAnswer={answerWithRound}
          onLean={leanWithRound}
          onStake={(stake) => onStake(stake, round.id)}
          round={round}
          verdict={view.yourVerdict}
          youId={view.youId}
        />
      )
    }

    if (round.answerMode === 'typed') {
      return (
        <section className='player-round typed-round'>
          <div className='round-card'>
            <RoundQuestion round={round} />
            <RoundClock clock={clock} view={view} />
          </div>
          <TypedAnswer
            // The player is never sent the track, so the round says which
            // half it is asking for on its own.
            asksForAFilm={
              round.content.kind === 'blindtest' && round.content.asksForAFilm
            }
            closesInMs={closesInMs}
            key={round.id}
            onAnswer={answerWithRound}
            onLean={leanWithRound}
            round={round}
            verdict={view.yourVerdict}
          />
        </section>
      )
    }
  }

  // A player's screen between two rounds in a typed or choice game used to be
  // shown a dead buzzer, which is a promise the round will not keep.
  if (view.settings.mode.kind !== 'buzzer') {
    return (
      <section className='player-round notice'>
        <NoticeCard title={translate('buzz.blocked.round_not_running')} />
      </section>
    )
  }

  return <Buzzer clock={clock} onBuzz={onBuzz} view={view} />
}

/**
 * The round two other seats are duelling, as they are shown it and with
 * nothing on it to press: the question on its card, the four tiles printed,
 * the cards dealt face up. The server would refuse anything this seat sent.
 */
const WatchedDuel: React.FC<{
  clock: ClockEstimate | null
  round: RoundView
  view: PlayerRoomView
}> = ({ clock, round, view }) => {
  const translate = useTranslate()
  const atlas = atlasContent(round)
  const timeline = timelineContent(round)
  const blackSquare = blackSquareContent(round)

  if (scaleContent(round) !== null) {
    return (
      <ScaleTable
        players={view.players}
        round={round}
        roundClock={null}
        youId={view.youId}
      />
    )
  }

  if (pairsBrawlContent(round) !== null) {
    return (
      <PairsTable
        clock={clock}
        players={view.players}
        round={round}
        youId={view.youId}
      />
    )
  }

  if (puzzlesContent(round) !== null) {
    return (
      <PuzzlesTable
        players={view.players}
        round={round}
        roundClock={null}
        youId={view.youId}
      />
    )
  }

  if (rushContent(round) !== null) {
    return (
      <RushTable
        clock={clock}
        players={view.players}
        round={round}
        youId={view.youId}
      />
    )
  }

  if (lightsContent(round) !== null) {
    return (
      <LightsRace
        clock={clock}
        players={view.players}
        round={round}
        youId={view.youId}
      />
    )
  }

  // A staked duel prints the question alone: the room's screen holds no
  // candidate a duellist on cash could read.
  if (round.answerMode === 'choice' || round.answerMode === 'staked') {
    return <ChoosingRound onAnswer={null} round={round} youId={view.youId} />
  }

  if (blackSquare !== null) {
    return (
      <section className='player-round black-square-round'>
        <BlackSquareThemeCard
          clock={clock}
          theme={blackSquare.theme}
          view={view}
        />
      </section>
    )
  }

  if (timeline !== null) {
    return (
      <section className='player-round timeline-round'>
        <RoundClock clock={clock} view={view} />
        <TimelineStrip
          aria-label={translate('timeline.dealt')}
          events={timeline.events}
          layout='dealt'
        />
      </section>
    )
  }

  if (atlas?.target != null) {
    return (
      <section className='player-round map-round'>
        <div className='round-card'>
          <MapPrompt target={atlas.target} />
          <RoundClock clock={clock} view={view} />
        </div>
      </section>
    )
  }

  return (
    <section className='player-round typed-round'>
      <div className='round-card'>
        <RoundQuestion round={round} />
        <RoundClock clock={clock} view={view} />
      </div>
    </section>
  )
}

/** The theme on its paper card, the round's clock along the top. */
const BlackSquareThemeCard: React.FC<{
  clock: ClockEstimate | null
  theme: BlackSquareLabels
  view: PlayerRoomView
}> = ({ clock, theme, view }) => {
  const { locale } = useI18n()

  return (
    <div className='round-card'>
      <h2 className='black-square-theme'>{theme[locale]}</h2>
      <RoundClock clock={clock} view={view} />
    </div>
  )
}

/**
 * What the round did to this player — the moment, first in the round's block
 * and over the podium that holds the room's version of the same thing. It is
 * what the eye lands on first and the only number here somebody reads without
 * looking for it, so it stays the loudest thing on the screen. Where the game
 * stands is the standings' heading, never a line here: one block per scope.
 *
 * It renders whether or not they gained, because *nothing* is a result too —
 * a screen that only appears for the ones who scored leaves everybody else to
 * infer from an absence whether the round was even scored. The two halves are
 * sized against that: a gain is the loudest thing on the screen, a miss is a
 * quiet line, and the ink says which without a colour saying *wrong*.
 */
const YourRound: React.FC<{
  round: RoundView
  view: PlayerRoomView
}> = ({ round, view }) => {
  const translate = useTranslate()
  const award = round.awards.find((entry) => entry.playerId === view.youId)
  const isOnTrack = view.settings.board.kind === 'track'
  // On a track the round is the squares the pawn walked — the seat's own, or
  // its team's — and no point is printed: the room plays for one or the other.
  const pawn = (
    teamOfSeat({ playerId: view.youId, teams: view.teams }) ??
    view.players.find((player) => player.id === view.youId)
  )?.board
  const walked = pawn?.move ?? 0
  const { board } = view.settings
  // A pawn the finish stopped walked less than its answer earned, and _+1_
  // beside a perfect answer would read as a punishment — nor _+0_ for one
  // already home.
  const hasArrived = board.kind === 'track' && (pawn?.case ?? 0) >= board.length
  const points = award?.points ?? 0
  const speedBonus = isOnTrack ? 0 : (award?.speedBonus ?? 0)
  // An answer that counted walks nought at worst, and says so rather than
  // being told it missed.
  const hasGained = isOnTrack
    ? walked > 0 || (award !== undefined && answerPointsOf(award) > 0)
    : points > 0
  const payout = !hasGained
    ? '0'
    : hasArrived
      ? translate('board.finish')
      : isOnTrack
        ? translate('board.walked', { count: walked })
        : translate('round.scored', { points: shownPoints(points) })
  const roundPlacing = isOnTrack
    ? null
    : roundPlacingOf({
        awards: round.awards,
        playerId: view.youId
      })

  return (
    <div className={classNames('your-round', hasGained ? 'scored' : 'missed')}>
      <p className='payout' style={{ '--payout-length': payout.length }}>
        {isOnTrack && !hasGained ? (
          <Pawn
            seat={Math.max(
              0,
              view.players.findIndex((player) => player.id === view.youId)
            )}
          />
        ) : (
          payout
        )}
      </p>
      <div className='payout-words'>
        {isOnTrack && hasGained && !hasArrived && (
          <p className='walked-unit'>
            {translate('board.walkedUnit', { count: walked })}
          </p>
        )}
        {!hasGained && (
          <p className='you-missed'>{translate('round.missed')}</p>
        )}
        {roundPlacing !== null && (
          <p className='round-placing'>
            {translate('player.standing.ofRound', { rank: roundPlacing })}
          </p>
        )}
        {award?.isUnsent === true && (
          <p className='unsent'>{translate('round.unsent')}</p>
        )}
        {speedBonus > 0 && (
          <p className='speed-bonus'>
            {translate('round.speedBonus', { points: shownPoints(speedBonus) })}
          </p>
        )}
      </div>
    </div>
  )
}

/**
 * Who played each game best, every game of the evening one line under its
 * heading: the screen scrolls to it, after where this seat finished.
 */
const PerGame: React.FC<{
  bests: readonly GameBest[]
  players: readonly PublicPlayer[]
  youId: PlayerId | null
}> = ({ bests, players, youId }) => {
  const translate = useTranslate()
  const titleId = useId()

  if (bests.length === 0) {
    return null
  }

  return (
    <section aria-labelledby={titleId} className='per-game'>
      <SectionHeading id={titleId}>
        {translate('round.bestPerGame.title')}
      </SectionHeading>
      <PerGameList bests={bests} players={players} youId={youId} />
    </section>
  )
}

/**
 * Every seat the final board's steps do not stand, ranked from the fourth
 * place — every seat when nobody scored — under a heading that says where
 * this one finished. The page scrolls to it: no height decides what is shown.
 */
const FinalRows: React.FC<{
  titles: ReadonlyMap<PlayerId, readonly GameKind[]>
  view: PlayerRoomView
}> = ({ titles, view }) => {
  const translate = useTranslate()
  const titleId = useId()
  const standing = standingOf({ players: view.players, youId: view.youId })
  const { board } = view.settings
  const hasRows = buildScoreboard(view.players).some(
    (entry) => !standsOnPodium(entry)
  )

  if (!hasRows) {
    return null
  }

  return (
    <section aria-labelledby={titleId} className='final-rows'>
      <SectionHeading
        aside={
          standing === null
            ? null
            : translate('player.standing.overall', {
                count: standing.roomSize,
                rank: standing.rank
              })
        }
        id={titleId}
      >
        {translate('round.finalStandings')}
      </SectionHeading>
      <Scoreboard
        hasPawns
        isResult
        players={view.players}
        skipsPodium
        titles={titles}
        trackLength={board.kind === 'track' ? board.length : undefined}
        youId={view.youId}
      />
    </section>
  )
}

const Buzzer: React.FC<{
  clock: ClockEstimate | null
  onBuzz: (roundId: string) => boolean
  view: PlayerRoomView
}> = ({ clock, onBuzz, view }) => {
  const translate = useTranslate()
  const [hasFailed, setHasFailed] = useState(false)
  const [claimedRoundId, setClaimedRoundId] = useState<string | null>(null)

  const blocker = findBuzzBlocker(view)
  const roundId = view.round?.id ?? null

  // The round trip is 20–80 ms and a button that waits for the server to agree
  // feels broken, so the press is believed until the next snapshot either
  // confirms it or takes it back.
  const isClaimed = claimedRoundId === roundId && roundId !== null
  const buzz = view.round?.activeBuzz ?? null
  const isWon = buzz?.playerId === view.youId

  useBuzzOutcome(
    floorOutcome({ buzz, hasPressed: isClaimed, youId: view.youId })
  )

  const line = statusLine({ blocker, hasFailed, isWon, translate, view })

  // The floor is the room's and not the buzzing player's, so this is read off
  // the phase: every screen waits the same window out, the ones that never
  // entered the race included.
  const floorBuzz = view.phase === 'buzzed' ? buzz : null
  const shownFloor = useFloorStillLeaving(floorBuzz)
  const matchsticks = matchsticksContent(view.round)
  const fiveClues = fiveCluesContent(view.round)

  return (
    <section className='player-round buzzer-area'>
      <AskedQuestion prompt={quizContent(view.round)?.prompt ?? null} />
      {fiveClues !== null && (
        <FiveCluesSeatLadder
          clock={clock}
          content={fiveClues}
          players={view.players}
          youId={view.youId}
        />
      )}
      {matchsticks !== null && view.round !== null && (
        <MatchsticksPrompt
          answerMode={view.round.answerMode}
          puzzle={matchsticks.puzzle}
        />
      )}
      {/*
        The buzzer and the line that belongs to it, grouped so a screen lying
        down can set them beside the question card instead of under it.
      */}
      <div className='press'>
        {/*
            Two objects in one place and one shown at a time: while the race is
            open this is a button, and for the length of the floor it is the
            holder's pawn and the clock timing them. Both stay mounted so one
            fades into the other, and the one put away is inert, which takes
            `BUZZ` off a piece nobody can press and out of the tab order. It
            fades out as it stood rather than greying under the floor, and is
            live again from the first frame of its return: the race reopens
            with the floor, not with the fade.

            `onPressStart`, not `onPress`: a buzzer has to fire the instant the
            thumb lands, and waiting for the release costs tens of milliseconds
            in a race that is decided by exactly that. react-aria normalises it
            across touch, mouse and keyboard, so the keyboard player is not
            penalised.
          */}
        <div
          className='buzzer-slot'
          data-floor={floorBuzz === null ? undefined : ''}
        >
          <ReactAriaButton
            className={classNames('buzzer', (isClaimed || isWon) && 'claimed')}
            inert={floorBuzz !== null}
            isDisabled={
              floorBuzz === null && (blocker !== null || roundId === null)
            }
            onPressStart={() => {
              if (roundId === null) {
                return
              }

              setClaimedRoundId(roundId)
              buzzFeedback('press')
              setHasFailed(!onBuzz(roundId))
            }}
          >
            <span className='word'>{translate('buzz.action')}</span>
          </ReactAriaButton>
          {shownFloor !== null && (
            <TakenFloor
              buzz={shownFloor}
              clock={clock}
              isPutAway={floorBuzz === null}
              players={view.players}
            />
          )}
        </div>

        <p
          className={classNames('blocker', line.isFloor && 'floor')}
          data-shown={line.text === null ? undefined : true}
          role='status'
        >
          {line.text}
        </p>
      </div>
    </section>
  )
}

/**
 * What the round turned out to be, on the player's screen — and `null` for a
 * game whose question the room owns, because a charade has no answer to print.
 * What that game's reveal is instead lands under this: the scoreline, which is
 * what a reveal *is* where the room owns the question.
 *
 * The cover is the product's only real image and this is the one moment in the
 * loop when nobody is racing, so it goes where the eye lands first. It is drawn
 * only when there is one, where the room's screen keeps an empty block: that
 * panel is two columns and needs the column held, and this is a stack where a
 * reserved box for an image that will never arrive is a hole in the screen.
 */
const Revealed: React.FC<{
  round: RoundView
  view: PlayerRoomView
}> = ({ round, view }) => {
  const { locale, translate } = useI18n()
  const track = blindtestContent(round)?.revealedTrack ?? null
  const question = quizContent(round)?.revealedQuestion ?? null
  const asked = quizContent(round)?.prompt.prompt[locale] ?? null
  const flag = quizContent(round)?.prompt.flag ?? null
  const figure = quizContent(round)?.prompt.figure ?? null
  const silhouette = quizContent(round)?.prompt.silhouette ?? null
  const photo = quizContent(round)?.prompt.photo ?? null
  const rebus = quizContent(round)?.prompt.rebus ?? null
  // The times, which a player reads for the same reason the room does: this is
  // the one game whose reveal is not an answer, so the finishing order is what
  // there is to know — and everyone's own number is on it.
  if (reflexContent(round) !== null) {
    return <ReactionBoard players={view.players} round={round} />
  }

  if (innerclockContent(round) !== null) {
    return <CountedBoard players={view.players} round={round} />
  }

  // The race has no answer to print: every seat's count is what there is to
  // read, as the room's screen ranks it.
  if (lightsContent(round) !== null) {
    return (
      <LightsRanking players={view.players} round={round} youId={view.youId} />
    )
  }

  if (pairsBrawlContent(round) !== null) {
    return (
      <PairsReveal
        columns={4}
        players={view.players}
        round={round}
        youId={view.youId}
      />
    )
  }

  if (scaleContent(round)?.revealedRatio != null) {
    return (
      <ScaleOutcome players={view.players} round={round} youId={view.youId} />
    )
  }

  if (puzzlesContent(round) !== null) {
    return <PuzzlesOutcome round={round} youId={view.youId} />
  }

  if (rushContent(round) !== null) {
    return (
      <RushOutcome players={view.players} round={round} youId={view.youId} />
    )
  }

  if (atlasContent(round) !== null) {
    return <MapReveal players={view.players} round={round} />
  }

  const dated = timelineContent(round)?.revealedEvents ?? null

  if (dated !== null) {
    return <TimelineRevealed dated={dated} round={round} youId={view.youId} />
  }

  if (petitBacContent(round) !== null) {
    return <PetitBacReveal round={round} youId={view.youId} />
  }

  const grid = blackSquareContent(round)?.revealed ?? null

  if (grid !== null) {
    return (
      <BlackSquareReveal
        players={view.players}
        revealed={grid}
        youId={view.youId}
      />
    )
  }

  const tallied = mostLikelyContent(round)

  if (tallied?.tally != null) {
    return (
      <div className='answer-card most-likely-revealed' data-game='mostlikely'>
        <p className='most-likely-line'>{tallied.labels[locale]}</p>
        <MostLikelyTally
          isVoterNamed
          players={view.players}
          tally={tallied.tally}
          yourBallot={tallied.yourBallot}
        />
      </div>
    )
  }

  const estimate = estimateContent(round)

  if (estimate?.value != null && estimate.revealedGuesses !== null) {
    return (
      <EstimateRevealed
        guesses={estimate.revealedGuesses}
        players={view.players}
        round={round}
        value={estimate.value}
        youId={view.youId}
      />
    )
  }

  const higherLower = higherLowerContent(round)

  if (higherLower?.revealedPairs != null) {
    const rightPairs =
      view.youId === null ? null : rightPairsOf(round, view.youId)

    return (
      <div
        className='answer-card higher-lower-revealed'
        data-game='higherlower'
      >
        {rightPairs !== null && HIGHER_LOWER_PAIR_COUNT > 1 && (
          <p className='yours'>
            {translate('higherlower.reveal.score', {
              count: HIGHER_LOWER_PAIR_COUNT,
              right: rightPairs
            })}
          </p>
        )}
        <HigherLowerPairs
          pairs={higherLower.revealedPairs}
          players={view.players}
          sheets={[]}
          youId={view.youId}
          yourPicks={higherLower.yourPicks}
        />
      </div>
    )
  }

  if (mysteryWordContent(round)?.revealedWord != null) {
    return <MysteryWordRevealed round={round} youId={view.youId} />
  }

  if (longestWordContent(round)?.bestWords != null) {
    return <LongestWordRevealed round={round} youId={view.youId} />
  }

  if (makeNumberContent(round)?.solution != null) {
    return <MakeNumberRevealed round={round} youId={view.youId} />
  }

  if (fiveCluesContent(round)?.answer != null) {
    return (
      <FiveCluesReveal
        players={view.players}
        round={round}
        size='seat'
        youId={view.youId}
      />
    )
  }

  if (thinkAlikeContent(round)?.groups != null) {
    return (
      <ThinkAlikeRevealed
        players={view.players}
        round={round}
        youId={view.youId}
      />
    )
  }

  const shades = swatchContent(round)

  if (shades?.colour != null) {
    return (
      <SwatchRevealed
        isUnsent={round.awards.some(
          (award) => award.playerId === view.youId && award.isUnsent
        )}
        shown={shades.colour}
        yours={shades.yourColour}
      />
    )
  }

  const solved = matchsticksContent(round)

  if (solved !== null && solved.revealedSolution !== null) {
    const yours =
      solved.revealedMoves?.find((sent) => sent.playerId === view.youId) ?? null

    return (
      <div className='answer-card' data-game='matchsticks'>
        <MatchsticksPrompt
          puzzle={solved.puzzle}
          solution={solved.revealedSolution}
        />
        {yours !== null && <MatchsticksYours round={round} yours={yours} />}
      </div>
    )
  }

  // The card the round was played on, turned over: the answer printed on its
  // back, and a track's cover mounted on it beside the words.
  if (track !== null) {
    return (
      <div className='answer-card' data-game='blindtest'>
        {track.coverUrl !== null && (
          <img
            alt=''
            className='cover'
            height={250}
            src={coverSourceOf(track.coverUrl)}
            width={250}
          />
        )}
        <div className='identity'>
          <p
            className='revealed-title'
            style={answerFitting(whatTheRoomNames(track))}
          >
            <VisuallyHidden elementType='span'>
              {`${translate('blindtest.reveal.title')} `}
            </VisuallyHidden>
            {whatTheRoomNames(track)}
          </p>
          <p className='revealed-artist'>{track.artist}</p>
          {cueOf(track) !== null && <p className='note'>{cueOf(track)}</p>}
        </div>
      </div>
    )
  }

  if (question !== null) {
    return (
      <div className='answer-card' data-game='quiz'>
        {asked !== null && <p className='asked'>{asked}</p>}
        {flag !== null && <FlagPicture file={flag} isNamedBeside />}
        {figure !== null && <FigurePicture file={figure} isNamedBeside />}
        {silhouette !== null && (
          <CountrySilhouette file={silhouette} isNamedBeside />
        )}
        {photo !== null && <EstimatePhoto photo={photo} />}
        {rebus !== null && <RebusLine isNamedBeside rebus={rebus} />}
        <div className='identity'>
          <p
            className='revealed-title'
            style={answerFitting(question.answer[locale])}
          >
            <VisuallyHidden elementType='span'>
              {`${translate('quiz.reveal.title')} `}
            </VisuallyHidden>
            {question.answer[locale]}
          </p>
          {question.note !== null && (
            <p className='note'>{question.note[locale]}</p>
          )}
        </div>
      </div>
    )
  }

  return null
}

/**
 * The move this seat sent, drawn where it left the sticks, under the one the
 * room is shown and beside what it was worth.
 */
const MatchsticksYours: React.FC<{ round: RoundView; yours: SentMove }> = ({
  round,
  yours
}) => {
  const translate = useTranslate()
  const moveWords = useMoveWords()

  return (
    <div className='matchsticks-yours'>
      <p className='yours-title'>
        {translate('matchsticks.reveal.yours')}{' '}
        <span className='yours-words'>
          {moveWords(placesFromBestOf(round, yours.playerId))}
        </span>
      </p>
      <MatchstickRow
        glyphs={matchsticksContent(round)?.puzzle.glyphs ?? ''}
        isStill
        move={yours.move}
      />
    </div>
  )
}

/**
 * The true value printed on the card under its question, every seat's pin on
 * the line under it, and this seat's own guess said against it — how many
 * times off, which way — since the pin alone does not say by how much.
 */
const EstimateRevealed: React.FC<{
  guesses: readonly SentEstimate[]
  players: readonly PublicPlayer[]
  round: RoundView
  value: number
  youId: PlayerId | null
}> = ({ guesses, players, round, value, youId }) => {
  const translate = useTranslate()
  const quantityWords = useQuantityWords()
  const factorWords = useFactorWords()
  const content = estimateContent(round)
  const ratio = youId === null ? null : estimateRatioOf(round, youId)
  const yours = guesses.find((sent) => sent.playerId === youId) ?? null

  if (content === null) {
    return null
  }

  return (
    <div className='answer-card estimate-revealed' data-game='estimate'>
      <EstimateQuestion question={content.question} />
      <p className='truth'>{quantityWords(value, content.question)}</p>
      <EstimateLine
        guesses={guesses}
        players={players}
        value={value}
        youId={youId}
      />
      {yours !== null && ratio !== null && (
        <p className='yours'>
          <span>
            {translate('estimate.reveal.yours', {
              guess: quantityWords(yours.guess, content.question)
            })}
          </span>
          <span
            className='how-far'
            data-spot-on={isSpotOn({ ratio }) || undefined}
          >
            {isSpotOn({ ratio })
              ? translate('estimate.reveal.spotOn')
              : ratio > 1
                ? translate('estimate.reveal.over', {
                    factor: factorWords(ratio)
                  })
                : translate('estimate.reveal.under', {
                    factor: factorWords(1 / ratio)
                  })}
          </span>
        </p>
      )}
    </div>
  )
}

/**
 * The colour back up beside the one this seat rebuilt, the two chips the same
 * size so the gap between them is the whole story. A seat that sent nothing
 * reads the colour alone.
 */
const SwatchRevealed: React.FC<{
  /** The seat never sent, and was paid on where its picker stood. */
  isUnsent: boolean
  shown: ColourHex
  yours: ColourHex | null
}> = ({ isUnsent, shown, yours }) => {
  const translate = useTranslate()

  return (
    <div className='answer-card swatch-revealed' data-game='swatch'>
      <figure>
        <SwatchChip colour={shown} />
        <figcaption>{translate('swatch.reveal.title')}</figcaption>
      </figure>
      {yours !== null && (
        <figure>
          <SwatchChip colour={yours} />
          <figcaption>
            {translate(
              isUnsent ? 'swatch.reveal.yoursUnsent' : 'swatch.reveal.yours'
            )}
          </figcaption>
        </figure>
      )}
    </div>
  )
}

/**
 * The cards turned over: this seat's own order with every year now printed on
 * it, threaded to the true order so each pair it swapped is a crossing, and
 * how many said above. A seat that sent nothing reads the true order instead.
 */
const TimelineRevealed: React.FC<{
  dated: DatedTimelineEvent[]
  round: RoundView
  youId: PlayerRoomView['youId']
}> = ({ dated, round, youId }) => {
  const translate = useTranslate()
  const orderWords = useOrderWords()
  const sent = sentOrderOf(round, youId)
  const swappedPairs = youId === null ? null : swappedPairsOf(round, youId)
  const title = translate(
    sent === null ? 'timeline.reveal.unsent' : 'timeline.reveal.yours'
  )

  return (
    <div className='timeline-revealed'>
      <p className='order-title'>
        {title}
        {swappedPairs !== null && (
          <span className='order-words'>{orderWords(swappedPairs)}</span>
        )}
      </p>
      {sent === null ? (
        <TimelineStrip aria-label={title} events={dated} layout='ordered' />
      ) : (
        <TimelineThreads aria-label={title} dated={dated} sent={sent} />
      )}
    </div>
  )
}

/**
 * The floor, where the buzzer stood: the pawn of whoever holds it stood up
 * oversize, the way the console draws it, with the clock on a token beside it.
 * A buzzer whose seat has gone leaves no pawn to stand, and the token alone.
 */
/**
 * The floor on screen: the one held, or the last one while it fades out from
 * under the buzzer handed back. `null` until a floor has been taken.
 */
const useFloorStillLeaving = (
  floorBuzz: ActiveBuzz | null
): ActiveBuzz | null => {
  const [shown, setShown] = useState<ActiveBuzz | null>(floorBuzz)

  if (floorBuzz !== null && floorBuzz.atServerTime !== shown?.atServerTime) {
    setShown(floorBuzz)
  }

  return floorBuzz ?? shown
}

const TakenFloor: React.FC<{
  buzz: ActiveBuzz
  clock: ClockEstimate | null
  /** The floor was handed back, and this fades out under the buzzer. */
  isPutAway: boolean
  players: PlayerRoomView['players']
}> = ({ buzz, clock, isPutAway, players }) => {
  const seat = players.findIndex((player) => player.id === buzz.playerId)

  return (
    <div className='taken-floor' inert={isPutAway}>
      {seat !== -1 && <Pawn seat={seat} />}
      <FloorDial buzz={buzz} clock={clock} />
    </div>
  )
}

/**
 * The token for the length of the floor, when the buzzer has stopped being one:
 * the ring it already had becomes the window, and the number the whole room is
 * waiting on goes inside it. Three objects were stacked here — a dead button, a
 * name and a number — and only two of them were the phase.
 *
 * **The ring drains where there is a window and stands still where there is
 * not**, which is the duality `FloorClock` already reads from either end: a
 * host judging by hand has set no deadline, so there is no fraction to draw
 * and the number counts up inside a ring that is only the object's own edge.
 *
 * Drained by a CSS animation off the server's deadline and re-keyed on each
 * snapshot, because the round's bar settled all of that already — see
 * `RoundProgress`. `nowMs()` in the render body is the bargain `RevealHold`
 * makes for the same reason: the reading is taken once per snapshot and the
 * animation carries it in between.
 */
const FloorDial: React.FC<{
  buzz: ActiveBuzz
  clock: ClockEstimate | null
}> = ({ buzz, clock }) => {
  const windowMs =
    buzz.expiresAt === null ? null : buzz.expiresAt - buzz.atServerTime
  const remainingMs =
    buzz.expiresAt === null
      ? null
      : millisecondsUntil(clock, buzz.expiresAt, nowMs())

  return (
    <div className='floor-dial'>
      {/*
        Both arcs are one circle's geometry rather than a border and an overlay
        that would have to be kept concentric at every diameter — and the
        stroke is in the viewBox's own units, which makes it a constant share
        of the dial the way a row is a multiple of its own type.
      */}
      <svg aria-hidden='true' className='ring' viewBox='0 0 100 100'>
        <circle className='track' cx='50' cy='50' r='47' />
        {remainingMs !== null && windowMs !== null && windowMs > 0 && (
          <circle
            className='left'
            cx='50'
            cy='50'
            key={remainingMs}
            pathLength='1'
            r='47'
            style={{
              '--drain-duration': `${remainingMs}ms`,
              '--drained': (1 - Math.min(1, remainingMs / windowMs)).toFixed(3)
            }}
          />
        )}
      </svg>
      <FloorClock buzz={buzz} clock={clock} />
    </div>
  )
}

/**
 * The one line under the buzzer, and which of two things it is. Most of what it
 * says is a *reason the control is dead* — that is what `--ink-muted` at
 * `caption` is for, and three of these are exactly that. The floor's own line
 * is not: *it is yours* and *who took it* are what the phase **is**, on the
 * screen the player is sure to have and the one they must act on now. The
 * console bills the same fact as an `h2` in `billboard` and says why — the size
 * a host reads while looking up at the room; this screen drew it at 16px in the
 * ink reserved for what you cannot do.
 *
 * Folding the name into this slot is also what stops the room being told twice:
 * `buzz.blocked.someone_else_buzzed` and `buzz.theyBuzzed` are one fact twenty
 * pixels apart at one size, and the named one is strictly the better of them.
 * The anonymous one survives where it is not a duplicate — a buzzer whose seat
 * has gone leaves no nickname to name.
 */
const statusLine = ({
  blocker,
  hasFailed,
  isWon,
  translate,
  view
}: {
  blocker: BuzzBlocker | null
  hasFailed: boolean
  isWon: boolean
  translate: Translate
  view: PlayerRoomView
}): { isFloor: boolean; text: React.ReactNode } => {
  if (hasFailed) {
    return { isFloor: false, text: translate('buzz.sendFailed') }
  }

  if (isWon) {
    return { isFloor: true, text: translate('buzz.won') }
  }

  const nickname = view.players.find(
    (player) => player.id === view.round?.activeBuzz?.playerId
  )?.nickname

  if (view.phase === 'buzzed' && nickname !== undefined) {
    return {
      isFloor: true,
      text: (
        <RichText
          parts={translate.rich('buzz.theyBuzzed', {
            name: typedName,
            nickname
          })}
        />
      )
    }
  }

  const fiveClues = fiveCluesContent(view.round)

  if (blocker === 'you_already_missed' && fiveClues !== null) {
    return {
      isFloor: false,
      text:
        fiveClues.openClueIndex === FIVE_CLUES_CLUE_COUNT - 1
          ? translate('fiveclues.you.lockedLast')
          : translate('fiveclues.you.lockedUntil', {
              index: fiveClues.openClueIndex + 2
            })
    }
  }

  return {
    isFloor: false,
    text: blocker === null ? null : translate(buzzBlockerKey(blocker))
  }
}
