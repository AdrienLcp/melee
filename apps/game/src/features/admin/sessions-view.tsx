import type React from 'react'

import type { AdminTable, AdminTablesResponse } from '@melee/protocol/admin'
import { gameKindSchema } from '@melee/protocol/game'
import { reportBrowsers, reportSystems } from '@melee/protocol/http'

import { Button } from '@/presentation/components/button'
import { SpineMark } from '@/presentation/components/spine-mark'
import { useTranslate } from '@/presentation/i18n/i18n-provider'
import type { Translate } from '@/presentation/i18n/translation'

import { StatementCell } from './activity-view'
import { type AdminFormat, useAdminFormat } from './admin-format'
import {
  type AdminSession,
  consoleNumbersOf,
  gameCountsOf,
  peakSeatsOf,
  playedUntilOf,
  sessionsOf
} from './admin-sessions'
import { StatTip } from './stat-tip'

const ENDINGS = ['closed', 'abandoned', 'idle'] as const

/** How many games a table's row names by their mark before it counts the rest. */
const GAMES_SHOWN = 6

const HOUR_MS = 3_600_000

/** A whole hour this close to either end of the band is left unlabelled, so no two labels meet. */
const HOUR_LABEL_MARGIN = 0.1

const isEnding = (ending: string): ending is (typeof ENDINGS)[number] =>
  ENDINGS.some((each) => each === ending)

const isBrowser = (name: string): name is (typeof reportBrowsers)[number] =>
  reportBrowsers.some((each) => each === name)

const isSystem = (name: string): name is (typeof reportSystems)[number] =>
  reportSystems.some((each) => each === name)

/** The short label a device's id goes by: its first four symbols. */
const consoleLabel = (id: string): string => `#${id.slice(0, 4).toUpperCase()}`

/** What a device is called on the page: its number in the period, its id under the pointer. */
export const ConsoleName: React.FC<{
  console: AdminTable['console']
  /** Its number from `consoleNumbersOf`; read only when `console` is set. */
  number: number | undefined
}> = ({ console: device, number }) => {
  const translate = useTranslate()

  if (device === null || number === undefined) {
    return (
      <StatTip isLabel tip={translate('admin.sessions.unknownTip')}>
        {translate('admin.sessions.unknown')}
      </StatTip>
    )
  }

  return (
    <StatTip
      className='console-tag'
      tip={translate('admin.sessions.consoleTip', {
        id: consoleLabel(device.id)
      })}
    >
      {translate('admin.sessions.number', { number })}
    </StatTip>
  )
}

/** When a table played: its first round to its last, or its whole life with none. */
export const playedSpanOf = (
  table: AdminTable
): { from: number; to: number } => ({
  from: table.rounds[0]?.endedAt ?? table.openedAt,
  to: playedUntilOf(table)
})

/** How long a table played, from its opening to its last results. */
export const minutesOf = (table: AdminTable): number =>
  (playedUntilOf(table) - table.openedAt) / 60_000

export const EndingPill: React.FC<{ ending: string }> = ({ ending }) => {
  const translate = useTranslate()

  return (
    <span className='pill' data-ending={ending}>
      {isEnding(ending) ? translate(`admin.past.endings.${ending}`) : ending}
    </span>
  )
}

/** Each game a set of tables played, by its mark, with how many rounds it had. */
export const GameMarks: React.FC<{
  format: AdminFormat
  tables: readonly AdminTable[]
}> = ({ format, tables }) => {
  const translate = useTranslate()
  const counts = gameCountsOf(tables)
  const hidden = counts.length - GAMES_SHOWN

  return (
    <span className='games'>
      {counts.slice(0, GAMES_SHOWN).map(({ count, game }) => {
        const kind = gameKindSchema.safeParse(game)

        return kind.success ? (
          <StatTip
            key={game}
            tip={translate('admin.sessions.gameTip', {
              count,
              game: format.game(game)
            })}
          >
            <SpineMark game={kind.data} />
          </StatTip>
        ) : null
      })}
      {hidden > 0 && (
        <span className='aside'>
          {translate('admin.sessions.moreGames', { count: hidden })}
        </span>
      )}
    </span>
  )
}

