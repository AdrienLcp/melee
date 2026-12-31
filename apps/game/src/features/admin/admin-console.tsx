import type React from 'react'
import { useState } from 'react'
import { Tab, TabList, TabPanel, TabPanels, Tabs } from 'react-aria-components'
import { flushSync } from 'react-dom'

import { replaceScreen } from '@/infrastructure/browser'
import { useLinkedReportId } from '@/infrastructure/router/navigation'
import {
  FaultIcon,
  ReviewIcon,
  StatsIcon,
  TableIcon
} from '@/presentation/components/icons'
import { SegmentedControl } from '@/presentation/components/segmented-control'
import { Switch } from '@/presentation/components/switch'
import { useLastShown } from '@/presentation/components/use-last-shown'
import { VisuallyHidden } from '@/presentation/components/visually-hidden'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import { ActivityView } from './activity-view'
import { useAdminFormat } from './admin-format'
import { consoleNumbersOf } from './admin-sessions'
import { AdminSheetSkeleton } from './admin-skeleton'
import { type AdminView, isAdminView } from './admin-views'
import { ContentsView } from './contents-view'
import { LiveRoomsView } from './live-rooms-view'
import { OwnDeviceSwitch } from './own-device-switch'
import { ReportsView } from './reports-view'
import { RoundSheet } from './round-sheet'
import { SessionsView } from './sessions-view'
import { StatTip } from './stat-tip'
import { type SearchEntry, StatsSearch } from './stats-search'
import { TableSheet } from './table-sheet'
import { Unreachable } from './unreachable'
import {
  DAY_MS,
  isStatsPeriod,
  type StatsPeriod,
  useAdminStats
} from './use-admin-stats'
import { useAdminTables } from './use-admin-tables'
import { useRecentReports } from './use-recent-reports'

import './admin-console.sass'

/** The table the sessions opened, and the round that table opened, if any. */
type Opened = { roundId: string | null; tableId: string }

const VIEW_ICONS = {
  activity: StatsIcon,
  contents: ReviewIcon,
  reports: FaultIcon,
  sessions: TableIcon
} as const satisfies Record<AdminView, React.FC>

/**
 * The back office once its key is accepted: a band down the side naming the
 * four views, the search and the period over them, and every figure set
 * against the period before it. The sessions open on a table, and a table on
 * one of its rounds, inside their own view.
 */
