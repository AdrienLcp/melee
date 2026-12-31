import type React from 'react'
import { useState } from 'react'

import { gameKindSchema } from '@melee/protocol/game'

import type { LedgerStats } from '@melee/core/ledger/stats'

import { Button } from '@/presentation/components/button'
import { SpineMark } from '@/presentation/components/spine-mark'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import { type AdminFormat, deltaOf, useAdminFormat } from './admin-format'
import { StatTip } from './stat-tip'
import { DAY_MS, type StatsPeriod, type StatsReading } from './use-admin-ledger'

/** A game losing this share of its rounds before the reveal is called out. */
const DROPPED_WARNING = 0.15

const GAMES_SHOWN = 10

type Column = { at: number; rounds: number; tables: number }

/** One column a day, or twelve for a year, laid from the window's start. */
const columnsOf = ({
  period,
  stats
}: {
  period: StatsPeriod
  stats: LedgerStats
}): Column[] => {
  const count =
    period === 'year' ? 12 : Math.round((stats.to - stats.from) / DAY_MS)
  const width = (stats.to - stats.from) / count
  const columns = Array.from({ length: count }, (_, at) => ({
    at: stats.from + at * width,
    rounds: 0,
    tables: 0
  }))

  for (const day of stats.byDay) {
    const column = columns[Math.floor((day.day - stats.from) / width)]

    if (column !== undefined) {
      column.rounds += day.rounds
      column.tables += day.tables
    }
  }

  return columns
}

const Delta: React.FC<{
  before: number
  now: number
  period: StatsPeriod
}> = ({ before, now, period }) => {
  const translate = useTranslate()
  const delta = deltaOf(now, before)

  return delta === null ? null : (
    <StatTip
      tip={translate('admin.statement.deltaTip', {
        period: translate(`admin.period.${period}`)
      })}
    >
      <span
        className='delta'
        data-trend={delta > 0 ? 'up' : delta < 0 ? 'down' : 'flat'}
      >
        {delta > 0 ? '+' : delta < 0 ? '−' : '±'}
        {Math.abs(delta)} %
      </span>
    </StatTip>
  )
}

export const StatementCell: React.FC<{
  children: React.ReactNode
  label: string
  tip: string
}> = ({ children, label, tip }) => (
  <div>
    <dt>
      <StatTip isLabel tip={tip}>
        {label}
      </StatTip>
    </dt>
    <dd>{children}</dd>
  </div>
)

const Statement: React.FC<{
  format: AdminFormat
  period: StatsPeriod
  reading: StatsReading
}> = ({ format, period, reading: { current, previous } }) => {
  const translate = useTranslate()
  const played = (stats: LedgerStats) =>
    stats.totals.rounds + stats.totals.dropped
  const before = (value: string) => (
    <span className='aside'>
      {translate('admin.statement.before', { value })}
    </span>
  )
  const { medianMinutes, peakSeats } = current.tables
  const minutesBefore = previous.tables.medianMinutes

  return (
    <dl className='statement'>
      <StatementCell
        label={translate('admin.statement.rounds.label')}
        tip={translate('admin.statement.rounds.tip')}
      >
        <span className='figure'>{format.count(played(current))}</span>
        <Delta
          before={played(previous)}
          now={played(current)}
          period={period}
        />
        {before(format.count(played(previous)))}
      </StatementCell>
      <StatementCell
        label={translate('admin.statement.tables.label')}
        tip={translate('admin.statement.tables.tip')}
      >
        <span className='figure'>{format.count(current.tables.count)}</span>
        <Delta
          before={previous.tables.count}
          now={current.tables.count}
          period={period}
        />
        {before(format.count(previous.tables.count))}
        {current.tables.unplayed > 0 && (
          <span className='aside'>
            {translate('admin.statement.tables.unplayed', {
              count: current.tables.unplayed
            })}
          </span>
        )}
      </StatementCell>
      <StatementCell
        label={translate('admin.statement.seats.label')}
        tip={translate('admin.statement.seats.tip')}
      >
        <span className='figure'>{peakSeats?.median ?? '—'}</span>
        {peakSeats !== null && (
          <span className='aside'>
            {translate('admin.statement.seats.range', {
              max: peakSeats.max,
              min: peakSeats.min
            })}
          </span>
        )}
      </StatementCell>
      <StatementCell
        label={translate('admin.statement.length.label')}
        tip={translate('admin.statement.length.tip')}
      >
        <span className='figure'>
          {medianMinutes === null ? '—' : format.length(medianMinutes)}
        </span>
        {medianMinutes !== null && minutesBefore !== null && (
          <>
            <Delta before={minutesBefore} now={medianMinutes} period={period} />
            {before(format.length(minutesBefore))}
          </>
        )}
      </StatementCell>
      <StatementCell
        label={translate('admin.statement.dropped.label')}
        tip={translate('admin.statement.dropped.tip')}
      >
        <span className='figure'>
          {format.share(current.totals.dropped, played(current))}
        </span>
        <span className='aside'>
          {translate('admin.statement.dropped.of', {
            part: current.totals.dropped,
            whole: played(current)
          })}
        </span>
      </StatementCell>
    </dl>
  )
}