/** A device's browser and system, as the page names them. */
export const deviceWordsOf = ({
  device,
  translate
}: {
  device: NonNullable<AdminTable['console']>
  translate: Translate
}): string =>
  translate('admin.sessions.device', {
    browser: isBrowser(device.browser)
      ? translate(`admin.sessions.browsers.${device.browser}`)
      : device.browser,
    system: isSystem(device.system)
      ? translate(`admin.sessions.systems.${device.system}`)
      : device.system
  })

const DeviceName: React.FC<{
  number: number | undefined
  session: AdminSession
}> = ({ number, session }) => {
  const translate = useTranslate()
  const device = session.console

  if (device === null) {
    return <ConsoleName console={null} number={undefined} />
  }

  return (
    <>
      <ConsoleName console={device} number={number} />
      <h3>{deviceWordsOf({ device, translate })}</h3>
    </>
  )
}

/** The session on a clock: a band per table from its first round to its last, so a break or a restart shows. */
const SessionClock: React.FC<{
  format: AdminFormat
  session: AdminSession
}> = ({ format, session }) => {
  const spans = session.tables.map(playedSpanOf)
  const from = Math.min(...spans.map((span) => span.from))
  const to = Math.max(...spans.map((span) => span.to))
  const length = Math.max(to - from, 1)
  const at = (moment: number) => `${((moment - from) / length) * 100}%`
  const hours: number[] = []

  for (
    let hour = Math.ceil(from / HOUR_MS) * HOUR_MS;
    hour < to;
    hour += HOUR_MS
  ) {
    const share = (hour - from) / length

    if (share > HOUR_LABEL_MARGIN && share < 1 - HOUR_LABEL_MARGIN) {
      hours.push(hour)
    }
  }

  return (
    <div aria-hidden className='session-clock'>
      {spans.map((span) => (
        <i
          key={span.from}
          style={{
            '--at': at(span.from),
            '--width': `${((span.to - span.from) / length) * 100}%`
          }}
        />
      ))}
      <span data-end='start'>{format.clock(from)}</span>
      {hours.map((hour) => (
        <span key={hour} style={{ '--at': at(hour) }}>
          {format.clock(hour)}
        </span>
      ))}
      <span data-end='end'>{format.clock(to)}</span>
    </div>
  )
}

