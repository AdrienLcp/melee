import type React from 'react'
import { useRef } from 'react'

import type { PlayerId, RoomCode } from '@melee/protocol/identifiers'
import type { HostRoomView, RoomSettings } from '@melee/protocol/room'
import { MIN_TEAMS } from '@melee/protocol/team'

import { TEAM_PAWN_HEAD } from '@melee/core/board/pawn-piece'
import { readyMadeOfSettings } from '@melee/core/room/ready-made-line-ups'
import { isShelvedGame } from '@melee/core/room/shelved-game'
import { MIN_SEATS_FOR_TEAMS, teamCountOf } from '@melee/core/team/team-count'
import type { ClockEstimate } from '@melee/core/time/clock-sync'

import { Button } from '@/presentation/components/button'
import {
  EmptySockets,
  PAWNS_IN_THE_BOX
} from '@/presentation/components/empty-sockets'
import { PawnPiecePress } from '@/presentation/components/pawn-piece-press'
import { RoomInvitation } from '@/presentation/components/room-invitation'
import { Scoreboard } from '@/presentation/components/scoreboard'
import { ScoringRule } from '@/presentation/components/scoring-rule'
import { TeamRoster } from '@/presentation/components/team-roster'
import { useTranslate } from '@/presentation/i18n/i18n-provider'
import { useEntryName } from '@/presentation/i18n/line-up-entry-names'
import { partieNameOf } from '@/presentation/i18n/partie-name'
import {
  gameDescriptionKey,
  type Translate
} from '@/presentation/i18n/translation'
import { useTeamName } from '@/presentation/i18n/use-team-name'

import { BoardPreview } from './board-preview'
import { MoveSeat } from './move-seat'
import { RenameTeam } from './rename-team'
import type { StageControls } from './room-stage'
import { SlatePreparation } from './slate-preparation'
import { TableStartHold } from './table-start-hold'
import { TeamCountField } from './team-count-field'
import { mostTeamsOffered } from './teams-setup'
import { useCrossFadeOnReshape } from './use-cross-fade-on-reshape'
import { useTeamCountFollowingHeadcount, useTeamDeal } from './use-team-deal'

/** As many pawns as a box holds: the roster shows an empty socket for each one still in it. */
type LobbyStageProps = {
  /** This device's estimate of the server clock; `null` before the first pong. */
  clock: ClockEstimate | null
  /** `null` on the wall, which shows who has arrived and what they will play. */
  controls: StageControls | null
  /** As on `RoomStage`: a preview beside the whole track would show the board twice. */
  isBoardAround: boolean
  roomCode: RoomCode
  view: HostRoomView
  /** The seat this console took; `null` on the wall and on an unseated console. */
  youId: PlayerId | null
}

/**
 * The room's front door, on the screen everyone is looking at: the code to read
 * aloud, the QR to scan, who has arrived so far — and what they are about to
 * play, which is the one decision the room is waiting on.
 *
 * The two columns are two audiences. The invitation is what the room is
 * reading; the roster is the host's own — and on the wall, with the game's
 * name and pitch above it, the room's too. The console chooses the game in its
 * panel, beside the stage rather than on it.
 */