export const AdminConsole: React.FC<{
  /** The key the server accepted. */
  adminKey: string
  /** Called once the server stops accepting it. */
  onRefused: () => void
}> = ({ adminKey, onRefused }) => {
  const translate = useTranslate()
  const format = useAdminFormat()
  const linkedInAddress = useLinkedReportId()
  const [linkedReportId, setLinkedReportId] = useState(linkedInAddress)
  const [view, setView] = useState<AdminView>(
    linkedInAddress === null ? 'sessions' : 'reports'
  )
  const [opened, setOpened] = useState<Opened | null>(null)
  const [period, setPeriod] = useState<StatsPeriod>('week')
  const [withOwn, setWithOwn] = useState(false)
  const { stats, unflag } = useAdminStats({
    adminKey,
    onRefused,
    period,
    withOwn
  })
  const tables = useAdminTables({ adminKey, onRefused, period, withOwn })
  const consoleNumbers = consoleNumbersOf(
    (tables.tables?.tables ?? []).filter((table) => table.rounds.length > 0)
  )
  const { forget: forgetReport, recent } = useRecentReports({ adminKey })
  const open = (next: Opened | null) => {
    replaceScreen(() => {
      flushSync(() => {
        setOpened(next)
      })
    })
  }
  const openedTable =
    opened === null
      ? undefined
      : tables.tables?.tables.find(({ tableId }) => tableId === opened.tableId)
  const current = stats.reading?.current ?? null
  const hidden =
    current !== null &&
    !withOwn &&
    current.hidden.rounds + current.hidden.tables > 0
      ? current.hidden
      : null
  const shownHidden = useLastShown(hidden)
  const reportCount = recent?.reports.length ?? 0

  const entries: SearchEntry[] = [
    ...(current?.byQuestion ?? []).map((question) => ({
      group: 'contents' as const,
      id: `question-${question.game}-${question.contentId}`,
      label:
        question.label === null
          ? (question.caption ?? question.contentId)
          : format.text(question.label.prompt),
      meta: format.game(question.game),
      view: 'contents' as const
    })),
    ...(current?.byGame ?? []).map((game) => ({
      group: 'games' as const,
      id: `game-${game.game}`,
      label: format.game(game.game),
      meta: translate('admin.search.rounds', { count: game.rounds }),
      view: 'activity' as const
    })),
    ...(recent?.reports ?? []).map((report) => ({
      group: 'reports' as const,
      id: `report-${report.id}`,
      label: report.errorMessage ?? report.kind,
      meta: report.roomCode ?? report.kind,
      view: 'reports' as const
    }))
  ]

  const statsOr = (draw: () => React.ReactNode) => {
    if (stats.reading !== null) {
      return draw()
    }

    return stats.status === 'unreachable' ? (
      <Unreachable />
    ) : (
      <AdminSheetSkeleton label={translate('admin.nav.activity')} />
    )
  }

  return (
    <Tabs
      className='admin-console'
      onSelectionChange={(key) => {
        if (isAdminView(key)) {
          setView(key)
          setLinkedReportId(null)
        }
      }}
      orientation='vertical'
      selectedKey={view}
    >
      <aside className='admin-rail'>
        <p className='admin-brand'>{translate('admin.title')}</p>
        <TabList
          aria-label={translate('admin.nav.label')}
          className='admin-tabs'
        >
          {(['sessions', 'activity', 'contents', 'reports'] as const).map(
            (id) => {
              const Icon = VIEW_ICONS[id]

              return (
                <Tab className='admin-tab' id={id} key={id}>
                  <Icon />
                  {translate(`admin.nav.${id}`)}
                  {id === 'reports' && reportCount > 0 && (
                    <>
                      <span aria-hidden className='count'>
                        {recent?.nextBefore === null
                          ? reportCount
                          : `${reportCount}+`}
                      </span>
                      <VisuallyHidden>
                        {translate('admin.nav.reportsCount', {
                          count: reportCount
                        })}
                      </VisuallyHidden>
                    </>
                  )}
                </Tab>
              )
            }
          )}
        </TabList>
        <div className='admin-rail-foot'>
          <OwnDeviceSwitch />
        </div>
      </aside>
      <div className='admin-body'>
        <div className='admin-bar'>
          <StatsSearch entries={entries} onOpen={setView} />
          {view !== 'reports' && (
            <>
              <SegmentedControl
                label={translate('admin.period.label')}
                onChange={(next) => {
                  if (isStatsPeriod(next)) {
                    setPeriod(next)
                  }
                }}
                options={[
                  { label: translate('admin.period.week'), value: 'week' },
                  { label: translate('admin.period.month'), value: 'month' },
                  { label: translate('admin.period.year'), value: 'year' }
                ]}
                value={period}
              />
              {current !== null && (
                <span
                  className='admin-span'
                  data-loading={stats.status === 'loading' || undefined}
                >
                  {format.day(current.from)} – {format.day(current.to - DAY_MS)}
                </span>
              )}
              <span className='own-filter'>
                <Switch
                  isSelected={!withOwn}
                  label={translate('admin.withoutOwn.label')}
                  onChange={(isWithout) => {
                    setWithOwn(!isWithout)
                  }}
                />
                {shownHidden !== null && (
                  <span
                    className='hidden-count'
                    data-open={hidden !== null || undefined}
                    inert={hidden === null}
                  >
                    <StatTip
                      tip={translate('admin.withoutOwn.tip', {
                        rounds: shownHidden.rounds,
                        tables: shownHidden.tables
                      })}
                    >
                      {translate('admin.withoutOwn.hidden', {
                        count: shownHidden.rounds
                      })}
                    </StatTip>
                  </span>
                )}
              </span>
            </>
          )}
        </div>
        <TabPanels className='admin-panels'>
          <TabPanel className='admin-panel' id='sessions'>
            {opened === null || openedTable === undefined ? (
              <>
                <section className='admin-sheet'>
                  <header className='sheet-head'>
                    <h2>{translate('admin.live.title')}</h2>
                  </header>
                  <LiveRoomsView
                    adminKey={adminKey}
                    consoleNumbers={consoleNumbers}
                    onRefused={onRefused}
                  />
                </section>
                {tables.tables === null ? (
                  tables.status === 'unreachable' ? (
                    <Unreachable />
                  ) : (
                    <AdminSheetSkeleton
                      label={translate('admin.nav.sessions')}
                    />
                  )
                ) : (
                  <SessionsView
                    onOpenTable={(tableId) => {
                      open({ roundId: null, tableId })
                    }}
                    tables={tables.tables}
                  />
                )}
              </>
            ) : opened.roundId === null ? (
              <TableSheet
                consoleNumber={
                  openedTable.console === null
                    ? undefined
                    : consoleNumbers.get(openedTable.console.id)
                }
                onBack={() => {
                  open(null)
                }}
                onOpenRound={(roundId) => {
                  open({ roundId, tableId: openedTable.tableId })
                }}
                table={openedTable}
              />
            ) : (
              <RoundSheet
                onBack={() => {
                  open({ roundId: null, tableId: openedTable.tableId })
                }}
                onBackToSessions={() => {
                  open(null)
                }}
                onOpenRound={(roundId) => {
                  open({ roundId, tableId: openedTable.tableId })
                }}
                roundId={opened.roundId}
                table={openedTable}
                tables={tables.tables?.tables ?? []}
              />
            )}
          </TabPanel>
          <TabPanel className='admin-panel' id='activity'>
            {statsOr(() =>
              stats.reading === null ? null : (
                <ActivityView period={period} reading={stats.reading} />
              )
            )}
          </TabPanel>
          <TabPanel className='admin-panel' id='contents'>
            {statsOr(() =>
              current === null ? null : (
                <ContentsView
                  adminKey={adminKey}
                  onUnflagged={unflag}
                  stats={current}
                />
              )
            )}
          </TabPanel>
          <TabPanel className='admin-panel' id='reports'>
            <ReportsView
              adminKey={adminKey}
              linkedReportId={linkedReportId}
              onDeleted={forgetReport}
              onRefused={onRefused}
            />
          </TabPanel>
        </TabPanels>
      </div>
    </Tabs>
  )
}