const SessionArticle: React.FC<{
  format: AdminFormat
  number: number | undefined
  onOpenTable: (tableId: string) => void
  session: AdminSession
}> = ({ format, number, onOpenTable, session }) => {
  const translate = useTranslate()
  const rounds = session.tables.reduce(
    (sum, table) => sum + table.rounds.length,
    0
  )
  const isOwn = session.tables.some((table) => table.isOwn)

  return (
    <article className='session'>
      <header>
        <div className='session-who'>
          <DeviceName number={number} session={session} />
          {isOwn && (
            <span className='pill'>{translate('admin.sessions.mine')}</span>
          )}
          <span className='aside'>
            {translate('admin.sessions.span', {
              from: `${format.date(session.openedAt)}, ${format.clock(session.openedAt)}`,
              to: format.clock(session.playedUntil)
            })}
          </span>
        </div>
        <p className='session-sum'>
          <span>
            {translate('admin.sessions.tables', {
              count: session.tables.length
            })}
          </span>
          <span>{translate('admin.sessions.rounds', { count: rounds })}</span>
          <span>
            {translate('admin.sessions.seats', {
              count: peakSeatsOf(session.tables)
            })}
          </span>
        </p>
      </header>
      <SessionClock format={format} session={session} />
      <table className='admin-table session-tables'>
        <thead>
          <tr>
            <th scope='col'>{translate('admin.sessions.opened')}</th>
            <th className='num' scope='col'>
              {translate('admin.past.length')}
            </th>
            <th className='num' scope='col'>
              {translate('admin.past.rounds')}
            </th>
            <th className='num' scope='col'>
              {translate('admin.past.seats')}
            </th>
            <th className='wide-only' scope='col'>
              {translate('admin.past.wall')}
            </th>
            <th className='wide-only' scope='col'>
              {translate('admin.past.games')}
            </th>
            <th scope='col'>{translate('admin.past.ending')}</th>
          </tr>
        </thead>
        <tbody>
          {session.tables.toReversed().map((table) => (
            <tr key={table.tableId}>
              <th scope='row'>
                <Button
                  aria-label={translate('admin.sessions.open', {
                    time: format.clock(table.openedAt)
                  })}
                  onPress={() => {
                    onOpenTable(table.tableId)
                  }}
                  size='small'
                  variant='underlined'
                >
                  {format.clock(table.openedAt)}
                </Button>
              </th>
              <td className='num'>{format.length(minutesOf(table))}</td>
              <td className='num'>{table.rounds.length}</td>
              <td className='num'>{table.peakSeats}</td>
              <td className='wide-only'>
                {table.hadWall ? translate('admin.past.yes') : '—'}
              </td>
              <td className='wide-only'>
                <GameMarks format={format} tables={[table]} />
              </td>
              <td>
                <EndingPill ending={table.ending} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </article>
  )
}

/**
 * Who played, and when: the tables of the period grouped by the device that
 * opened them, each session on a clock above its tables. A table opened and
 * left with no round played is counted, not listed.
 */
export const SessionsView: React.FC<{
  onOpenTable: (tableId: string) => void
  tables: AdminTablesResponse
}> = ({ onOpenTable, tables }) => {
  const translate = useTranslate()
  const format = useAdminFormat()
  const played = tables.tables.filter((table) => table.rounds.length > 0)
  const empty = tables.tables.length - played.length
  const sessions = sessionsOf(played)
  const numbers = consoleNumbersOf(played)
  const rounds = played.reduce((sum, table) => sum + table.rounds.length, 0)

  return (
    <>
      <dl className='statement'>
        <StatementCell
          label={translate('admin.sessions.statement.sessions')}
          tip={translate('admin.sessions.statement.sessionsTip')}
        >
          <span className='figure'>{format.count(sessions.length)}</span>
          <span className='aside'>
            {translate('admin.sessions.consoles', { count: numbers.size })}
          </span>
        </StatementCell>
        <StatementCell
          label={translate('admin.statement.tables.label')}
          tip={translate('admin.sessions.statement.tablesTip')}
        >
          <span className='figure'>{format.count(played.length)}</span>
        </StatementCell>
        <StatementCell
          label={translate('admin.statement.rounds.label')}
          tip={translate('admin.sessions.statement.roundsTip')}
        >
          <span className='figure'>{format.count(rounds)}</span>
        </StatementCell>
        <StatementCell
          label={translate('admin.sessions.statement.seats')}
          tip={translate('admin.sessions.statement.seatsTip')}
        >
          <span className='figure'>{peakSeatsOf(played)}</span>
        </StatementCell>
        <StatementCell
          label={translate('admin.sessions.statement.games')}
          tip={translate('admin.sessions.statement.gamesTip')}
        >
          <span className='figure'>{gameCountsOf(played).length}</span>
        </StatementCell>
      </dl>
      <section className='admin-sheet'>
        <header className='sheet-head'>
          <h2>{translate('admin.sessions.title')}</h2>
        </header>
        {sessions.length === 0 ? (
          <p className='admin-empty'>{translate('admin.sessions.empty')}</p>
        ) : (
          sessions.map((session) => (
            <SessionArticle
              format={format}
              key={session.tables[0]?.tableId}
              number={
                session.console === null
                  ? undefined
                  : numbers.get(session.console.id)
              }
              onOpenTable={onOpenTable}
              session={session}
            />
          ))
        )}
        {empty > 0 && (
          <p className='aside'>
            {translate('admin.sessions.emptyTables', { count: empty })}
          </p>
        )}
      </section>
    </>
  )
}
