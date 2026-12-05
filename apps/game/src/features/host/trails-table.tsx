import type React from 'react'

import type { PlayerId } from '@melee/protocol/identifiers'
import type { PublicPlayer, RoundView } from '@melee/protocol/room'
import type { TrailsRoundContent } from '@melee/protocol/trails'

import type { ClockEstimate } from '@melee/core/time/clock-sync'

import { trailsContent } from '@/helpers/round-content'
import { projectedTrails, trailsLastedMs } from '@/helpers/trails-frame'
import { Countdown } from '@/presentation/components/countdown'
import { Pawn } from '@/presentation/components/pawn'
import { TrailsBoard } from '@/presentation/components/trails-board'
import { durationFigure } from '@/presentation/i18n/duration-figure'
import { useTranslate } from '@/presentation/i18n/i18n-provider'
import { useTrailsWholeStep } from '@/presentation/theme/use-trails-step'

import './trails-table.sass'

type TrailsTableProps = {
  clock: ClockEstimate | null
  /** Server time of move nought while the round counts in, `null` once it runs: the board stands still under the countdown. */
  countsInTo: number | null
  players: readonly PublicPlayer[]
  round: RoundView
  /** The seat this screen holds, ringed on the board; `null` on the wall. */
  youId: PlayerId | null
}

/**
 * The board as the room watches it, on the wall or a console nobody steers
 * from: the rule, the board as large as the screen allows with each crash
 * said in a word, and a roster beside it, one chip a line, saying in words
 * who is still on the board and what stopped the others. Past eight seats a
 * line says which wave is on the board.
 */
export const TrailsTable: React.FC<TrailsTableProps> = (props) => {
  const content = trailsContent(props.round)

  return content === null ? null : <TableBoard {...props} content={content} />
}

const TableBoard: React.FC<
  TrailsTableProps & { content: TrailsRoundContent }
> = ({ clock, content, countsInTo, players, youId }) => {
  const translate = useTranslate()
  const play = projectedTrails({ content, ownTurns: [] })
  const whole = useTrailsWholeStep({ clock, content, play })
  const isOver = play.endStep !== null && whole >= play.endStep

  const seatOf = (playerId: PlayerId): number =>
    players.findIndex((player) => player.id === playerId)
  const rows = play.lines.map((line) => ({
    crash: line.crash !== null && whole >= line.crash.step ? line.crash : null,
    playerId: line.playerId,
    seat: seatOf(line.playerId)
  }))
  const onTrack = rows.filter((row) => row.crash === null).length

  return (
    <section aria-label={translate('trails.name')} className='trails-table'>
      <header className='head'>
        <p className='rule'>{translate('trails.rule')}</p>
        {content.wave.count > 1 && (
          <p className='wave'>
            {translate('trails.wave', {
              count: content.wave.count,
              index: content.wave.index + 1
            })}
          </p>
        )}
      </header>
      <div className='body'>
        <div className='board-room'>
          <TrailsBoard
            clock={clock}
            content={content}
            play={play}
            seatOf={seatOf}
            showsStamps
            youId={youId}
          />
          <div className='lead-in' data-open={countsInTo !== null || undefined}>
            {countsInTo !== null && (
              <Countdown clock={clock} target={countsInTo} />
            )}
          </div>
        </div>
        <div className='roster'>
          <h3 className='roster-head'>
            <span>{translate('trails.board')}</span>
            <span className='roster-count' role='status'>
              {translate('trails.onTrackCount', { count: onTrack })}
            </span>
          </h3>
          <ol className='rows' data-dense={rows.length > 6 || undefined}>
            {rows.map((row) => (
              <li
                className='row'
                data-out={row.crash !== null || undefined}
                data-won={(isOver && row.crash === null) || undefined}
                key={row.playerId}
              >
                <Pawn seat={row.seat} />
                <span className='name'>
                  {players[row.seat]?.nickname ?? ''}
                </span>
                <span className='state'>
                  <span className='live'>
                    {isOver
                      ? translate('trails.winner')
                      : translate('trails.onTrack')}
                  </span>
                  <span className='out'>
                    {row.crash === null
                      ? ''
                      : `${translate(`trails.cause.${row.crash.cause}`)} · ${durationFigure(
                          {
                            milliseconds: trailsLastedMs({
                              moves: row.crash.step - 1,
                              stepMs: content.stepMs
                            }),
                            translate
                          }
                        )}`}
                  </span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
