import type React from 'react'

import type { BoardSettings } from '@melee/protocol/board'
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

import { answerFitting } from '@/helpers/answer-fitting'
import { shownPoints } from '@/helpers/shown-points'
import { GamesLegend } from '@/presentation/components/games-legend'
import { Pawn } from '@/presentation/components/pawn'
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
  /** Each game the evening played and what every seat earned on it. */
  playedGames: readonly PlayedGame[]
  players: readonly PublicPlayer[]
  /** When the room plays in teams, the game ends on a team rather than a seat. */
  teams: readonly Team[]
  /** The seat this console took; `null` on the wall and on an unseated console. */
  youId: PlayerId | null
}

/**
 * A game ends on a podium, not on a table: the best three seats on their
 * steps, each seat carrying the marks of the games it played best, and every other seat
 * ranked under them for each player to find themselves. A team evening ends
 * on its winning team's name instead, the best three seats under it.
 *
 * Ties are named rather than broken: competition ranking already shares first
 * place, and inventing a winner out of alphabetical order would be a lie the
 * room can check.
 */
export const FinalBoard: React.FC<FinalBoardProps> = ({
  board,
  playedGames,
  players,
  teams,
  youId
}) => {
  const translate = useTranslate()
  const teamName = useTeamName()
  const { bests, titles } = gameTitlesOf({
    games: playedGames,
    seatIds: players.map((player) => player.id)
  })
  const winners =
    teams.length > 0
      ? teamWinnersOf(teams).map((team) => ({
          case: team.board?.case ?? null,
          id: team.id,
          name: teamName(team),
          pawn: <Pawn colour={team.colour} key={team.id} />,
          score: team.score
        }))
      : winnersOf(players).map((winner) => ({
          case: winner.board?.case ?? null,
          id: winner.id,
          name: winner.nickname,
          pawn: <Pawn key={winner.id} seat={players.indexOf(winner)} />,
          score: winner.score
        }))
  const topScore = winners[0]?.score ?? 0
  const topCase = board.kind === 'track' ? (winners[0]?.case ?? null) : null
  const named = winners.map((winner) => winner.name).join(' · ')
  // A seat-by-seat evening on points stands its best three on the steps and
  // ranks the rest under them; a track keeps its pawns on the track.
  const isSeatPodium = teams.length === 0 && board.kind === 'points'
  const podiumSeats = isSeatPodium
    ? buildScoreboard(players).filter(standsOnPodium).length
    : 0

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
      <div className='podium' style={{ '--winner-count': winners.length }}>
        {winners.length === 0 ? (
          <h1 className='nobody'>{translate('host.final.nobody')}</h1>
        ) : isSeatPodium ? (
          <>
            <VisuallyHidden elementType='h1'>{named}</VisuallyHidden>
            <SeatPodium
              isWinners
              players={players}
              titles={titles}
              youId={youId}
            />
          </>
        ) : (
          <>
            <div className='pawns'>{winners.map((winner) => winner.pawn)}</div>
            <h1 className='winners' style={answerFitting(named)}>
              {named}
            </h1>
            <p className='with'>
              {topCase === null
                ? translate(
                    winners.length > 1
                      ? 'host.final.tied'
                      : teams.length > 0
                        ? 'team.final.wins'
                        : 'host.final.wins',
                    { points: shownPoints(topScore) }
                  )
                : translate(
                    winners.length > 1
                      ? 'host.final.tiedOnCase'
                      : teams.length > 0
                        ? 'team.final.winsOnCase'
                        : 'host.final.winsOnCase',
                    { case: topCase }
                  )}
            </p>
          </>
        )}
      </div>

      {/* The seats' podium is their points; on a track only the pawns count. */}
      {board.kind === 'points' &&
        teams.length > 0 &&
        !isEveryTeamItsOwnSeat({ players, teams }) && (
          <SeatPodium players={players} titles={titles} youId={youId} />
        )}
      <GamesLegend kinds={bests.map((best) => best.kind)} />
      {players.length > podiumSeats && (
        <Standings
          board={board}
          isFinal
          players={players}
          skipsPodium={isSeatPodium}
          teams={teams}
          titles={titles}
          youId={youId}
        />
      )}
      <ScoreTrack
        players={players}
        teams={teams}
        trackLength={board.kind === 'track' ? board.length : undefined}
        youId={youId}
      />
    </section>
  )
}
