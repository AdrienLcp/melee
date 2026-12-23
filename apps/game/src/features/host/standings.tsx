import type React from 'react'
import { useId } from 'react'

import type { BoardSettings } from '@melee/protocol/board'
import type { GameKind } from '@melee/protocol/game'
import type { PlayerId } from '@melee/protocol/identifiers'
import type { PublicPlayer } from '@melee/protocol/room'
import type { Team, TeamId } from '@melee/protocol/team'

import { trackPawnsOf } from '@melee/core/board/track-pawns'
import { isEveryTeamItsOwnSeat } from '@melee/core/team/team-board'

import { Scoreboard } from '@/presentation/components/scoreboard'
import { SectionHeading } from '@/presentation/components/section-heading'
import { TeamMove } from '@/presentation/components/team-move'
import { TeamRoster } from '@/presentation/components/team-roster'
import { glidesWhenRecentred } from '@/presentation/components/use-rows-travel'
import { useTranslate } from '@/presentation/i18n/i18n-provider'
import { useTeamName } from '@/presentation/i18n/use-team-name'

import { TrackPodium } from './track-podium'

type StandingsProps = {
  /**
   * The track the teams walk, read under each team's head. Omitted or off, the
   * trays carry their score alone.
   */
  board?: BoardSettings
  /** Heads the board as the game's result rather than the game so far: the final board. */
  isFinal?: boolean
  /** Ranks the seats in ruled rows on a track too, beside a round that leaves no room for a podium. */
  isRuled?: boolean
  /** Checks each seat back at the table, between two rounds of a line-up. */
  marksReady?: boolean
  /** Walks a team's pawn a case either way; absent on a screen that moves nothing. */
  onAdjust?: (team: Team, cases: 1 | -1) => void
  players: readonly PublicPlayer[]
  /** The order before the round moved it, which the rows and trays travel from. */
  rankedBefore?: StandingBefore | null
  /**
   * Leaves the seats the final board stands on its own cards out of the rows:
   * its podium's three places, on points or on a track.
   */
  skipsPodium?: boolean
  /** Ranked in the seats' place when the room plays in teams, the seats under them. */
  teams: readonly Team[]
  /** The games each seat played best, at the end of its row: the final board of an evening of several. */
  titles?: ReadonlyMap<PlayerId, readonly GameKind[]>
  /** The seated host's own row, highlighted; `null` on a screen nobody sits at. */
  youId: PlayerId | null
}

/** The seats' and the teams' order, each by id, as the board last ranked them. */
export type StandingBefore = {
  /** Each seat's board figure, so its total counts up from it rather than swapping. */
  scores: ReadonlyMap<PlayerId, number>
  seats: readonly PlayerId[]
  teams: readonly TeamId[]
}

/**
 * How many rows the standings take, which the boxed layouts divide their height
 * by: a team is its name and a row of its seats, so a room in teams is two rows
 * a team rather than one a seat — three where the board reads its pawn's case,
 * and one fewer where each team is a seat of its own and draws no seats.
 */
export const standingsRowsOf = ({
  board,
  players,
  teams
}: Pick<StandingsProps, 'board' | 'players' | 'teams'>): number => {
  if (teams.length === 0) {
    return players.length
  }

  const seatRows = isEveryTeamItsOwnSeat({ players, teams }) ? 0 : 1

  return teams.length * (1 + seatRows + (board?.kind === 'track' ? 1 : 0))
}

/**
 * The game so far, beside the round that just moved it: a board under its
 * ruled heading, whose pawns are the ones standing on the track around it.
 * No row carries what the round paid — that is the round's podium.
 */
export const Standings: React.FC<StandingsProps> = ({
  board,
  isFinal = false,
  isRuled = false,
  marksReady,
  onAdjust,
  players,
  rankedBefore,
  skipsPodium,
  teams,
  titles,
  youId
}) => {
  const translate = useTranslate()
  const titleId = useId()
  const title = translate(
    isFinal ? 'round.finalStandings' : 'round.overallStandings'
  )
  const teamName = useTeamName()
  // The final board's rest are ruled rows under its podium, as on points.
  const seatPawns =
    teams.length === 0 && board?.kind === 'track' && !isFinal && !isRuled
      ? trackPawnsOf({ players, teams })
      : []

  return (
    // Keyed by what the room plays for: a board laid or taken up mid-game
    // swaps the list for the podium, and the block comes up anew rather than
    // cut from one to the other.
    <section
      aria-labelledby={titleId}
      className='standings'
      key={board?.kind ?? 'points'}
      ref={glidesWhenRecentred}
    >
      <SectionHeading id={titleId}>{title}</SectionHeading>
      {teams.length > 0 ? (
        <TeamRoster
          isRanked
          label={title}
          marksReady={marksReady}
          players={players}
          rankedBefore={rankedBefore?.teams}
          teamDetail={
            board?.kind === 'track'
              ? (team) => (
                  <TeamMove
                    length={board.length}
                    name={teamName(team)}
                    onAdjust={
                      onAdjust === undefined
                        ? undefined
                        : (cases) => {
                            onAdjust(team, cases)
                          }
                    }
                    position={team.board}
                  />
                )
              : undefined
          }
          teams={teams}
          youId={youId}
        />
      ) : board?.kind === 'track' && seatPawns.length > 0 ? (
        <TrackPodium
          length={board.length}
          marksReady={marksReady}
          pawns={seatPawns}
          youId={youId}
        />
      ) : (
        <Scoreboard
          hasPawns
          marksReady={marksReady}
          players={players}
          rankedBefore={rankedBefore?.seats}
          scoredBefore={rankedBefore?.scores}
          skipsPodium={skipsPodium}
          titles={titles}
          trackLength={board?.kind === 'track' ? board.length : undefined}
          youId={youId}
        />
      )}
    </section>
  )
}