const DaysChart: React.FC<{
  format: AdminFormat
  period: StatsPeriod
  reading: StatsReading
}> = ({ format, period, reading }) => {
  const translate = useTranslate()
  const now = columnsOf({ period, stats: reading.current })
  const before = columnsOf({ period, stats: reading.previous })
  const span = reading.current.to - reading.current.from
  const periodName = translate(`admin.period.${period}`)
  const top = Math.max(
    1,
    ...now.map(({ rounds }) => rounds),
    ...before.map(({ rounds }) => rounds)
  )
  const labelOf = ({ at }: Column, index: number) => {
    if (period === 'year') {
      return format.month(at + 15 * DAY_MS)
    }

    if (period === 'week') {
      return (
        <>
          {format.weekday(at)}{' '}
          <span className='wide-only'>{format.day(at)}</span>
        </>
      )
    }

    return index % 5 === 0 ? format.day(at) : ''
  }

  return (
    <section className='admin-sheet'>
      <header className='sheet-head'>
        <h2>
          {translate(
            period === 'year' ? 'admin.days.titleByMonth' : 'admin.days.title'
          )}
        </h2>
        <p className='legend'>
          <span className='key'>
            {translate('admin.days.now', { period: periodName })}
          </span>
          <span className='key' data-ghost>
            {translate('admin.days.before', { period: periodName })}
          </span>
        </p>
      </header>
      <div className='days' data-period={period}>
        {now.map((column, index) => {
          const ghost = before[index]?.rounds ?? 0
          const counts = {
            before: ghost,
            rounds: column.rounds,
            tables: column.tables
          }

          return (
            <StatTip
              className='day'
              key={column.at}
              tip={
                period === 'year'
                  ? translate('admin.days.tipByMonth', {
                      ...counts,
                      month: format.month(column.at + 15 * DAY_MS)
                    })
                  : translate('admin.days.tip', {
                      ...counts,
                      beforeDay: format.day(column.at - span),
                      day: format.day(column.at)
                    })
              }
            >
              <span
                className='ghost'
                style={{ blockSize: `${(ghost / top) * 100}%` }}
              />
              <span
                className='now'
                style={{
                  animationDelay: `${index * 20}ms`,
                  blockSize: `${(column.rounds / top) * 100}%`
                }}
              >
                {period === 'week' && column.rounds > 0 && (
                  <span className='count'>{column.rounds}</span>
                )}
              </span>
              <span className='day-label'>{labelOf(column, index)}</span>
            </StatTip>
          )
        })}
      </div>
    </section>
  )
}

const GameName: React.FC<{ format: AdminFormat; game: string }> = ({
  format,
  game
}) => {
  const kind = gameKindSchema.safeParse(game)

  return (
    <span className='game-name'>
      {kind.success && <SpineMark game={kind.data} />}
      {format.game(game)}
    </span>
  )
}

const HeadTip: React.FC<{
  className?: string
  label: string
  tip: string
}> = ({ className, label, tip }) => (
  <th className={className} scope='col'>
    <StatTip isLabel tip={tip}>
      {label}
    </StatTip>
  </th>
)

const droppedShare = (game: LedgerStats['byGame'][number]) =>
  game.dropped / Math.max(1, game.rounds + game.dropped)

