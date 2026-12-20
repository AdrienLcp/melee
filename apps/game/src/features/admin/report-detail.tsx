import type React from 'react'
import { useEffect, useEffectEvent, useRef, useState } from 'react'

import type { AdminReportResponse } from '@melee/protocol/admin'

import {
  deleteAdminReport,
  fetchAdminReport
} from '@/infrastructure/api/melee-api'
import { nowMs } from '@/infrastructure/clock'
import { Button } from '@/presentation/components/button'
import { CopyButton } from '@/presentation/components/copy-button'
import { ArrowIcon } from '@/presentation/components/icons'
import { VisuallyHidden } from '@/presentation/components/visually-hidden'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import { ReportDetailSkeleton } from './admin-skeleton'
import { timeAgo } from './admin-time'

type Frame = { direction: string; type: string }

const isFrame = (value: unknown): value is Frame =>
  typeof value === 'object' &&
  value !== null &&
  'direction' in value &&
  'type' in value

/** A sent report's room view and settings, read as the one blob they were on the screen. */
const WHOLE_PATHS: ReadonlySet<string> = new Set(['settings', 'view'])

/** Drawn apart: the frames, and the error or note the detail opens on. */
const DRAWN_APART: ReadonlySet<string> = new Set([
  'error.message',
  'error.name',
  'error.stack',
  'frames',
  'note'
])

/** Every leaf of the context under its dotted path, save what is drawn apart. */
const contextRows = (
  value: unknown,
  path: string
): { name: string; value: string }[] => {
  if (DRAWN_APART.has(path)) {
    return []
  }

  if (WHOLE_PATHS.has(path)) {
    return [{ name: path, value: JSON.stringify(value) }]
  }

  if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
    return Object.entries(value).flatMap(([name, child]) =>
      contextRows(child, path === '' ? name : `${path}.${name}`)
    )
  }

  return [{ name: path, value: JSON.stringify(value) }]
}

const stackOf = (context: AdminReportResponse['context']): string | null => {
  const { error } = context

  return typeof error === 'object' &&
    error !== null &&
    'stack' in error &&
    typeof error.stack === 'string'
    ? error.stack
    : null
}

const CONTEXT_GROUPS = ['where', 'device', 'versions', 'other'] as const

type ContextGroup = (typeof CONTEXT_GROUPS)[number]

const GROUP_PATHS: Record<Exclude<ContextGroup, 'other'>, readonly string[]> = {
  device: ['browser', 'viewport', 'devicePixelRatio', 'audio', 'userAgent'],
  versions: ['build', 'serverBuild'],
  where: [
    'roomCode',
    'game',
    'phase',
    'roundIndex',
    'role',
    'isSpeaker',
    'route'
  ]
}

/** The group a context field is read in: where it happened, on what, from which build. */
const groupOf = (name: string): ContextGroup => {
  const root = name.split('.')[0] ?? name

  return (
    CONTEXT_GROUPS.find(
      (group) => group !== 'other' && GROUP_PATHS[group].includes(root)
    ) ?? 'other'
  )
}

/** The person's whole note, which the list cut to fit a row. */
const noteOf = (context: AdminReportResponse['context']): string | null =>
  'note' in context && typeof context.note === 'string' && context.note !== ''
    ? context.note
    : null

