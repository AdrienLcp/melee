import type React from 'react'
import { useState } from 'react'

import type { AdminStatsResponse } from '@melee/protocol/admin'
import { gameKindSchema } from '@melee/protocol/game'

import { Button } from '@/presentation/components/button'
import { SpineMark } from '@/presentation/components/spine-mark'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import { useAdminFormat } from './admin-format'
import { StatTip } from './stat-tip'

const TABLES_SHOWN = 15

const ENDINGS = ['closed', 'abandoned', 'idle'] as const

const isEnding = (ending: string): ending is (typeof ENDINGS)[number] =>
  ENDINGS.some((each) => each === ending)

/** The tables the window closed, newest first, by when and how — never by their code. */
export const PastTables: React.FC<{ stats: AdminStatsResponse }> = ({
  stats
}) => {
  const translate = useTranslate()
  const format = useAdminFormat()
  const [isAll, setIsAll] = useState(false)
  const shown = isAll
    ? stats.recentTables
    : stats.recentTables.slice(0, TABLES_SHOWN)
  const hidden = stats.recentTables.length - TABLES_SHOWN
  const head = (key: 'ending' | 'length' | 'seats' | 'wall') => (
    <th
      className={
        key === 'ending' ? undefined : key === 'wall' ? 'num wide-only' : 'num'
      }
      scope='col'
    >
      <StatTip isLabel tip={translate(`admin.past.${key}Tip`)}>
        {translate(`admin.past.${key}`)}
      </StatTip>
    </th>
  )

  return (
    <section className='admin-sheet'>
      <header className='sheet-head'>
        <h2>{translate('admin.past.title')}</h2>
      </header>
      {shown.length === 0 ? (
        <p className='admin-empty'>{translate('admin.past.empty')}</p>
      ) : (
        <table className='admin-table'>
          <thead>
            <tr>
              <th scope='col'>{translate('admin.past.when')}</th>
              {head('length')}
              <th className='num wide-only' scope='col'>
                {translate('admin.past.rounds')}
              </th>
              {head('seats')}
              {head('wall')}
              <th className='wide-only' scope='col'>
                {translate('admin.past.games')}
              </th>
              {head('ending')}
            </tr>
          </thead>
          <tbody>
            {shown.map((table) => (
              <tr key={`${table.closedAt}-${table.rounds}-${table.peakSeats}`}>
                <th scope='row'>{format.moment(table.closedAt)}</th>
                <td className='num'>
                  {translate('admin.statement.length.minutes', {
                    n: Math.round(table.minutes)
                  })}
                </td>
                <td className='num wide-only'>{table.rounds}</td>
                <td className='num'>{table.peakSeats}</td>
                <td className='num wide-only'>
                  {table.hadWall ? translate('admin.past.yes') : '—'}
                </td>
                <td className='wide-only'>
                  <span className='games'>
                    {table.games.map((game) => {
                      const kind = gameKindSchema.safeParse(game)

                      return kind.success ? (
                        <StatTip key={game} tip={format.game(game)}>
                          <SpineMark game={kind.data} />
                        </StatTip>
                      ) : null
                    })}
                  </span>
                </td>
                <td>
                  <span className='pill' data-ending={table.ending}>
                    {isEnding(table.ending)
                      ? translate(`admin.past.endings.${table.ending}`)
                      : table.ending}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {hidden > 0 && (
        <Button
          className='more'
          onPress={() => {
            setIsAll((was) => !was)
          }}
          variant='underlined'
        >
          {isAll
            ? translate('admin.past.fewer')
            : translate('admin.past.more', { count: hidden })}
        </Button>
      )}
    </section>
  )
}