export const LobbyStage: React.FC<LobbyStageProps> = ({
  clock,
  controls,
  isBoardAround,
  roomCode,
  view,
  youId
}) => {
  const translate = useTranslate()
  const playsAloud = view.settings.teams.kind === 'aloud'
  useTeamCountFollowingHeadcount({ controls, view })
  const entryName = useEntryName(view.settings)
  const isRosterBeside = controls?.isRosterBeside === true
  const partie = partieHeadingOf({ settings: view.settings, translate })
  const gameChoice = useRef<HTMLElement>(null)

  // The wall's lines are replaced whole as the table changes its mind — one
  // game for another, or for an evening of several: what stood there fades
  // off over what arrives rather than being cut.
  useCrossFadeOnReshape({
    box: gameChoice,
    shape:
      partie === null
        ? `${view.settings.game?.kind} ${entryName}`
        : `${partie.name} ${partie.caption}`
  })

  return (
    <div className='stage lobby' data-aloud={playsAloud || undefined}>
      {/* Nobody joins a table answering aloud, so there is nothing to scan. */}
      {!playsAloud && !isRosterBeside && (
        <RoomInvitation isUnattended={controls === null} roomCode={roomCode} />
      )}

      <div className='host-side'>
        {controls === null && (
          <section className='game-choice' ref={gameChoice}>
            {partie === null ? (
              <>
                {entryName !== null && (
                  <h2 className='game-name'>{entryName}</h2>
                )}
                <GamePitch view={view} />
              </>
            ) : (
              <>
                <h2 className='game-name'>{partie.name}</h2>
                <p className='pitch'>{partie.caption}</p>
              </>
            )}
          </section>
        )}

        <TableStartHold clock={clock} view={view} />

        {controls !== null && view.settings.game?.kind === 'slate' && (
          <SlatePreparation
            game={view.settings.game}
            isLive={controls.isLive}
            onChange={controls.onSettingsChange}
            onPrepareKey={controls.onRememberSlateKey}
            preparedKeys={controls.preparedSlateKeys}
            settings={view.settings}
          />
        )}

        <BoardPreview isBoardAround={isBoardAround} view={view} />

        <section
          className='roster'
          style={{
            '--seats': Math.max(view.players.length, PAWNS_IN_THE_BOX)
          }}
        >
          {playsAloud ? (
            <h2>{translate('team.title')}</h2>
          ) : isRosterBeside ? null : (
            <h2 key={view.players.length}>
              {translate('host.players.count', {
                count: view.players.length
              })}
            </h2>
          )}
          {playsAloud ? (
            <LobbyTeams controls={controls} view={view} youId={youId} />
          ) : view.teams.length > 0 ? (
            view.players.length > 0 && (
              <LobbyTeams controls={controls} view={view} youId={youId} />
            )
          ) : isRosterBeside ? null : (
            <Scoreboard
              hasPawns
              isRoster
              marksReady
              players={view.players}
              youId={youId}
            />
          )}
          {view.teams.length === 0 && !isRosterBeside && (
            <EmptySockets seated={view.players.length} />
          )}
        </section>
      </div>
    </div>
  )
}

/**
 * The roster dealt into its teams. The console deals them — the draw is a
 * shuffle on this screen, checked by the server — names them and moves a seat
 * between them; the wall shows the same trays and touches nothing.
 *
 * The count is set here, beside the draw; `useTeamCountFollowingHeadcount`
 * keeps it in step with the room.
 */
