import { useCallback, useEffect, useState } from 'react'

import {
  ADMIN_REPORTS_PAGE_MAX,
  type AdminReportsResponse
} from '@melee/protocol/admin'

import { fetchAdminReports } from '@/infrastructure/api/melee-api'
import { nowMs } from '@/infrastructure/clock'

import { DAY_MS } from './use-admin-ledger'

/**
 * The reports of the last day, which the rail counts and the search reads;
 * `null` until they land. `refresh` reads them again, as the reports view reads
 * its list; `forget` drops those erased from it, so the count falls with it.
 */
export const useRecentReports = ({
  adminKey
}: {
  adminKey: string
}): {
  forget: (ids: ReadonlySet<number>) => void
  recent: AdminReportsResponse | null
  refresh: () => void
} => {
  const [recent, setRecent] = useState<AdminReportsResponse | null>(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    void fetchAdminReports({
      adminKey,
      query: { from: nowMs() - DAY_MS, limit: ADMIN_REPORTS_PAGE_MAX },
      signal: controller.signal
    }).then((reports) => {
      if (!controller.signal.aborted && reports.status === 'success') {
        setRecent(reports.data)
      }
    })

    return () => {
      controller.abort()
    }
  }, [adminKey, attempt])

  const forget = (ids: ReadonlySet<number>) => {
    setRecent(
      (current) =>
        current && {
          ...current,
          reports: current.reports.filter((report) => !ids.has(report.id))
        }
    )
  }

  const refresh = useCallback(() => {
    setAttempt((count) => count + 1)
  }, [])

  return { forget, recent, refresh }
}
