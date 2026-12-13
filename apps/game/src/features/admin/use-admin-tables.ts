import { useEffect, useState } from 'react'

import type { AdminTablesResponse } from '@melee/protocol/admin'

import { fetchAdminTables } from '@/infrastructure/api/melee-api'
import { nowMs } from '@/infrastructure/clock'

import { DAY_MS, PERIOD_DAYS, type StatsPeriod } from './use-admin-stats'

export type TablesState =
  | { status: 'loading'; tables: AdminTablesResponse | null }
  | { status: 'ready'; tables: AdminTablesResponse }
  | { status: 'unreachable'; tables: AdminTablesResponse | null }

/**
 * The tables closed in the period, each with its rounds. A change of period or
 * filter aborts the read it supersedes; the last list stays drawn until the
 * new one lands.
 */
export const useAdminTables = ({
  adminKey,
  onRefused,
  period,
  withOwn
}: {
  adminKey: string
  onRefused: () => void
  period: StatsPeriod
  withOwn: boolean
}): TablesState => {
  const [state, setState] = useState<TablesState>({
    status: 'loading',
    tables: null
  })

  useEffect(() => {
    const controller = new AbortController()
    const to = nowMs()

    setState((before) => ({ status: 'loading', tables: before.tables }))

    void fetchAdminTables({
      adminKey,
      from: to - PERIOD_DAYS[period] * DAY_MS,
      signal: controller.signal,
      to,
      withOwn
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
          ? { status: 'ready', tables: answer.data }
          : { status: 'unreachable', tables: before.tables }
      )
    })

    return () => {
      controller.abort()
    }
  }, [adminKey, onRefused, period, withOwn])

  return state
}
