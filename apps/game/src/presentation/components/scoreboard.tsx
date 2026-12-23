import type React from 'react'
import { useRef, useState } from 'react'

import type { GameKind } from '@melee/protocol/game'
import type { PlayerId } from '@melee/protocol/identifiers'
import type { PublicPlayer } from '@melee/protocol/room'

import {
  buildRoster,
  buildScoreboard,
  hasAnybodyScored,
  standsOnPodium
} from '@melee/core/scoring/scoreboard'

import { selfFirst } from '@/helpers/self-first'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import { AwayMark } from './away-mark'
import { CaseMark } from './case-mark'
import { CountedScore } from './counted-score'
import { GameTitles, ROW_SHOWN_TITLES } from './game-titles'
import { Pawn } from './pawn'
import { ReadyMark } from './ready-mark'
import { useLeavingRows } from './use-leaving-rows'
import { useRowsTravel } from './use-rows-travel'
import { VisuallyHidden } from './visually-hidden'

import './scoreboard.sass'

/** Past this a ranking is read as a block rather than one row at a time. */
const PLAYERS_PER_COLUMN = 8

const ROW_EXIT_ANIMATION = 'page-leave'

/** The reveal moving a row to its new place, in `scoreboard.sass`. */
const CLIMB_ANIMATION = 'standing-moves'
const NO_CLIMBS: ReadonlyMap<PlayerId, number> = new Map()

type ScoreboardProps = {
  /** For a caller that lays the rows out differently — the final board does. */
  className?: string
  /**
   * The board is the game's result rather than who is in the room, which is
   * two things at once: it publishes how tall it is, so a stage with a height
   * budget can divide by it, and it deals into two columns past eight players
   * where the box it is drawn in has room for them. A roster does neither — it
   * is read while it is still growing, and nobody reads it downwards.
   *
   * The caller still owes the container the columns are measured against.
   */
  isResult?: boolean
  /**
   * Lists who has sat down rather than how they stand: no rank, case or
   * points, whatever the scores say — and so does a room whose teams walk the
   * track, where a seat has no standing to print. The lobby's roster passes it — its chips
   * are dealt across a third of the roster wide, where a ranking is read
   * downwards and the points' columns left the name no room at all.
   */
  isRoster?: boolean
  /**
   * Names the list where the screen around it does not. The lobby roster on a
   * player's screen is a column of nicknames under a pitch, and a reader who
   * cannot see it is told only "list, six items".
   */
  label?: string
  /**
   * Checks each seat back at the table between two rounds. Off wherever
   * nobody is asked to be ready.
   */
  marksReady?: boolean
  /**
   * Stands each player's pawn beside their name, coloured by their seat — the
   * roster's order as given, before the board ranks it. Off by default, because
   * a board whose type is a height budget divided by its rows was measured
   * without one.
   */
  hasPawns?: boolean
  /** Ranked here, not by the caller — ties share a rank and the order is stable. */
  players: readonly PublicPlayer[]
  /**
   * Leaves out the seats the final board stands on its steps, so the rows
   * carry on from the fourth place — every seat, when nobody scored.
   */
  skipsPodium?: boolean
  /**
   * The order the rows stood in before the scores last moved. A row that
   * changed places travels from its old one; omitted, every row is drawn where
   * it stands. Only for a single column, where a place is one row's height.
   */
  rankedBefore?: readonly PlayerId[] | null
  /** Each seat's board figure before the scores last moved, which its total counts up from. */
  scoredBefore?: ReadonlyMap<PlayerId, number>
  /**
   * The seats already at the table when the roster was opened; any other row
   * is set down as it joins — the first one too, which takes the place of an
   * empty table. Passed by the host's roster while the table gathers, and
   * omitted once the ranking can move a row: a row put back in the list
   * replays its entrance.
   */
  seatedBefore?: ReadonlySet<PlayerId>
  /** Only ever CSS custom properties a layout needs at runtime. */
  style?: React.CSSProperties
  /**
   * The games each seat played best, drawn as marks at the end of its name:
   * the final board of an evening of several games. Omitted, no row has any.
   */
  titles?: ReadonlyMap<PlayerId, readonly GameKind[]>
  /**
   * The track's length, passed by every ranked list of a room on a track: each
   * seat's case is drawn as the track draws it, its finish flagged. Omitted,
   * a seat walking a pawn prints no case.
   */
  trackLength?: number
  /**
   * Draws the reader's own name cell in place of the plain one, handed the
   * cell's class and contents: the press that opens their seat, on a player's
   * lobby roster.
   */
  ownRow?: (cell: {
    children: React.ReactNode
    className: string
  }) => React.ReactNode
  /**
   * Highlights one row: a player passes their own id, a seated host console its
   * seat, and the wall — nobody's screen — passes none.
   */
  youId?: PlayerId | null
}

