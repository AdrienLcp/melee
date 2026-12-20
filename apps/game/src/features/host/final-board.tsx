import type React from 'react'
import { useState } from 'react'

import type { BoardSettings } from '@melee/protocol/board'
import type { GameKind } from '@melee/protocol/game'
import type { PlayerId } from '@melee/protocol/identifiers'
import type { PlayedGame } from '@melee/protocol/played-game'
import type { PublicPlayer } from '@melee/protocol/room'
import type { Team } from '@melee/protocol/team'

import { gameTitlesOf } from '@melee/core/scoring/best-per-game'
import {
  buildScoreboard,
  standsOnPodium,
  winnersOf
} from '@melee/core/scoring/scoreboard'
import {
  isEveryTeamItsOwnSeat,
  teamWinnersOf
} from '@melee/core/team/team-board'

import { shownPoints } from '@/helpers/shown-points'
import {
  drawnTitlesOf,
  ROW_SHOWN_TITLES
} from '@/presentation/components/game-titles'
import { GamesLegend } from '@/presentation/components/games-legend'
import { Pawn } from '@/presentation/components/pawn'
import { Podium } from '@/presentation/components/podium'
import { SeatPodium } from '@/presentation/components/seat-podium'
import { VisuallyHidden } from '@/presentation/components/visually-hidden'
import { useTranslate } from '@/presentation/i18n/i18n-provider'
import { useTeamName } from '@/presentation/i18n/use-team-name'

import { ScoreTrack } from './score-track'
import { Standings, standingsRowsOf } from './standings'

import './final-board.sass'

type FinalBoardProps = {
  /**
   * The track, when the game was raced on one: it decides the winner and the
   * order, and the case is the only figure printed.
   */
  board: BoardSettings
  /**
   * The console's own column already ranks every seat beside the stage, so
   * the board keeps its podium and titles alone. Never set on a team evening,
   * whose teams that column does not rank.
   */
  isRankedBeside?: boolean
  /** Each game the evening played and what every seat earned on it. */
  playedGames: readonly PlayedGame[]
  players: readonly PublicPlayer[]
  /** When the room plays in teams, the game ends on a team rather than a seat. */
  teams: readonly Team[]
  /** The seat this console took; `null` on the wall and on an unseated console. */
  youId: PlayerId | null
}

/**
 * A game ends on a podium, not on a table: the best three seats, each pawn
 * standing on a card that carries its rank, name and score, the games it
 * played best named under it, and every other seat ranked under them for
 * each player to find themselves. A team evening ends on its winning team's
 * card instead, the best three seats under it.
 *
 * A seat whose titles outgrow its card keeps their marks alone, and so does a
 * row of the standings: the names of those marks, and only those, are read
 * once at the board's foot. Nothing here is pressed — the wall shows it too.
 * A console laid out beside a wall ranks every seat in its own column, so a
 * seat-by-seat board there stands the podium alone.
 *
 * Ties are named rather than broken: competition ranking already shares first
 * place, and inventing a winner out of alphabetical order would be a lie the
 * room can check.
 */
export const FinalBoard: React.FC<FinalBoardProps> = ({
  board,
  isRankedBeside = false,
  playedGames,
  players,
  teams,
  youId
}) => {
  const translate = useTranslate()
  const teamName = useTeamName()
  const [unnamedOnPodium, setUnnamedOnPodium] = useState<ReadonlySet<GameKind>>(
    new Set()
  )
  const { bests, titles } = gameTitlesOf({
    games: playedGames,
    seatIds: players.map((player) => player.id)
  })
  const scoreOf = ({
    case: onCase,
    score
  }: {
    case: number | null
    score: number
  }): string =>
    board.kind === 'track' && onCase !== null
      ? translate('board.at', { case: onCase })
      : translate('player.score', { points: shownPoints(score) })
  const winners =
    teams.length > 0
      ? teamWinnersOf(teams).map((team) => ({
          id: team.id,
          isYou: team.seatIds.some((seatId) => seatId === youId),
          name: teamName(team),
          pawn: <Pawn colour={team.colour} />,
          rank: 1,
          score: scoreOf({ case: team.board?.case ?? null, score: team.score }),
          titles: []
        }))
      : winnersOf(players).map((winner) => ({
          id: winner.id,
          isYou: winner.id === youId,
          name: winner.nickname,
          pawn: <Pawn seat={players.indexOf(winner)} />,
          rank: 1,
          score: scoreOf({
            case: winner.board?.case ?? null,
            score: winner.score
          }),
          titles: titles.get(winner.id) ?? []
        }))
  const named = winners.map((winner) => winner.name).join(' · ')
  // A seat-by-seat evening on points stands its best three on the podium and
  // ranks the rest under them; a track keeps its pawns on the track.
  const isSeatPodium = teams.length === 0 && board.kind === 'points'
  const scoreboard = buildScoreboard(players)
  // On a track the winners' card stands first place, so the race lists the
  // rest rather than saying the winner twice.
  const isSeatTrack = teams.length === 0 && board.kind === 'track'
  const podiumSeats = isSeatPodium
    ? scoreboard.filter(standsOnPodium).length
    : isSeatTrack
      ? winners.length
      : 0
  const unnamedKinds = new Set([
    ...unnamedOnPodium,
    ...(isSeatPodium && !isRankedBeside
      ? scoreboard
          .filter((entry) => !standsOnPodium(entry))
          .flatMap(({ player }) =>
            drawnTitlesOf({
              kinds: titles.get(player.id) ?? [],
              shown: ROW_SHOWN_TITLES
            })
          )
      : [])
  ])

  return (
    <section
      className='final-board'
      style={{
        '--standings-rows': Math.max(
          1,
          standingsRowsOf({ board, players, teams }) - podiumSeats
        )
      }}
    >
      <div className='podium'>
        {winners.length === 0 ? (
          <h1 className='nobody'>{translate('host.final.nobody')}</h1>
        ) : (
          <>
            <VisuallyHidden elementType='h1'>{named}</VisuallyHidden>
            {isSeatPodium ? (
              <SeatPodium
                isWinners
                onUnnamedChange={setUnnamedOnPodium}
                players={players}
                titles={titles}
                youId={youId}
              />
            ) : (
              <Podium
                entries={winners}
                onUnnamedChange={setUnnamedOnPodium}
                titles='named'
              />
            )}
          </>
        )}
      </div>

      {/* The seats' podium is their points; on a track only the pawns count. */}
      {board.kind === 'points' &&
        teams.length > 0 &&
        !isEveryTeamItsOwnSeat({ players, teams }) && (
          <SeatPodium
            onUnnamedChange={setUnnamedOnPodium}
            players={players}
            titles={titles}
            youId={youId}
          />
        )}
      <GamesLegend
        kinds={bests
          .map((best) => best.kind)
          .filter((kind) => unnamedKinds.has(kind))}
      />
      {!isRankedBeside && players.length > podiumSeats && (
        <Standings
          board={board}
          isFinal
          players={players}
          skipsPodium={isSeatPodium || isSeatTrack}
          teams={teams}
          titles={titles}
          youId={youId}
        />
      )}
      {!isRankedBeside && (
        <ScoreTrack
          players={players}
          teams={teams}
          trackLength={board.kind === 'track' ? board.length : undefined}
          youId={youId}
        />
      )}
    </section>
  )
}
