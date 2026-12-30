import type React from 'react'
import { useState } from 'react'
import {
  Button as ReactAriaButton,
  Disclosure as ReactAriaDisclosure,
  DisclosurePanel,
  ToggleButton
} from 'react-aria-components'

import type { AdminReportSummary } from '@melee/protocol/admin'

import { deleteAdminReports } from '@/infrastructure/api/melee-api'
import { Button } from '@/presentation/components/button'
import { ChevronIcon } from '@/presentation/components/icons'
import { useLeavingRows } from '@/presentation/components/use-leaving-rows'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import { useAdminFormat } from './admin-format'
import { timeAgo } from './admin-time'
import type { ReportFault } from './report-faults'

const browserOf = ({
  browserName,
  browserVersion
}: AdminReportSummary): string | null =>
  browserName === null ? null : `${browserName} ${browserVersion ?? ''}`.trim()

const told = (values: readonly (string | null)[]): string[] => [
  ...new Set(values.filter((value) => value !== null))
]

/** A fault told once, as one row that opens its report. */
export const ReportRow: React.FC<{
  isOpened: boolean
  /** When the list was read, which its age is counted from. */
  now: number
  onOpenedChange: (isOpened: boolean) => void
  report: AdminReportSummary
}> = ({ isOpened, now, onOpenedChange, report }) => {
  const translate = useTranslate()
  const ago = timeAgo({ at: report.receivedAt, now })

  return (
    <ToggleButton
      className='admin-row report-row'
      isSelected={isOpened}
      onChange={onOpenedChange}
    >
      <span className='row-title'>
        {report.kind}
        {report.code !== null && <span className='row-tag'>{report.code}</span>}
      </span>
      <span className='row-message'>
        {report.errorMessage ?? translate('admin.reports.noMessage')}
      </span>
      <span className='row-facts'>
        {told([
          translate(ago.key, { when: ago.when }),
          browserOf(report),
          report.role,
          report.game,
          report.roomCode
        ]).join(' · ')}
      </span>
    </ToggleButton>
  )
}

/** A fault told several times: one card, unfolded on its reports and on the press that erases them together. */
export const ReportFaultRow: React.FC<{
  adminKey: string
  fault: ReportFault
  isExpanded: boolean
  /** When the list was read, which its age is counted from. */
  now: number
  onExpandedChange: (isExpanded: boolean) => void
  /** Its reports are erased on the server: the list lets them go. */
  onErased: (ids: ReadonlySet<number>) => void
  onOpen: (id: number | null) => void
  openedId: number | null
}> = ({
  adminKey,
  fault,
  isExpanded,
  now,
  onErased,
  onExpandedChange,
  onOpen,
  openedId
}) => {
  const translate = useTranslate()
  const format = useAdminFormat()
  const [isErasing, setIsErasing] = useState(false)
  const [hasFailed, setHasFailed] = useState(false)
  const { reports } = fault
  const drawn = useLeavingRows({
    exitAnimation: 'row-closes',
    rows: reports.map((report) => ({ id: String(report.id), report }))
  })
  const newest = reports[0]
  const oldest = reports.at(-1)

  if (newest === undefined || oldest === undefined) {
    return null
  }

  const ago = timeAgo({ at: newest.receivedAt, now })
  const isOneDay =
    format.date(oldest.receivedAt) === format.date(newest.receivedAt)
  const readAt = isOneDay ? format.clock : format.moment
  const tables = told(reports.map((report) => report.roomCode))

  const erase = async () => {
    const ids = reports.map((report) => report.id)

    setHasFailed(false)
    setIsErasing(true)
    const erased = await deleteAdminReports({ adminKey, ids })
    setIsErasing(false)

    if (erased.status === 'success') onErased(new Set(ids))
    else setHasFailed(true)
  }

  return (
    <ReactAriaDisclosure
      className='report-fault'
      isExpanded={isExpanded}
      onExpandedChange={onExpandedChange}
    >
      <ReactAriaButton className='fault-head' slot='trigger'>
        <span className='row-title'>
          {fault.isSilentClip
            ? translate('admin.reports.silentClip')
            : newest.kind}
          <span className='row-tag'>
            {translate('admin.reports.count', { count: reports.length })}
          </span>
        </span>
        <span className='row-message'>
          {newest.errorMessage ??
            told(reports.map((report) => report.code)).join(', ')}
        </span>
        <span className='row-facts'>
          {[
            translate(ago.key, { when: ago.when }),
            told([readAt(oldest.receivedAt), readAt(newest.receivedAt)]).join(
              ' – '
            ),
            ...told(reports.map(browserOf)),
            tables.length > 1
              ? translate('admin.reports.tables', { count: tables.length })
              : tables[0]
          ]
            .filter((fact) => fact !== undefined)
            .join(' · ')}
        </span>
        <ChevronIcon aria-hidden className='chevron' />
      </ReactAriaButton>
      <DisclosurePanel className='fault-panel'>
        <div>
          <ul className='fault-reports'>
            {drawn.rows.map(({ id, isArriving, isLeaving, report }) => (
              <li
                className='admin-slot'
                data-arriving={isArriving || undefined}
                data-leaving={isLeaving || undefined}
                key={id}
                onAnimationEnd={isLeaving ? drawn.endExitOf(id) : undefined}
              >
                <ToggleButton
                  className='fault-report'
                  isSelected={report.id === openedId}
                  onChange={(isOpened) => {
                    onOpen(isOpened ? report.id : null)
                  }}
                >
                  <span>{readAt(report.receivedAt)}</span>
                  <span>
                    {told([
                      report.kind,
                      report.code,
                      browserOf(report),
                      report.role,
                      report.game,
                      tables.length > 1 ? report.roomCode : null
                    ]).join(' · ')}
                  </span>
                </ToggleButton>
              </li>
            ))}
          </ul>
          <div className='fault-foot'>
            <Button
              isPending={isErasing}
              onPress={erase}
              size='small'
              variant='outlined'
            >
              {translate('admin.reports.erase', { count: reports.length })}
            </Button>
            <div
              className='fold'
              data-open={hasFailed || undefined}
              inert={!hasFailed}
            >
              <div>
                <p className='admin-empty' role='alert'>
                  {translate('admin.reports.eraseFailed')}
                </p>
              </div>
            </div>
          </div>
        </div>
      </DisclosurePanel>
    </ReactAriaDisclosure>
  )
}