const GamesSheet: React.FC<{
  format: AdminFormat
  period: StatsPeriod
  reading: StatsReading
}> = ({ format, period, reading: { current, previous } }) => {
  const translate = useTranslate()
  const periodName = translate(`admin.period.${period}`)
  const [isAll, setIsAll] = useState(false)
  const roundsBefore = new Map(
    previous.byGame.map(({ game, rounds }) => [game, rounds])
  )
  const top = Math.max(
    1,
    ...current.byGame.map(({ game, rounds }) =>
      Math.max(rounds, roundsBefore.get(game) ?? 0)
    )
  )
  const shown = isAll ? current.byGame : current.byGame.slice(0, GAMES_SHOWN)
  const hidden = current.byGame.length - GAMES_SHOWN

  return (
    <section className='admin-sheet'>
      <header className='sheet-head'>
        <h2>{translate('admin.games.title')}</h2>
      </header>
      <table className='admin-table'>
        <thead>
          <tr>
            <th scope='col'>{translate('admin.games.game')}</th>
            <HeadTip
              className='num'
              label={translate('admin.games.rounds')}
              tip={translate('admin.games.roundsTip', { period: periodName })}
            />
            <th aria-hidden className='meter-column' />
            <HeadTip
              className='num wide-only'
              label={translate('admin.games.tables')}
              tip={translate('admin.games.tablesTip')}
            />
            <HeadTip
              className='num'
              label={translate('admin.games.success')}
              tip={translate('admin.games.successTip')}
            />
            <HeadTip
              className='num wide-only'
              label={translate('admin.games.time')}
              tip={translate('admin.games.timeTip')}
            />
            <HeadTip
              className='num'
              label={translate('admin.games.dropped')}
              tip={translate('admin.games.droppedTip')}
            />
          </tr>
        </thead>
        <tbody>
          {shown.map((game) => {
            const before = roundsBefore.get(game.game) ?? 0

            return (
              <tr key={game.game}>
                <th scope='row'>
                  <GameName format={format} game={game.game} />
                </th>
                <td className='num'>
                  <StatTip
                    tip={translate('admin.games.roundsCell', {
                      before,
                      game: format.game(game.game),
                      period: periodName,
                      rounds: game.rounds
                    })}
                  >
                    <b>{format.count(game.rounds)}</b>
                  </StatTip>
                </td>
                <td aria-hidden className='meter-column'>
                  <span className='meter'>
                    <span
                      className='ghost'
                      style={{ inlineSize: `${(before / top) * 100}%` }}
                    />
                    <span
                      className='now'
                      style={{ inlineSize: `${(game.rounds / top) * 100}%` }}
                    />
                  </span>
                </td>
                <td className='num wide-only'>
                  <StatTip
                    tip={translate('admin.games.tablesCell', {
                      count: game.tables
                    })}
                  >
                    {format.count(game.tables)}
                  </StatTip>
                </td>
                <td className='num'>
                  <StatTip
                    tip={translate('admin.games.successCell', {
                      answers: game.answers,
                      correct: game.correct
                    })}
                  >
                    {format.share(game.correct, game.answers)}
                  </StatTip>
                </td>
                <td className='num wide-only'>
                  <StatTip tip={translate('admin.games.timeTip')}>
                    {format.duration(game.medianMs)}
                  </StatTip>
                </td>
                <td className='num'>
                  <StatTip
                    tip={translate('admin.games.droppedCell', {
                      dropped: game.dropped,
                      started: game.rounds + game.dropped
                    })}
                  >
                    <span
                      className='rate'
                      data-warning={
                        droppedShare(game) >= DROPPED_WARNING || undefined
                      }
                    >
                      {format.share(game.dropped, game.rounds + game.dropped)}
                    </span>
                  </StatTip>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
      {hidden > 0 && (
        <Button
          className='more'
          onPress={() => {
            setIsAll((was) => !was)
          }}
          variant='underlined'
        >
          {isAll
            ? translate('admin.games.fewer')
            : translate('admin.games.more', { count: hidden })}
        </Button>
      )}
    </section>
  )
}

const DroppedSheet: React.FC<{
  format: AdminFormat
  stats: LedgerStats
}> = ({ format, stats }) => {
  const translate = useTranslate()
  const dropped = stats.byGame
    .filter((game) => game.dropped > 0 && droppedShare(game) >= DROPPED_WARNING)
    .toSorted((left, right) => droppedShare(right) - droppedShare(left))

  return (
    <section className='admin-sheet'>
      <header className='sheet-head'>
        <h2>
          <StatTip isLabel tip={translate('admin.dropped.tip')}>
            {translate('admin.dropped.title')}
          </StatTip>
        </h2>
      </header>
      {dropped.length === 0 ? (
        <p className='admin-empty'>{translate('admin.dropped.empty')}</p>
      ) : (
        <table className='admin-table table-games'>
          <tbody>
            {dropped.map((game) => (
              <tr key={game.game}>
                <th scope='row'>
                  <GameName format={format} game={game.game} />
                </th>
                <td className='num'>
                  <StatTip
                    tip={translate('admin.games.droppedCell', {
                      dropped: game.dropped,
                      started: game.rounds + game.dropped
                    })}
                  >
                    {game.dropped} / {game.rounds + game.dropped}
                  </StatTip>
                </td>
                <td className='num'>
                  <span className='rate' data-warning>
                    {format.share(game.dropped, game.rounds + game.dropped)}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  )
}

/** The period at a glance: the statement line, the rounds by day, and the games. */
export const ActivityView: React.FC<{
  period: StatsPeriod
  reading: StatsReading
}> = ({ period, reading }) => {
  const format = useAdminFormat()

  return (
    <div className='admin-stack'>
      <Statement format={format} period={period} reading={reading} />
      <DaysChart format={format} period={period} reading={reading} />
      <GamesSheet format={format} period={period} reading={reading} />
      <DroppedSheet format={format} stats={reading.current} />
    </div>
  )
}
