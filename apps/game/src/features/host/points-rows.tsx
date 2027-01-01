import type React from 'react'

import type { BoardPosition } from '@melee/protocol/board'
import type { ScoreTarget } from '@melee/protocol/client-message'
import { MOST_AN_ADJUSTMENT_MOVES, POINT } from '@melee/protocol/scoring'
import type { PawnPiece } from '@melee/protocol/team'

import { TEAM_PAWN_HEAD } from '@melee/core/board/pawn-piece'

import { shownPoints } from '@/helpers/shown-points'
import { Pawn } from '@/presentation/components/pawn'
import { useConnection } from '@/presentation/connection/connection-provider'
import { useTranslate } from '@/presentation/i18n/i18n-provider'
import { useTeamName } from '@/presentation/i18n/use-team-name'
import { useRoomActions } from '@/presentation/room-actions/room-actions-provider'

import { SeatStanding } from './seat-standing'

import './points-rows.sass'

/** One seat's or one team's line of points — or of cases, on a track — by hand. */
export type PointsRow = {
  /** The pawn beside the name, `null` for a seat on a room playing for points. */
  piece: PawnPiece | null
  /** Whether a press less would change anything: the server floors at nought and at the start. */
  canTake: boolean
  /** Whether a press more would: a pawn on the finish has nowhere to go. */
  canGive: boolean
  /** The `+1` press's accessible name. */
  giveLabel: string
  id: string
  /** The most one change moves it by, in points or in cases: on a track, its length. */
  most: number
  name: string
  /** The case its pawn stands on, `null` on a room playing for points. */
  pawnCase: number | null
  standing: string
  /** The `−1` press's accessible name. */
  takeLabel: string
  target: ScoreTarget
}

type Standing = { board: BoardPosition | null; score: number }

/**
 * The rows `PointsRows` draws, for a caller that lays them out its own way —
 * the podium's roster puts each seat's presses on the seat's own line. `null`
 * where there is nothing to adjust: no room actions, or nobody seated.
 */
export const usePointsRows = (): {
  isLive: boolean
  /** Moves a row by `amount`, signed, in points or in cases on a track. */
  onChange: (row: PointsRow, amount: number) => void
  rows: PointsRow[]
} | null => {
  const { adjustScore, scoredPlayers, scoredTeams, trackLength } =
    useRoomActions()
  const connection = useConnection()
  const translate = useTranslate()
  const teamName = useTeamName()

  if (adjustScore === null || scoredPlayers.length === 0) {
    return null
  }

  const isLive = connection?.status === 'open'

  const rowOf = ({
    id,
    name,
    piece,
    standing: { board, score },
    target
  }: {
    id: string
    name: string
    piece: PawnPiece
    standing: Standing
    target: ScoreTarget
  }): PointsRow => {
    if (trackLength === null) {
      return {
        canGive: true,
        canTake: score > 0,
        giveLabel: translate('host.points.give', { name }),
        id,
        most: shownPoints(MOST_AN_ADJUSTMENT_MOVES),
        name,
        pawnCase: null,
        piece: target.kind === 'team' ? piece : null,
        standing: translate('player.score', { points: shownPoints(score) }),
        takeLabel: translate('host.points.take', { name }),
        target
      }
    }

    const pawnCase = board?.case ?? 0

    return {
      canGive: pawnCase < trackLength,
      canTake: pawnCase > 0,
      giveLabel: translate('board.forward', { team: name }),
      id,
      most: trackLength,
      name,
      pawnCase,
      piece,
      standing: translate('board.case', {
        case: pawnCase,
        length: trackLength
      }),
      takeLabel: translate('board.back', { team: name }),
      target
    }
  }

  const rows: PointsRow[] =
    scoredTeams.length > 0
      ? scoredTeams.map((team) =>
          rowOf({
            id: team.id,
            name: teamName(team),
            piece: { colour: team.colour, head: TEAM_PAWN_HEAD },
            standing: team,
            target: { kind: 'team', teamId: team.id }
          })
        )
      : scoredPlayers.map((player) =>
          rowOf({
            id: player.id,
            name: player.nickname,
            piece: { colour: player.colour, head: player.head },
            standing: player,
            target: { kind: 'seat', playerId: player.id }
          })
        )

  return {
    isLive,
    onChange: (row, amount) => {
      adjustScore(
        row.target,
        trackLength === null
          ? { kind: 'points', points: amount * POINT }
          : { cases: amount, kind: 'cases' }
      )
    },
    rows
  }
}

/**
 * The teams' points by hand, in every phase — cases on a track, where no point
 * is printed: a bonus nobody planned, a challenge played at the table, a call
 * to put right. A seat's adjustment never reaches its team, so in a room of
 * teams these stand under the seats.
 *
 * The rows keep the roster's order rather than the standings': a list that
 * re-ranks under the thumb after every press sends the next one to someone
 * else.
 */
export const PointsRows: React.FC = () => {
  const points = usePointsRows()

  if (points === null) {
    return null
  }

  const { isLive, onChange, rows } = points

  return (
    <ul className='points-rows'>
      {rows.map((row) => (
        <li
          className='points-row'
          key={row.id}
          style={
            row.piece === null
              ? undefined
              : { '--team': `var(--pawn-${row.piece.colour})` }
          }
        >
          <p className='points-who'>
            {row.piece !== null && (
              <Pawn colour={row.piece.colour} head={row.piece.head} />
            )}
            <span className='points-name'>{row.name}</span>
          </p>
          <SeatStanding
            isLive={isLive}
            onChange={(amount) => {
              onChange(row, amount)
            }}
            onRemove={null}
            row={row}
          />
        </li>
      ))}
    </ul>
  )
}