export const Scoreboard: React.FC<ScoreboardProps> = ({
  className,
  hasPawns,
  isResult,
  isRoster,
  label,
  marksReady,
  ownRow,
  players,
  rankedBefore,
  scoredBefore,
  seatedBefore,
  skipsPodium = false,
  style,
  titles,
  trackLength,
  youId
}) => {
  const translate = useTranslate()
  const isRanked = isRoster !== true && hasAnybodyScored(players)
  // A list that ranks nobody has no order to keep: the reader's own seat
  // leads. A ranked one reads as places, so it keeps them.
  const { endExitOf, rows } = useLeavingRows({
    exitAnimation: ROW_EXIT_ANIMATION,
    rows: (isRanked
      ? buildScoreboard(players)
      : selfFirst(
          (isRoster === true ? buildRoster : buildScoreboard)(players),
          ({ player }) => player.id === youId
        )
    )
      .filter((row) => !(skipsPodium && standsOnPodium(row)))
      .map((row) => ({
        ...row,
        id: row.player.id,
        seat: players.findIndex((seated) => seated.id === row.player.id)
      }))
  })
  // The reveal's own move, read once as the board comes up: a seat coming or
  // going shifts every place under it, and is no climb. Dropped once played,
  // since a row moved in the DOM would start it over.
  const [climbs, setClimbs] = useState<ReadonlyMap<PlayerId, number>>(
    () =>
      new Map(
        rows.map(({ player }, at) => [
          player.id,
          placesClimbedBy({ at, player, rankedBefore })
        ])
      )
  )
  const list = useRef<HTMLOListElement>(null)

  // Makes room and closes up on `transform`, where the reveal's move runs on
  // `translate`: a row still climbing plays both.
  useRowsTravel({
    list,
    order: rows.map(({ player }) => player.id).join(' '),
    pace: 'gather'
  })

  const endClimbs = (event: React.AnimationEvent) => {
    if (event.animationName === CLIMB_ANIMATION) {
      setClimbs(NO_CLIMBS)
    }
  }

  // A seat walking a pawn prints its case and nothing else: the room plays for
  // the track or for points, never both.
  const isOnTrack = players.some((player) => player.board !== null)

  return (
    <ol
      aria-label={label}
      className={[
        'scoreboard',
        isRanked && 'ranked',
        isResult === true && rows.length > PLAYERS_PER_COLUMN && 'in-columns',
        className
      ]
        .filter(Boolean)
        .join(' ')}
      onAnimationEnd={endClimbs}
      ref={list}
      style={{
        // The rows drawn, one leaving included: counted without it, a list in
        // two columns had no room left for it and drew it past the screen.
        '--scoreboard-rows': Math.ceil(rows.length / 2),
        '--scoreboard-rows-in-three': Math.ceil(rows.length / 3),
        '--standings-rows': rows.length,
        ...style,
        ...(isResult === true ? { '--scoreboard-count': rows.length } : {})
      }}
    >
      {rows.map(({ isLeaving, player, rank, seat }) => {
        const placesClimbed = climbs.get(player.id) ?? 0
        const isYou = player.id === youId
        const nickname = (
          <>
            {hasPawns === true && <Pawn seat={seat} />}
            <span
              className='name'
              style={{ '--name-length': [...player.nickname].length }}
            >
              {player.nickname}
            </span>
            {marksReady === true && <ReadyMark isReady={player.isReady} />}
            <AwayMark isAway={!player.isConnected} />
            {titles !== undefined && (
              <GameTitles
                kinds={titles.get(player.id) ?? []}
                shown={ROW_SHOWN_TITLES}
              />
            )}
            {isYou && (
              <VisuallyHidden elementType='span'>{` (${translate('player.you')})`}</VisuallyHidden>
            )}
          </>
        )

        return (
          <li
            aria-hidden={isLeaving || undefined}
            className={[
              player.isConnected ? 'connected' : 'away',
              isYou && 'you'
            ]
              .filter(Boolean)
              .join(' ')}
            data-arrived={
              (seatedBefore !== undefined && !seatedBefore.has(player.id)) ||
              undefined
            }
            data-key={player.id}
            data-leaving={isLeaving || undefined}
            data-moved={
              placesClimbed === 0
                ? undefined
                : placesClimbed > 0
                  ? 'up'
                  : 'down'
            }
            // The rank as ranked, so a board can style a podium without counting
            // rows: two players sharing first are both `1`, and the row after
            // them is `3`. Absent until somebody has scored, the same way the
            // column is.
            data-rank={isRanked ? rank : undefined}
            inert={isLeaving}
            key={player.id}
            onAnimationEnd={isLeaving ? endExitOf(player.id) : undefined}
            style={
              placesClimbed === 0
                ? undefined
                : { '--moved-from': `${placesClimbed * 100}%` }
            }
          >
            {isRanked && <span className='rank'>{rank}</span>}
            {isYou && ownRow !== undefined ? (
              ownRow({ children: nickname, className: 'nickname' })
            ) : (
              <span className='nickname'>{nickname}</span>
            )}
            {isRanked && player.board !== null && trackLength !== undefined && (
              <span className='case'>
                <CaseMark at={player.board.case} length={trackLength} />
              </span>
            )}
            {isRanked && !isOnTrack && (
              <CountedScore
                className='score'
                from={scoredBefore?.get(player.id)}
                score={player.score}
              />
            )}
          </li>
        )
      })}
    </ol>
  )
}

const placesClimbedBy = ({
  at,
  player,
  rankedBefore
}: {
  at: number
  player: PublicPlayer
  rankedBefore: ScoreboardProps['rankedBefore']
}): number => {
  const before = rankedBefore?.indexOf(player.id) ?? -1

  return before === -1 ? 0 : before - at
}
