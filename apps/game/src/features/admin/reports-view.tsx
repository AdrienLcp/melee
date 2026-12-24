import type React from 'react'
import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { ToggleButton } from 'react-aria-components'

import type {
  AdminReportSummary,
  AdminReportsQuery
} from '@melee/protocol/admin'
import {
  BUG_REPORT_KIND,
  clientReportKinds,
  reportBrowsers,
  serverReportKinds
} from '@melee/protocol/http'

import { fetchAdminReports } from '@/infrastructure/api/melee-api'
import { nowMs } from '@/infrastructure/clock'
import { Button } from '@/presentation/components/button'
import { NoticeCard } from '@/presentation/components/notice-card'
import { SegmentedControl } from '@/presentation/components/segmented-control'
import { Select, type SelectOption } from '@/presentation/components/select'
import { TextField } from '@/presentation/components/text-field'
import { useLeavingRows } from '@/presentation/components/use-leaving-rows'
import { useLeavingValue } from '@/presentation/components/use-leaving-value'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import { AdminRowsSkeleton } from './admin-skeleton'
import { timeAgo } from './admin-time'
import { ReportDetail } from './report-detail'
import { Unreachable } from './unreachable'

const KINDS = [...clientReportKinds, BUG_REPORT_KIND, ...serverReportKinds]

const ANY = '__any'

const optionsOf = (
  anyLabel: string,
  values: readonly string[]
): SelectOption[] => [
  { id: ANY, label: anyLabel },
  ...values.map((value) => ({ id: value, label: value }))
]

const pickedOf = (key: React.Key | null): string | undefined =>
  key === ANY || key === null ? undefined : String(key)

const WINDOW_MS = {
  day: 86_400_000,
  hour: 3_600_000,
  month: 30 * 86_400_000,
  week: 7 * 86_400_000
} as const

type ReportWindow = keyof typeof WINDOW_MS

type Filters = Pick<
  Partial<AdminReportsQuery>,
  'browser' | 'build' | 'game' | 'kind' | 'room'
> & { since: ReportWindow }

type Listed = { nextBefore: number | null; reports: AdminReportSummary[] }

const isWindow = (value: string): value is ReportWindow => value in WINDOW_MS

const asKind = (value: string | undefined) =>
  KINDS.find((kind) => kind === value)

const asBrowser = (value: string | undefined) =>
  reportBrowsers.find((browser) => browser === value)

/** A key pressed while typing belongs to the field, never to the list. */
const isTyping = (target: EventTarget | null): boolean =>
  target instanceof HTMLElement &&
  (target.isContentEditable ||
    ['INPUT', 'SELECT', 'TEXTAREA'].includes(target.tagName))

const queryOf = ({ since, ...filters }: Filters, now: number) => ({
  ...filters,
  from: now - WINDOW_MS[since]
})

/**
 * The reports kept, newest first, narrowed by its filters, one opened beside
 * the list. A queue to empty: J and K step through it, Delete erases the one
 * opened and opens the next, Escape closes it.
 */
