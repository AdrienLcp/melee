import type { AdminLiveRoom } from '@melee/protocol/admin'

import { env } from '@/env'
import { nowMs } from '@/infrastructure/clock'
import type { RoundRow, TableRow } from '@/infrastructure/reports/ledger-rows'
import {
  type ReportStore,
  type ServerReport,
  storedServerReport
} from '@/infrastructure/reports/report-store'

let store: ReportStore | null = null

/**
 * Set once by each runtime as it starts — the Worker's entry module, which
 * every isolate evaluates, Durable Objects included — so a fault deep in the
 * room engine reaches the database without a port threaded through it.
 */
export const keepServerReportsIn = (next: ReportStore | null): void => {
  store = next
}

/** Resolves once the row is written, or at once where no store is set. */
export const recordServerReport = async (
  report: ServerReport
): Promise<void> => {
  await store?.record(
    storedServerReport({ receivedAt: nowMs(), report, serverBuild: env.build })
  )
}

/** A room's row in `rooms_live`; resolves once written, or at once where no store is set. */
export const keepLiveRoom = async (row: AdminLiveRoom): Promise<void> => {
  await store?.keepLiveRoom(row)
}

/** A round's row in `rounds`; resolves once written, or at once where no store is set. */
export const keepRoundRow = async (row: RoundRow): Promise<void> => {
  await store?.keepRound(row)
}

/** A round's flag count, rewritten whole as a screen flags or takes it back. */
export const keepRoundFlags = async (input: {
  flags: number
  roundId: string
}): Promise<void> => {
  await store?.flagRound(input)
}

/** A closed table's row in `tables`; resolves once written, or at once where no store is set. */
export const keepTableRow = async (row: TableRow): Promise<void> => {
  await store?.keepTable(row)
}