const LobbyTeams: React.FC<{
  controls: StageControls | null
  view: HostRoomView
  youId: PlayerId | null
}> = ({ controls, view, youId }) => {
  const translate = useTranslate()
  const teamName = useTeamName()
  const teams = view.settings.teams
  const { deal, hasDealt, isDrawn, isShortOfPlayers, shortfall } = useTeamDeal({
    send: controls?.send ?? null,
    view
  })
  const mostTeams = mostTeamsOffered({
    seatCount: view.players.length,
    teams
  })

  return (
    <>
      {controls !== null && teams.kind !== 'off' && mostTeams >= MIN_TEAMS && (
        <div className='team-deal'>
          <TeamCountField
            isDisabled={!controls.isLive}
            mostTeams={mostTeams}
            onChange={(count) => {
              controls.onSettingsChange({
                ...view.settings,
                teams: { ...teams, count }
              })
            }}
            teams={teams}
          />
          {isDrawn && (
            <Button
              className='draw-teams'
              isDisabled={!controls.isLive || isShortOfPlayers}
              onPress={deal}
              variant={hasDealt ? 'outlined' : 'filled'}
            >
              {translate(hasDealt ? 'team.redraw' : 'team.draw')}
            </Button>
          )}
        </div>
      )}
      {controls !== null && shortfall !== null && (
        <p className='draw-needs'>
          {shortfall === 'teams'
            ? translate('team.needsSeats', { count: MIN_SEATS_FOR_TEAMS })
            : translate('team.drawNeeds', { count: teamCountOf(teams) })}
        </p>
      )}
      <TeamRoster
        label={translate('team.title')}
        marksReady
        players={view.players}
        seatAction={
          controls === null
            ? undefined
            : (player) => (
                <MoveSeat
                  onMove={(teamId) => {
                    controls.send({
                      playerId: player.id,
                      teamId,
                      type: 'host.moveSeat'
                    })
                  }}
                  player={player}
                  teams={view.teams}
                />
              )
        }
        teamAction={
          controls === null
            ? undefined
            : (team) => (
                <>
                  <PawnPiecePress
                    aria-label={translate('team.recolour.action', {
                      team: teamName(team)
                    })}
                    holders={view.teams
                      .filter((other) => other.id !== team.id)
                      .map((other) => ({
                        name: other.name,
                        piece: { colour: other.colour, head: TEAM_PAWN_HEAD }
                      }))}
                    label={translate('team.recolour.label')}
                    onRecolour={({ colour }) => {
                      controls.send({
                        colour,
                        teamId: team.id,
                        type: 'host.recolourTeam'
                      })
                    }}
                    pawnOf='team'
                    piece={{ colour: team.colour, head: TEAM_PAWN_HEAD }}
                  />
                  <RenameTeam
                    onRename={(name) => {
                      controls.send({
                        name,
                        teamId: team.id,
                        type: 'host.renameTeam'
                      })
                    }}
                    team={team}
                  />
                </>
              )
        }
        teams={view.teams}
        unassignedLabel={translate(
          isDrawn ? 'team.unassigned.drawn' : 'team.unassigned.chosen'
        )}
        youId={youId}
      />
    </>
  )
}

/**
 * On the wall, what a line-up of several games is called and the line under
 * it: the name its host kept it under, else the ready-made partie the room
 * still plays, read off its settings as the console does, with its caption,
 * else a plain custom one. A name without a caption of its own says the
 * line-up's length. `null` for a table of one game, and never the first game,
 * which the countdown names as the round opens.
 */
const partieHeadingOf = ({
  settings,
  translate
}: {
  settings: RoomSettings
  translate: Translate
}): { caption: string; name: string } | null => {
  const name = partieNameOf({ settings, translate })

  if (name === null) {
    return null
  }

  const readyMade =
    settings.lineUpName === null ? readyMadeOfSettings(settings) : null

  return {
    caption:
      readyMade !== null
        ? translate(`readyMade.lineUps.${readyMade}.caption`)
        : settings.roundCount === null
          ? translate('host.saved.endless')
          : translate('readyMade.rounds', { count: settings.roundCount }),
    name
  }
}

/**
 * On the wall, what the chosen game is and what a round of it pays: the pitch
 * a game's own front door shows. The console prints the scoring sentence
 * alone, on its games tab above the planned game, while one game is planned.
 *
 * The pitch alone was half of it. Every player in the room is told what the
 * round pays — `UpNext` prints it while the table fills up — and the screen
 * whose job is to explain the game out loud owes the same sentence, under the
 * promise it is the terms of.
 */
const GamePitch: React.FC<{ view: HostRoomView }> = ({ view }) => {
  const translate = useTranslate()
  const game = view.settings.game

  if (game === null || !isShelvedGame(game.kind)) {
    return <p className='prompt'>{translate('player.choosingGame')}</p>
  }

  return (
    <>
      <p className='pitch'>{translate(gameDescriptionKey(game.kind))}</p>
      <ScoringRule className='scoring' game={game} settings={view.settings} />
    </>
  )
}
