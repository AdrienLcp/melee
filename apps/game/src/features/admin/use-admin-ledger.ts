import { useEffect, useState } from 'react'

import type { FlaggedContent } from '@melee/protocol/admin'

import { type LedgerStats, statsOf } from '@melee/core/ledger/stats'
import { type PlayedTable, tablesOf } from '@melee/core/ledger/tables'
import { QUIZ_BANK_SIZES } from '@melee/core/quiz/bank-sizes'

import { fetchAdminLedger, type Ledger } from '@/infrastructure/api/melee-api'
import { nowMs } from '@/infrastructure/clock'

export const DAY_MS = 86_400_000

export const statsPeriods = ['week', 'month', 'year'] as const

export type StatsPeriod = (typeof statsPeriods)[number]

export const isStatsPeriod = (value: string): value is StatsPeriod =>
  statsPeriods.some((period) => period === value)

const PERIOD_DAYS: Record<StatsPeriod, number> = {
  month: 30,
  week: 7,
  year: 365
}

/** A window and the one of the same length right before it, which every figure is set against. */
export type StatsReading = {
  current: LedgerStats
  previous: LedgerStats
}

/** The rows of a period and of the one before it, and when they were asked for. */
type LedgerReading = Ledger & { askedAt: number; span: number; to: number }

type LedgerState = {
  reading: LedgerReading | null
  status: 'loading' | 'ready' | 'unreachable'
}

const readingOf = ({
  ledger: { askedAt, rounds, span, tables, to },
  withOwn
}: {
  ledger: LedgerReading
  withOwn: boolean
}): { stats: StatsReading; tables: PlayedTable[] } => {
  const statsUpTo = (end: number) =>
    statsOf({
      banks: QUIZ_BANK_SIZES,
      from: end - span,
      rounds,
      tables,
      to: end,
      withOwn
    })

  return {
    stats: { current: statsUpTo(to), previous: statsUpTo(to - span) },
    tables: tablesOf({
      from: askedAt - span,
      rounds,
      tables,
      to: askedAt,
      withOwn
    })
  }
}

/**
 * The statistics of the period asked and of the one before it, and the tables
 * closed in it, all computed here from the ledger's rows. A change of period
 * aborts the read it supersedes, and the last reading stays drawn until the
 * new one lands. `unflag` takes the flags off contents the server cleared, so
 * they leave the list without a second read.
 */
export const useAdminLedger = ({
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
  reading: ReturnType<typeof readingOf> | null
  /** Asks again, after a read that found the server out of reach. */
  retry: () => void
  status: LedgerState['status']
  unflag: (contents: readonly FlaggedContent[]) => void
} => {
  const [{ reading, status }, setState] = useState<LedgerState>({
    reading: null,
    status: 'loading'
  })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    const askedAt = nowMs()
    // Up to the end of today, so the last column is a whole day.
    const to = askedAt - (askedAt % DAY_MS) + DAY_MS
    const span = PERIOD_DAYS[period] * DAY_MS

    setState((before) => ({ ...before, status: 'loading' }))

    void fetchAdminLedger({
      adminKey,
      from: to - 2 * span,
      signal: controller.signal,
      to
    }).then((answer) => {
      if (controller.signal.aborted) {
        return
      }

      if (answer.status === 'failure' && answer.error === 'rejected') {
        onRefused()
        return
      }

      setState((before) =>
        answer.status === 'success'
          ? { reading: { ...answer.data, askedAt, span, to }, status: 'ready' }
          : { ...before, status: 'unreachable' }
      )
    })

    return () => {
      controller.abort()
    }
  }, [adminKey, attempt, onRefused, period])

  const unflag = (contents: readonly FlaggedContent[]) => {
    setState((before) => ({
      ...before,
      reading: before.reading && {
        ...before.reading,
        rounds: before.reading.rounds.map((round) =>
          contents.some(
            ({ contentId, game }) =>
              round.contentId === contentId && round.game === game
          )
            ? { ...round, flags: 0 }
            : round
        )
      }
    }))
  }

  return {
    reading: reading && readingOf({ ledger: reading, withOwn }),
    retry: () => {
      setAttempt((count) => count + 1)
    },
    status,
    unflag
  }
}
