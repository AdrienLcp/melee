import type React from 'react'
import { useState } from 'react'
import { Tab, TabList, TabPanel, TabPanels, Tabs } from 'react-aria-components'

import {
  useAddressParams,
  useParamsInAddress
} from '@/infrastructure/router/navigation'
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
import { reportIdOf } from './admin-place'
import { consoleNumbersOf } from './admin-sessions'
import { AdminSheetSkeleton } from './admin-skeleton'
import { type AdminView, isAdminView } from './admin-views'
import { ContentsView } from './contents-view'
import { OwnDeviceSwitch } from './own-device-switch'
import { ReportsView } from './reports-view'
import { SessionsPanel } from './sessions-panel'
import { StatTip } from './stat-tip'
import { type SearchEntry, StatsSearch } from './stats-search'
import { Unreachable } from './unreachable'
import {
  DAY_MS,
  isStatsPeriod,
  type StatsPeriod,
  useAdminLedger
} from './use-admin-ledger'
import { useAdminPlace } from './use-admin-place'
import { useRecentReports } from './use-recent-reports'

import './admin-console.sass'

const DEFAULT_PERIOD: StatsPeriod = 'week'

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
 * one of its rounds, inside their own view. Each of those places has its own
 * address (`admin-place.ts`); the period and the filters stay as they are set
 * from one to the next, and the address follows them.
 */
export const AdminConsole: React.FC<{
  /** The key the server accepted. */
  adminKey: string
  /** Called once the server stops accepting it. */
  onRefused: () => void
}> = ({ adminKey, onRefused }) => {
  const translate = useTranslate()
  const format = useAdminFormat()
  const { go, place } = useAdminPlace()
  const { view } = place
  const params = useAddressParams()
  const [period, setPeriod] = useState<StatsPeriod>(() => {
    const asked = params.get('period')

    return asked !== null && isStatsPeriod(asked) ? asked : DEFAULT_PERIOD
  })
  const [withOwn, setWithOwn] = useState(() => params.has('own'))
  useParamsInAddress({
    own: withOwn ? '1' : undefined,
    period: period === DEFAULT_PERIOD ? undefined : period
  })
  const { reading, retry, status, unflag } = useAdminLedger({
    adminKey,
    onRefused,
    period,
    withOwn
  })
  const tables = reading?.tables ?? null
  const consoleNumbers = consoleNumbersOf(
    (tables ?? []).filter((table) => table.rounds.length > 0)
  )
  const {
    forget: forgetReport,
    recent,
    refresh: refreshRecent
  } = useRecentReports({ adminKey })
  const current = reading?.stats.current ?? null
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
      label: question.caption ?? question.contentId,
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

  const openSession = ({
    roundId,
    tableId
  }: {
    roundId: string | null
    tableId: string | null
  }) => {
    go({ itemId: tableId, roundId, view: 'sessions' })
  }

  /** What stands in for a view before its first reading. */
  const waiting = (label: string) =>
    status === 'unreachable' ? (
      <Unreachable onRetry={retry} />
    ) : (
      <AdminSheetSkeleton label={label} />
    )

  return (
    <Tabs
      className='admin-console'
      onSelectionChange={(key) => {
        if (isAdminView(key)) {
          go({ view: key })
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
          <StatsSearch
            entries={entries}
            onOpen={(next) => {
              go({ view: next })
            }}
          />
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
                  data-loading={status === 'loading' || undefined}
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
            <SessionsPanel
              adminKey={adminKey}
              consoleNumbers={consoleNumbers}
              onOpen={openSession}
              onRefused={onRefused}
              roundId={place.roundId}
              tableId={place.itemId}
              tables={tables}
              waiting={waiting(translate('admin.nav.sessions'))}
            />
          </TabPanel>
          <TabPanel className='admin-panel' id='activity'>
            {reading === null ? (
              waiting(translate('admin.nav.activity'))
            ) : (
              <ActivityView period={period} reading={reading.stats} />
            )}
          </TabPanel>
          <TabPanel className='admin-panel' id='contents'>
            {current === null ? (
              waiting(translate('admin.nav.contents'))
            ) : (
              <ContentsView
                adminKey={adminKey}
                onOpenRound={openSession}
                onUnflagged={unflag}
                stats={current}
                tables={tables ?? []}
              />
            )}
          </TabPanel>
          <TabPanel className='admin-panel' id='reports'>
            <ReportsView
              adminKey={adminKey}
              onDeleted={forgetReport}
              onListed={refreshRecent}
              onOpen={(id, options) => {
                go({ itemId: id === null ? null : String(id) }, options)
              }}
              onRefused={onRefused}
              openedId={reportIdOf(place)}
            />
          </TabPanel>
        </TabPanels>
      </div>
    </Tabs>
  )
}
