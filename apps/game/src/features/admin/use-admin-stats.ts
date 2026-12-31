import { useEffect, useState } from 'react'

import type { AdminStatsResponse, FlaggedContent } from '@melee/protocol/admin'

import { fetchAdminStats } from '@/infrastructure/api/melee-api'
import { nowMs } from '@/infrastructure/clock'

export const DAY_MS = 86_400_000

export const statsPeriods = ['week', 'month', 'year'] as const

export type StatsPeriod = (typeof statsPeriods)[number]

export const isStatsPeriod = (value: string): value is StatsPeriod =>
  statsPeriods.some((period) => period === value)

export const PERIOD_DAYS: Record<StatsPeriod, number> = {
  month: 30,
  week: 7,
  year: 365
}

/** A window and the one of the same length right before it, which every figure is set against. */
export type StatsReading = {
  current: AdminStatsResponse
  previous: AdminStatsResponse
}

export type StatsState =
  | { status: 'loading'; reading: StatsReading | null }
  | { status: 'ready'; reading: StatsReading }
  | { status: 'unreachable'; reading: StatsReading | null }

export const withoutFlags = (
  stats: AdminStatsResponse,
  contents: readonly FlaggedContent[]
): AdminStatsResponse => ({
  ...stats,
  byQuestion: stats.byQuestion.map((question) =>
    contents.some(
      ({ contentId, game }) =>
        question.contentId === contentId && question.game === game
    )
      ? { ...question, flags: 0 }
      : question
  )
})

/**
 * The statistics of the period asked and of the period before it. A change of
 * period or filter aborts the reads it supersedes; the last reading stays
 * drawn until the new one lands. `unflag` takes the flags off contents the
 * server cleared, so they leave the list without a second read.
 */
export const useAdminStats = ({
  adminKey,
  onRefused,
  period,
  withOwn
}: {
  adminKey: string
  onRefused: () => void
  period: StatsPeriod
  withOwn: boolean
}): {
  stats: StatsState
  unflag: (contents: readonly FlaggedContent[]) => void
} => {
  const [state, setState] = useState<StatsState>({
    reading: null,
    status: 'loading'
  })

  useEffect(() => {
    const controller = new AbortController()
    // Up to the end of today, so the last column is a whole day.
    const to = nowMs() - (nowMs() % DAY_MS) + DAY_MS
    const span = PERIOD_DAYS[period] * DAY_MS
    const read = (from: number) =>
      fetchAdminStats({
        adminKey,
        from,
        signal: controller.signal,
        to: from + span,
        withOwn
      })

    setState((before) => ({ reading: before.reading, status: 'loading' }))

    void Promise.all([read(to - span), read(to - 2 * span)]).then(
      ([current, previous]) => {
        if (controller.signal.aborted) {
          return
        }

        if (
          [current, previous].some(
            (answer) =>
              answer.status === 'failure' && answer.error === 'rejected'
          )
        ) {
          onRefused()
          return
        }

        setState((before) =>
          current.status === 'success' && previous.status === 'success'
            ? {
                reading: { current: current.data, previous: previous.data },
                status: 'ready'
              }
            : { reading: before.reading, status: 'unreachable' }
        )
      }
    )

    return () => {
      controller.abort()
    }
  }, [adminKey, onRefused, period, withOwn])

  const unflag = (contents: readonly FlaggedContent[]) => {
    setState((before) =>
      before.reading === null
        ? before
        : {
            ...before,
            reading: {
              ...before.reading,
              current: withoutFlags(before.reading.current, contents)
            }
          }
    )
  }

  return { stats: state, unflag }
}
