import type React from 'react'
import { useState } from 'react'

import type { AdminTableDetail } from '@melee/protocol/admin'
import { tableDoors } from '@melee/protocol/http'

import {
  type PlayedTable,
  playedMinutesOf,
  playedSpanOf
} from '@melee/core/ledger/tables'
import { readyMadeLineUpIds } from '@melee/core/room/ready-made-line-ups'

import { Button } from '@/presentation/components/button'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import { StatementCell } from './activity-view'
import { type AdminFormat, useAdminFormat } from './admin-format'
import { useModeName, useRubricName } from './admin-names'
import { gameCountsOf } from './admin-sessions'
import { GameName } from './game-name'
import { CityNames, ConsoleName, EndingPill } from './sessions-view'
import { TableSettings } from './table-settings'
import { Unreachable } from './unreachable'

/** A gap between two rounds at least this long is labelled a pause on the clock. */
const PAUSE_MS = 10 * 60_000

/** How many rounds the list shows before it asks to show them all. */
const ROUNDS_SHOWN = 20

type Round = PlayedTable['rounds'][number]

const isDoor = (door: string): door is (typeof tableDoors)[number] =>
  tableDoors.some((each) => each === door)

/** Where a round sits on the table's clock, as a share of the time it played. */
const shareOf = (moment: number, span: { from: number; to: number }) =>
  `${((moment - span.from) / Math.max(span.to - span.from, 1)) * 100}%`

/** Every round at its minute, a tick in its game's colour, so a pause is a gap you see. */
const RoundTicks: React.FC<{ format: AdminFormat; table: PlayedTable }> = ({
  format,
  table
}) => {
  const translate = useTranslate()
  const span = playedSpanOf(table)
  // The round the closing dropped ends an hour after the play: off the clock.
  const rounds = table.rounds.filter(({ endedAt }) => endedAt <= span.to)
  const pauses = rounds.flatMap((round, index) => {
    const before = rounds[index - 1]

    return before !== undefined && round.endedAt - before.endedAt >= PAUSE_MS
      ? [{ from: before.endedAt, to: round.endedAt }]
      : []
  })

  return (
    <div aria-hidden className='round-ticks'>
      {rounds.map((round) => (
        <i
          key={round.roundId}
          style={{
            '--at': shareOf(round.endedAt, span),
            '--spine': `var(--spine-${round.game})`
          }}
        />
      ))}
      {pauses.map((pause) => (
        <span
          className='pause'
          key={pause.from}
          style={{ '--at': shareOf((pause.from + pause.to) / 2, span) }}
        >
          {translate('admin.table.pause', {
            length: format.length((pause.to - pause.from) / 60_000)
          })}
        </span>
      ))}
      <span data-end='start'>{format.clock(span.from)}</span>
      <span data-end='end'>{format.clock(span.to)}</span>
    </div>
  )
}

const RoundRow: React.FC<{
  format: AdminFormat
  onOpenRound: (roundId: string) => void
  round: Round
}> = ({ format, onOpenRound, round }) => {
  const translate = useTranslate()
  const modeName = useModeName()
  const rubricName = useRubricName()

  return (
    <tr data-dropped={round.isDropped || undefined}>
      <th scope='row'>
        <Button
          aria-label={translate('admin.table.openRound', {
            time: format.clock(round.endedAt)
          })}
          onPress={() => {
            onOpenRound(round.roundId)
          }}
          size='small'
          variant='underlined'
        >
          {format.clock(round.endedAt)}
        </Button>
      </th>
      <td className='nowrap'>
        <GameName format={format} game={round.game} />
        {round.rubric !== null && (
          <span className='aside'> · {rubricName(round)}</span>
        )}
      </td>
      <td className='round-label wide-only'>
        {round.label ?? <span className='aside'>—</span>}
      </td>
      <td className='nowrap wide-only'>{modeName(round.mode)}</td>
      <td className='num'>
        {round.isDropped
          ? translate('admin.table.dropped')
          : translate('admin.table.answeredCell', {
              answers: round.answers,
              players: round.players
            })}
      </td>
      <td className='num'>{round.isDropped ? '—' : round.correct}</td>
      <td className='num wide-only'>{format.duration(round.medianMs)}</td>
    </tr>
  )
}

