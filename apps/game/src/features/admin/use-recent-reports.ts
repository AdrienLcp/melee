import { useEffect, useState } from 'react'

import {
  ADMIN_REPORTS_PAGE_MAX,
  type AdminReportsResponse
} from '@melee/protocol/admin'

import { fetchAdminReports } from '@/infrastructure/api/melee-api'
import { nowMs } from '@/infrastructure/clock'

import { DAY_MS } from './use-admin-stats'

/**
 * The reports of the last day, which the rail counts and the search reads;
 * `null` until they land. `forget` drops one erased from the reports view, so
 * the count falls with it.
 */
export const useRecentReports = ({
  adminKey
}: {
  adminKey: string
}): {
  forget: (id: number) => void
  recent: AdminReportsResponse | null
} => {
  const [recent, setRecent] = useState<AdminReportsResponse | null>(null)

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
  }, [adminKey])

  const forget = (id: number) => {
    setRecent(
      (current) =>
        current && {
          ...current,
          reports: current.reports.filter((report) => report.id !== id)
        }
    )
  }

  return { forget, recent }
}
