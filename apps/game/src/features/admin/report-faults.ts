import type { AdminReportSummary } from '@melee/protocol/admin'
import { BUG_REPORT_KIND } from '@melee/protocol/http'

/** The reports of one cause, newest first. */
export type ReportFault = {
  id: string
  isSilentClip: boolean
  reports: AdminReportSummary[]
}

/** Said twice for each silent round: by the screen, and by the server that heard it. */
const SILENT_CLIP_KINDS: ReadonlySet<string> = new Set([
  'clip-fault',
  'clip-reported'
])

const isSilentClip = ({ kind }: AdminReportSummary): boolean =>
  SILENT_CLIP_KINDS.has(kind)

const faultIdOf = (report: AdminReportSummary): string => {
  const { code, errorMessage, errorName, id, kind, roomCode } = report

  // What a person wrote is read one by one.
  if (kind === BUG_REPORT_KIND) {
    return `report:${id}`
  }

  if (isSilentClip(report)) {
    return roomCode === null ? `report:${id}` : `clip:${roomCode}`
  }

  if (errorMessage !== null) {
    return `error:${errorName ?? ''}:${errorMessage}`
  }

  return code === null ? `report:${id}` : `code:${kind}:${code}`
}

/**
 * The reports gathered by cause, the fault heard from last first: silent clips
 * by table, errors by what they say whatever the table. `reports` comes newest
 * first and only holds the pages loaded, so a fault grows with an older one.
 */
export const faultsOf = (
  reports: readonly AdminReportSummary[]
): ReportFault[] => {
  const faults = new Map<string, ReportFault>()

  for (const report of reports) {
    const id = faultIdOf(report)
    const fault = faults.get(id)

    if (fault === undefined) {
      faults.set(id, {
        id,
        isSilentClip: isSilentClip(report),
        reports: [report]
      })
    } else {
      fault.reports.push(report)
    }
  }

  return [...faults.values()]
}