/**
 * One closed table: how it was opened and ended, its rounds on a clock, every
 * round in the order it was played, and how each game did.
 */
export const TableSheet: React.FC<{
  /** The device's number on the sessions page; left out for a table no device opened. */
  consoleNumber: number | undefined
  /** The table's settings, read as it was opened; `null` when the server was out of reach. */
  detail: AdminTableDetail | null
  onBack: () => void
  onOpenRound: (roundId: string) => void
  /** Reads the detail again. */
  onRetry: () => void
  table: PlayedTable
}> = ({ consoleNumber, detail, onBack, onOpenRound, onRetry, table }) => {
  const translate = useTranslate()
  const format = useAdminFormat()
  const [isAll, setIsAll] = useState(false)
  const played = table.rounds.filter((round) => !round.isDropped)
  const dropped = table.rounds.length - played.length
  const answers = played.reduce((sum, round) => sum + round.answers, 0)
  const seats = played.reduce((sum, round) => sum + round.players, 0)
  const shown = isAll ? table.rounds : table.rounds.slice(0, ROUNDS_SHOWN)
  const lastRound = table.rounds.findLast((round) => !round.isDropped)
  const readyMade = readyMadeLineUpIds.find((id) => id === table.readyMade)
  const byGame = gameCountsOf([table]).map(({ count, game }) => {
    const rounds = played.filter((round) => round.game === game)

    return {
      answers: rounds.reduce((sum, round) => sum + round.answers, 0),
      correct: rounds.reduce((sum, round) => sum + round.correct, 0),
      count,
      game
    }
  })

  return (
    <>
      <nav aria-label={translate('admin.table.trail')} className='admin-trail'>
        <Button onPress={onBack} size='small' variant='underlined'>
          {translate('admin.nav.sessions')}
        </Button>
        <span aria-hidden>›</span>
        <span>
          <ConsoleName console={table.console} number={consoleNumber} /> ·{' '}
          {format.date(table.openedAt)}
        </span>
      </nav>
      <header className='admin-heading'>
        <h2>
          {translate('admin.table.title', {
            day: format.date(table.openedAt),
            time: format.clock(table.openedAt)
          })}
        </h2>
        <p className='facts'>
          {readyMade === undefined ? (
            table.door !== null &&
            isDoor(table.door) && (
              <span className='pill'>
                {translate(`admin.table.doors.${table.door}`)}
              </span>
            )
          ) : (
            <span className='pill'>
              {table.isReadyMadeChanged
                ? translate('admin.table.readyMadeChanged', {
                    name: translate(`readyMade.lineUps.${readyMade}.name`)
                  })
                : translate(`readyMade.lineUps.${readyMade}.name`)}
            </span>
          )}
          <span className='pill'>
            {table.hadWall
              ? translate('admin.table.wall')
              : translate('admin.table.noWall')}
          </span>
          <EndingPill ending={table.ending} />
          <CityNames tables={[table]} />
          <span className='aside'>
            {translate('admin.table.closedAt', {
              time: format.clock(table.closedAt)
            })}
          </span>
        </p>
      </header>
      <dl className='statement'>
        <StatementCell
          label={translate('admin.past.length')}
          tip={translate('admin.past.lengthTip')}
        >
          <span className='figure'>
            {format.length(playedMinutesOf(table))}
          </span>
        </StatementCell>
        <StatementCell
          label={translate('admin.past.rounds')}
          tip={translate('admin.statement.rounds.tip')}
        >
          <span className='figure'>{format.count(table.rounds.length)}</span>
          {dropped > 0 && (
            <span className='aside'>
              {translate('admin.table.droppedCount', { count: dropped })}
            </span>
          )}
        </StatementCell>
        <StatementCell
          label={translate('admin.past.seats')}
          tip={translate('admin.past.seatsTip')}
        >
          <span className='figure'>{table.peakSeats}</span>
        </StatementCell>
        <StatementCell
          label={translate('admin.table.answered')}
          tip={translate('admin.table.answeredTip')}
        >
          <span className='figure'>{format.share(answers, seats)}</span>
        </StatementCell>
        <StatementCell
          label={translate('admin.past.games')}
          tip={translate('admin.sessions.statement.gamesTip')}
        >
          <span className='figure'>{byGame.length}</span>
        </StatementCell>
      </dl>
      {lastRound !== undefined && (
        <section className='admin-sheet'>
          <header className='sheet-head'>
            <h2>{translate('admin.table.clock')}</h2>
          </header>
          <RoundTicks format={format} table={table} />
          {table.closedAt - lastRound.endedAt >= PAUSE_MS && (
            <p className='aside'>
              {translate('admin.table.tail', {
                end: format.clock(table.closedAt),
                time: format.clock(lastRound.endedAt)
              })}
            </p>
          )}
        </section>
      )}
      <section className='admin-sheet'>
        <header className='sheet-head'>
          <h2>{translate('admin.table.byGame')}</h2>
        </header>
        <table className='admin-table table-games'>
          <thead>
            <tr>
              <th scope='col'>{translate('admin.games.game')}</th>
              <th className='num' scope='col'>
                {translate('admin.games.rounds')}
              </th>
              <th className='num' scope='col'>
                {translate('admin.games.success')}
              </th>
            </tr>
          </thead>
          <tbody>
            {byGame.map((game) => (
              <tr key={game.game}>
                <th scope='row'>
                  <GameName format={format} game={game.game} />
                </th>
                <td className='num'>{game.count}</td>
                <td className='num'>
                  {format.share(game.correct, game.answers)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      {detail === null && <Unreachable onRetry={onRetry} />}
      {detail !== null && detail.settings !== null && (
        <TableSettings
          format={format}
          loaded={detail.readyMadeSettings}
          settings={detail.settings}
        />
      )}
      <section className='admin-sheet'>
        <header className='sheet-head'>
          <h2>{translate('admin.table.rounds')}</h2>
        </header>
        {table.rounds.length === 0 ? (
          <p className='admin-empty'>{translate('admin.table.noRounds')}</p>
        ) : (
          <table className='admin-table'>
            <thead>
              <tr>
                <th scope='col'>{translate('admin.table.time')}</th>
                <th scope='col'>{translate('admin.games.game')}</th>
                <th className='wide-only' scope='col'>
                  {translate('admin.table.content')}
                </th>
                <th className='wide-only' scope='col'>
                  {translate('admin.table.mode')}
                </th>
                <th className='num' scope='col'>
                  {translate('admin.table.answeredColumn')}
                </th>
                <th className='num' scope='col'>
                  {translate('admin.table.correct')}
                </th>
                <th className='num wide-only' scope='col'>
                  {translate('admin.table.median')}
                </th>
              </tr>
            </thead>
            <tbody>
              {shown.map((round) => (
                <RoundRow
                  format={format}
                  key={round.roundId}
                  onOpenRound={onOpenRound}
                  round={round}
                />
              ))}
            </tbody>
          </table>
        )}
        {table.rounds.length > ROUNDS_SHOWN && (
          <Button
            className='more'
            onPress={() => {
              setIsAll((was) => !was)
            }}
            size='small'
            variant='underlined'
          >
            {isAll
              ? translate('admin.table.fewer')
              : translate('admin.table.more', {
                  count: table.rounds.length - ROUNDS_SHOWN
                })}
          </Button>
        )}
      </section>
    </>
  )
}