export const ReportsView: React.FC<{
  /** The key the server accepted. */
  adminKey: string
  /** The report a mail's link opened the console on, opened at once. */
  linkedReportId: number | null
  /** A report erased on the server, for the rail's count. */
  onDeleted: (id: number) => void
  /** Called once the server stops accepting it. */
  onRefused: () => void
}> = ({ adminKey, linkedReportId, onDeleted, onRefused }) => {
  const translate = useTranslate()
  const [filters, setFilters] = useState<Filters>({ since: 'week' })
  const [listed, setListed] = useState<Listed | null>(null)
  const [isUnreachable, setIsUnreachable] = useState(false)
  const [openedId, setOpenedId] = useState(linkedReportId)
  const [listedAt, setListedAt] = useState(0)
  const olderRequest = useRef<AbortController | null>(null)
  const rowList = useRef<HTMLUListElement>(null)
  const opened = useLeavingValue(openedId)

  useEffect(() => {
    const controller = new AbortController()
    const now = nowMs()

    const load = async () => {
      const page = await fetchAdminReports({
        adminKey,
        query: queryOf(filters, now),
        signal: controller.signal
      })

      if (controller.signal.aborted) {
        return
      }

      if (page.status === 'failure') {
        if (page.error === 'rejected') onRefused()
        else setIsUnreachable(true)
        return
      }

      setIsUnreachable(false)
      setListedAt(now)
      setListed(page.data)
    }

    void load()

    return () => {
      controller.abort()
    }
  }, [adminKey, filters, onRefused])

  useEffect(
    () => () => {
      olderRequest.current?.abort()
    },
    []
  )

  const loadOlder = async () => {
    if (listed?.nextBefore == null) return

    olderRequest.current?.abort()
    const controller = new AbortController()
    olderRequest.current = controller

    const page = await fetchAdminReports({
      adminKey,
      query: { ...queryOf(filters, listedAt), before: listed.nextBefore },
      signal: controller.signal
    })

    if (page.status === 'success') {
      setListed({
        nextBefore: page.data.nextBefore,
        reports: [...listed.reports, ...page.data.reports]
      })
    }
  }

  const listedIds = listed?.reports.map((report) => report.id) ?? []

  const step = (by: 1 | -1) => {
    const at = openedId === null ? -1 : listedIds.indexOf(openedId)
    const next = listedIds[openedId === null ? 0 : at + by]

    if (next !== undefined) setOpenedId(next)
  }

  const letGo = (deletedId: number) => {
    const at = listedIds.indexOf(deletedId)

    setOpenedId(listedIds[at + 1] ?? listedIds[at - 1] ?? null)
    setListed(
      (current) =>
        current && {
          ...current,
          reports: current.reports.filter((report) => report.id !== deletedId)
        }
    )
    onDeleted(deletedId)
  }

  const onKey = useEffectEvent((event: KeyboardEvent) => {
    if (
      event.ctrlKey ||
      event.metaKey ||
      event.altKey ||
      isTyping(event.target)
    )
      return

    if (event.key === 'j') step(1)
    else if (event.key === 'k') step(-1)
    else if (event.key === 'Escape' && openedId !== null) setOpenedId(null)
  })

  useEffect(() => {
    rowList.current
      ?.querySelector('[data-selected]')
      ?.scrollIntoView({ block: 'nearest' })
  }, [openedId])

  useEffect(() => {
    addEventListener('keydown', onKey)

    return () => {
      removeEventListener('keydown', onKey)
    }
  }, [])

  const drawn = useLeavingRows({
    exitAnimation: 'row-closes',
    rows: (listed?.reports ?? []).map((report) => ({
      ...report,
      id: String(report.id),
      reportId: report.id
    }))
  })
  const isEmpty = listed !== null && listed.reports.length === 0

  const narrow = (change: Partial<Filters>) => {
    setOpenedId(null)
    setFilters({ ...filters, ...change })
  }

  return (
    <div
      className='reports-view'
      data-opened={opened.drawn !== null || undefined}
    >
      <div className='report-filters'>
        <Select
          label={translate('admin.reports.filters.kind')}
          onSelectionChange={(kind) => narrow({ kind: asKind(pickedOf(kind)) })}
          options={optionsOf(translate('admin.reports.any'), KINDS)}
          selectedKey={filters.kind ?? ANY}
        />
        <Select
          label={translate('admin.reports.filters.browser')}
          onSelectionChange={(browser) =>
            narrow({ browser: asBrowser(pickedOf(browser)) })
          }
          options={optionsOf(translate('admin.reports.any'), reportBrowsers)}
          selectedKey={filters.browser ?? ANY}
        />
        {(['game', 'build', 'room'] as const).map((field) => (
          <TextField
            autoCapitalize={field === 'room' ? 'characters' : 'off'}
            key={field}
            label={translate(`admin.reports.filters.${field}`)}
            onChange={(value) => narrow({ [field]: value.trim() || undefined })}
            value={filters[field] ?? ''}
          />
        ))}
        <SegmentedControl
          label={translate('admin.reports.filters.since')}
          onChange={(since) => {
            if (isWindow(since)) narrow({ since })
          }}
          options={(['hour', 'day', 'week', 'month'] as const).map((value) => ({
            label: translate(`admin.reports.windows.${value}`),
            value
          }))}
          value={filters.since}
        />
      </div>
      <div className='report-list'>
        {listed === null ? (
          isUnreachable ? (
            <Unreachable
              onRetry={() => {
                setIsUnreachable(false)
                setFilters({ ...filters })
              }}
            />
          ) : (
            <AdminRowsSkeleton
              isRoomList={false}
              label={translate('admin.views.reports')}
            />
          )
        ) : (
          <>
            <div
              className='fold'
              data-open={isEmpty || undefined}
              inert={!isEmpty}
            >
              <div>
                <NoticeCard
                  detail={translate('admin.reports.emptyDetail')}
                  title={translate('admin.reports.empty')}
                />
              </div>
            </div>
            <ul className='admin-rows' ref={rowList}>
              {drawn.rows.map((report) => {
                const ago = timeAgo({
                  at: report.receivedAt,
                  now: listedAt
                })

                return (
                  <li
                    className='admin-slot'
                    data-arriving={report.isArriving || undefined}
                    data-leaving={report.isLeaving || undefined}
                    key={report.id}
                    onAnimationEnd={
                      report.isLeaving ? drawn.endExitOf(report.id) : undefined
                    }
                  >
                    <ToggleButton
                      className='admin-row report-row'
                      isSelected={report.reportId === openedId}
                      onChange={(isOpened) => {
                        setOpenedId(isOpened ? report.reportId : null)
                      }}
                    >
                      <span className='row-title'>
                        {report.kind}
                        {report.code !== null && (
                          <span className='row-tag'>{report.code}</span>
                        )}
                      </span>
                      <span className='row-message'>
                        {report.errorMessage ??
                          translate('admin.reports.noMessage')}
                      </span>
                      <span className='row-facts'>
                        {[
                          translate(ago.key, { when: ago.when }),
                          report.browserName === null
                            ? null
                            : `${report.browserName} ${report.browserVersion ?? ''}`.trim(),
                          report.role,
                          report.game,
                          report.roomCode
                        ]
                          .filter((fact) => fact !== null)
                          .join(' · ')}
                      </span>
                    </ToggleButton>
                  </li>
                )
              })}
            </ul>
            {listed.nextBefore !== null && (
              <Button onPress={loadOlder} size='small' variant='outlined'>
                {translate('admin.reports.more')}
              </Button>
            )}
          </>
        )}
      </div>
      {opened.drawn !== null && (
        <ReportDetail
          adminKey={adminKey}
          id={opened.drawn}
          isLeaving={opened.isLeaving}
          onAnimationEnd={opened.onAnimationEnd}
          onClose={() => {
            setOpenedId(null)
          }}
          onDeleted={letGo}
        />
      )}
    </div>
  )
}
