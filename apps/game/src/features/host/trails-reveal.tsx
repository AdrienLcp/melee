import type React from 'react'

import type { PlayerId } from '@melee/protocol/identifiers'
import type { PublicPlayer, RoundView } from '@melee/protocol/room'
import type { TrailsRoundContent } from '@melee/protocol/trails'

import type { ClockEstimate } from '@melee/core/time/clock-sync'
import { trailsLastedOf } from '@melee/core/trails/trails-play'

import { trailsContent } from '@/helpers/round-content'
import { shownPoints } from '@/helpers/shown-points'
import { projectedTrails, trailsLastedMs } from '@/helpers/trails-frame'
import { usePlaysOnTrack } from '@/presentation/components/board-kind'
import { Pawn } from '@/presentation/components/pawn'
import { TrailsBoard } from '@/presentation/components/trails-board'
import { durationFigure } from '@/presentation/i18n/duration-figure'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import './trails-reveal.sass'

type TrailsRevealProps = {
  clock: ClockEstimate | null
  players: readonly PublicPlayer[]
  round: RoundView
  /** The seat this screen holds, ringed on the board and its row; `null` on the wall. */
  youId: PlayerId | null
}

/**
 * The board as it stopped, every line and every crash still on it so the
 * table can point at where it was cut off, beside the lines ranked by how
 * long each lasted: what stopped it, a gauge of its share of the longest, and
 * what the round paid. Two lines out on the same move share a place.
 */
export const TrailsReveal: React.FC<TrailsRevealProps> = (props) => {
  const content = trailsContent(props.round)

  return content === null || content.stoppedAt === null ? null : (
    <RevealBoard {...props} content={content} stoppedAt={content.stoppedAt} />
  )
}

const RevealBoard: React.FC<
  TrailsRevealProps & { content: TrailsRoundContent; stoppedAt: number }
> = ({ clock, content, players, round, stoppedAt, youId }) => {
  const translate = useTranslate()
  const isOnTrack = usePlaysOnTrack()
  const play = projectedTrails({ content, ownTurns: [] })
  const lasted = trailsLastedOf({ endStep: stoppedAt, lines: play.lines })
  const longest = Math.max(1, ...lasted.values())

  const seatOf = (playerId: PlayerId): number =>
    players.findIndex((player) => player.id === playerId)
  const ranked = play.lines
    .map((line) => ({
      crash:
        line.crash !== null && line.crash.step <= stoppedAt ? line.crash : null,
      moves: lasted.get(line.playerId) ?? 0,
      playerId: line.playerId,
      seat: seatOf(line.playerId)
    }))
    .filter((row) => row.seat !== -1)
    .toSorted((left, right) => right.moves - left.moves)

  const placeOf = (moves: number): number =>
    ranked.findIndex((row) => row.moves === moves) + 1
  const paidTo = (playerId: string): number =>
    round.awards.find((award) => award.playerId === playerId)?.points ?? 0

  return (
    <div className='trails-reveal'>
      <div
        className='board-room'
        style={{ '--columns': content.columns, '--rows': content.rows }}
      >
        <TrailsBoard
          clock={clock}
          content={content}
          play={play}
          seatOf={seatOf}
          youId={youId}
        />
      </div>
      <ol className='ranking' data-dense={ranked.length > 6 || undefined}>
        {ranked.map((row, index) => (
          <li
            className='rank-row'
            data-won={row.moves === longest || undefined}
            data-you={row.playerId === youId || undefined}
            key={row.playerId}
            style={{
              '--delay': `${index * 70}ms`,
              '--share': (row.moves / longest).toFixed(3)
            }}
          >
            <span aria-hidden='true' className='place'>
              {placeOf(row.moves)}
            </span>
            <Pawn seat={row.seat} />
            <span className='who'>
              <span className='name'>{players[row.seat]?.nickname ?? ''}</span>
              <span className='why'>
                {row.crash === null
                  ? translate('trails.winner')
                  : translate(`trails.cause.${row.crash.cause}`)}
                {' · '}
                {durationFigure({
                  milliseconds: trailsLastedMs({
                    moves: row.moves,
                    stepMs: content.stepMs
                  }),
                  translate
                })}
              </span>
            </span>
            <span aria-hidden='true' className='gauge'>
              <i />
            </span>
            {!isOnTrack && (
              <span className='paid'>
                {translate('round.scored', {
                  points: shownPoints(paidTo(row.playerId))
                })}
              </span>
            )}
          </li>
        ))}
      </ol>
    </div>
  )
}
