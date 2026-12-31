import type React from 'react'
import { useEffect, useEffectEvent, useRef, useState } from 'react'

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
import {
  useAddressParams,
  useParamsInAddress
} from '@/infrastructure/router/navigation'
import { Button } from '@/presentation/components/button'
import { NoticeCard } from '@/presentation/components/notice-card'
import { SegmentedControl } from '@/presentation/components/segmented-control'
import { Select, type SelectOption } from '@/presentation/components/select'
import { TextField } from '@/presentation/components/text-field'
import { useLeavingRows } from '@/presentation/components/use-leaving-rows'
import { useLeavingValue } from '@/presentation/components/use-leaving-value'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import { AdminRowsSkeleton } from './admin-skeleton'
import { ReportDetail } from './report-detail'
import { ReportFaultRow, ReportRow } from './report-fault-row'
import { faultsOf, type ReportFault } from './report-faults'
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

const isWindow = (value: string): value is ReportWindow =>
  Object.hasOwn(WINDOW_MS, value)

const asKind = (value: string | undefined) =>
  KINDS.find((kind) => kind === value)

const asBrowser = (value: string | undefined) =>
  reportBrowsers.find((browser) => browser === value)

/** A key pressed while typing belongs to the field, never to the list. */
const isTyping = (target: EventTarget | null): boolean =>
  target instanceof HTMLElement &&
  (target.isContentEditable ||
    ['INPUT', 'SELECT', 'TEXTAREA'].includes(target.tagName))

const DEFAULT_WINDOW: ReportWindow = 'week'

/** The filters an address carries, what it misspells left out. */
const filtersIn = (params: URLSearchParams): Filters => {
  const since = params.get('since')

  return {
    browser: asBrowser(params.get('browser') ?? undefined),
    build: params.get('build') ?? undefined,
    game: params.get('game') ?? undefined,
    kind: asKind(params.get('kind') ?? undefined),
    room: params.get('room') ?? undefined,
    since: since !== null && isWindow(since) ? since : DEFAULT_WINDOW
  }
}

const queryOf = ({ since, ...filters }: Filters, now: number) => ({
  ...filters,
  from: now - WINDOW_MS[since]
})

/**
 * The reports kept, gathered by fault, the last heard from first, narrowed by
 * its filters, one opened beside the list. A queue to empty: J and K step
 * through it, Delete erases the one opened and opens the next, Escape closes
 * it. A step into a folded fault unfolds it.
 */