/** One report opened whole: what broke and where, every field of its context by group, the frame trail and the stack. */
export const ReportDetail: React.FC<{
  adminKey: string
  id: number
  /** Playing its exit, after the list let it go. */
  isLeaving: boolean
  onAnimationEnd: React.AnimationEventHandler | undefined
  onClose: () => void
  /** The report is erased on the server: the list lets its row go. */
  onDeleted: (id: number) => void
}> = ({ adminKey, id, isLeaving, onAnimationEnd, onClose, onDeleted }) => {
  const translate = useTranslate()
  const [report, setReport] = useState<AdminReportResponse | null>(null)
  const [failedId, setFailedId] = useState<number | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [deleteFailedId, setDeleteFailedId] = useState<number | null>(null)
  const section = useRef<HTMLElement>(null)

  useEffect(() => {
    const controller = new AbortController()
    section.current?.scrollIntoView({ block: 'nearest' })
    section.current?.scrollTo({ top: 0 })

    const load = async () => {
      const found = await fetchAdminReport({
        adminKey,
        id,
        signal: controller.signal
      })

      if (controller.signal.aborted) {
        return
      }

      if (found.status === 'success') {
        setReport(found.data)
      } else if (found.error !== 'aborted') {
        setFailedId(id)
      }
    }

    void load()

    return () => {
      controller.abort()
    }
  }, [adminKey, id])

  const erase = async () => {
    setIsDeleting(true)
    const erased = await deleteAdminReport({ adminKey, id })
    setIsDeleting(false)

    if (erased.status === 'success') onDeleted(id)
    else setDeleteFailedId(id)
  }

  const isLoaded = report?.id === id

  const onKey = useEffectEvent((event: KeyboardEvent) => {
    if (
      event.key === 'Delete' &&
      isLoaded &&
      !isDeleting &&
      !(event.target instanceof HTMLInputElement)
    ) {
      void erase()
    }
  })

  useEffect(() => {
    addEventListener('keydown', onKey)

    return () => {
      removeEventListener('keydown', onKey)
    }
  }, [])

  const frames = Array.isArray(report?.context.frames)
    ? report.context.frames
        .filter(isFrame)
        .map((frame, ordinal) => ({ ...frame, ordinal }))
    : []
  const stack = report === null ? null : stackOf(report.context)
  const rows =
    report === null
      ? []
      : [
          ...contextRows(report.context, ''),
          { name: 'serverBuild', value: report.serverBuild }
        ]
  const ago =
    report === null ? null : timeAgo({ at: report.receivedAt, now: nowMs() })
  const said =
    report === null ? null : (noteOf(report.context) ?? report.errorMessage)

  return (
    <section
      aria-labelledby='report-detail-title'
      className='report-detail'
      data-leaving={isLeaving || undefined}
      onAnimationEnd={onAnimationEnd}
      ref={section}
      tabIndex={-1}
    >
      <div className='detail-actions'>
        <Button onPress={onClose} size='small' variant='underlined'>
          {translate('admin.detail.close')}
        </Button>
        <CopyButton
          isDisabled={!isLoaded}
          label='admin.detail.copyCommand'
          value={`pnpm reports show ${id}`}
        />
        <Button
          aria-keyshortcuts='Delete'
          isDisabled={!isLoaded}
          isPending={isDeleting}
          onPress={erase}
          size='small'
          variant='outlined'
        >
          {translate('admin.detail.delete')}
        </Button>
      </div>
      <div
        className='fold'
        data-open={deleteFailedId === id || undefined}
        inert={deleteFailedId !== id}
      >
        <div>
          <p className='admin-empty' role='alert'>
            {translate('admin.detail.deleteFailed')}
          </p>
        </div>
      </div>
      {failedId === id ? (
        <p className='admin-empty'>{translate('admin.detail.failed')}</p>
      ) : report === null || report.id !== id ? (
        <ReportDetailSkeleton label={translate('admin.detail.context')} />
      ) : (
        <div className='detail-body' key={report.id}>
          <header className='detail-head'>
            <h2 id='report-detail-title'>
              {report.kind}
              {report.code !== null && (
                <span className='row-tag'>{report.code}</span>
              )}
              <span className='row-tag'>#{report.id}</span>
            </h2>
            <p className='row-facts'>
              {[
                ago === null ? null : translate(ago.key, { when: ago.when }),
                report.browserName === null
                  ? null
                  : `${report.browserName} ${report.browserVersion ?? ''}`.trim(),
                report.role,
                report.game,
                report.roomCode
              ]
                .filter((fact) => fact !== null)
                .join(' · ')}
            </p>
          </header>
          {said !== null && (
            <p className='detail-message'>
              {report.errorName === null
                ? said
                : `${report.errorName}: ${said}`}
            </p>
          )}
          <div className='detail-groups'>
            {CONTEXT_GROUPS.map((group) => {
              const fields = rows.filter((row) => groupOf(row.name) === group)

              return (
                fields.length > 0 && (
                  <section className='detail-group' key={group}>
                    <h3>{translate(`admin.detail.groups.${group}`)}</h3>
                    <dl className='detail-fields'>
                      {fields.map((row) => (
                        <div key={row.name}>
                          <dt>{row.name}</dt>
                          <dd>{row.value}</dd>
                        </div>
                      ))}
                    </dl>
                  </section>
                )
              )
            })}
          </div>
          <h3>{translate('admin.detail.frames')}</h3>
          {frames.length === 0 ? (
            <p className='admin-empty'>{translate('admin.detail.noFrames')}</p>
          ) : (
            <ol className='detail-frames'>
              {frames.map((frame) => (
                <li
                  data-direction={frame.direction}
                  data-last={frame.ordinal === frames.length - 1 || undefined}
                  key={frame.ordinal}
                >
                  <ArrowIcon aria-hidden />
                  <VisuallyHidden>
                    {translate(
                      frame.direction === 'in'
                        ? 'admin.detail.received'
                        : 'admin.detail.sent'
                    )}
                  </VisuallyHidden>
                  {frame.type}
                </li>
              ))}
            </ol>
          )}
          <h3>{translate('admin.detail.stack')}</h3>
          {stack === null ? (
            <p className='admin-empty'>{translate('admin.detail.noStack')}</p>
          ) : (
            <pre className='detail-stack'>{stack}</pre>
          )}
        </div>
      )}
    </section>
  )
}