export const ReportsView: React.FC<{
  /** The key the server accepted. */
  adminKey: string
  /** Reports erased on the server, for the rail's count. */
  onDeleted: (ids: ReadonlySet<number>) => void
  /** The list was read again, so the rail's count is too. */
  onListed: () => void
  /** Opens a report by its address, or closes it; `replace` leaves no step behind to go back to. */
  onOpen: (id: number | null, options?: { replace?: boolean }) => void
  /** Called once the server stops accepting it. */
  onRefused: () => void
  /** The report the address names. */
  openedId: number | null
}> = ({ adminKey, onDeleted, onListed, onOpen, onRefused, openedId }) => {
  const translate = useTranslate()
  const params = useAddressParams()
  const [filters, setFilters] = useState(() => filtersIn(params))
  const [listed, setListed] = useState<Listed | null>(null)
  const [isUnreachable, setIsUnreachable] = useState(false)
  const [listedAt, setListedAt] = useState(0)
  /** The faults somebody unfolded or folded back, by id; one never touched is absent. */
  const [unfolded, setUnfolded] = useState<ReadonlyMap<string, boolean>>(
    new Map()
  )
  const olderRequest = useRef<AbortController | null>(null)
  const rowList = useRef<HTMLUListElement>(null)
  const opened = useLeavingValue(openedId)
  /** Read once an erasure answers, by when another report may be open, or another view. */
  const openedNow = useRef<number | null>(null)

  useParamsInAddress({
    browser: filters.browser,
    build: filters.build,
    game: filters.game,
    kind: filters.kind,
    room: filters.room,
    since: filters.since === DEFAULT_WINDOW ? undefined : filters.since
  })

  useEffect(() => {
    openedNow.current = openedId

    return () => {
      openedNow.current = null
    }
  }, [openedId])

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
      onListed()
    }

    void load()

    return () => {
      controller.abort()
    }
  }, [adminKey, filters, onListed, onRefused])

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

  const faults = faultsOf(listed?.reports ?? [])
  const listedIds = faults.flatMap((fault) =>
    fault.reports.map((report) => report.id)
  )

  // A fault once unfolded stays one down to its last report, rather than
  // turning into a plain row under the press that erased the one before.
  const isGathered = (fault: ReportFault): boolean =>
    fault.reports.length > 1 || unfolded.has(fault.id)

  const isUnfolded = (fault: ReportFault): boolean =>
    unfolded.get(fault.id) ??
    fault.reports.some((report) => report.id === openedId)

  const fold = (fault: ReportFault, isExpanded: boolean) => {
    setUnfolded((current) => new Map(current).set(fault.id, isExpanded))

    if (!isExpanded && fault.reports.some((report) => report.id === openedId)) {
      onOpen(null)
    }
  }

  const open = (id: number | null, options?: { replace?: boolean }) => {
    const fault = faults.find(({ reports }) =>
      reports.some((report) => report.id === id)
    )

    if (fault !== undefined && isGathered(fault)) {
      fold(fault, true)
    }

    onOpen(id, options)
  }

  const step = (by: 1 | -1) => {
    const at = openedId === null ? -1 : listedIds.indexOf(openedId)
    const next = listedIds[openedId === null ? 0 : at + by]

    if (next !== undefined) open(next, { replace: openedId !== null })
  }

  const letGo = (deletedIds: ReadonlySet<number>) => {
    const erasedId = openedNow.current

    if (erasedId !== null && deletedIds.has(erasedId)) {
      const at = listedIds.indexOf(erasedId)
      const isKept = (id: number) => !deletedIds.has(id)

      open(
        listedIds.slice(at).find(isKept) ??
          listedIds.slice(0, at).findLast(isKept) ??
          null,
        { replace: true }
      )
    }

    setListed(
      (current) =>
        current && {
          ...current,
          reports: current.reports.filter(
            (report) => !deletedIds.has(report.id)
          )
        }
    )
    onDeleted(deletedIds)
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
    else if (event.key === 'Escape' && openedId !== null) onOpen(null)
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
    rows: faults
  })
  const isEmpty = listed !== null && listed.reports.length === 0

  const narrow = (change: Partial<Filters>) => {
    onOpen(null, { replace: true })
    setUnfolded(new Map())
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
              {drawn.rows.map((fault) => {
                const [only] = fault.reports

                return (
                  <li
                    className='admin-slot'
                    data-arriving={fault.isArriving || undefined}
                    data-leaving={fault.isLeaving || undefined}
                    key={fault.id}
                    onAnimationEnd={
                      fault.isLeaving ? drawn.endExitOf(fault.id) : undefined
                    }
                  >
                    {isGathered(fault) ? (
                      <ReportFaultRow
                        adminKey={adminKey}
                        fault={fault}
                        isExpanded={isUnfolded(fault)}
                        now={listedAt}
                        onErased={letGo}
                        onExpandedChange={(isExpanded) => {
                          fold(fault, isExpanded)
                        }}
                        onOpen={open}
                        openedId={openedId}
                      />
                    ) : (
                      only !== undefined && (
                        <ReportRow
                          isOpened={only.id === openedId}
                          now={listedAt}
                          onOpenedChange={(isOpened) => {
                            open(isOpened ? only.id : null)
                          }}
                          report={only}
                        />
                      )
                    )}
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
            onOpen(null)
          }}
          onDeleted={(id) => {
            letGo(new Set([id]))
          }}
        />
      )}
    </div>
  )
}
