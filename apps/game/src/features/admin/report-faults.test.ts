import { describe, expect, it } from 'vite-plus/test'

import type { AdminReportSummary } from '@melee/protocol/admin'

import { faultsOf } from './report-faults'

const report = (
  id: number,
  told: Partial<AdminReportSummary>
): AdminReportSummary => ({
  browserName: 'chrome',
  browserVersion: '159.0',
  clientBuild: null,
  code: null,
  errorMessage: null,
  errorName: null,
  game: 'blindtest',
  id,
  kind: 'uncaught',
  phase: 'playing',
  receivedAt: id,
  role: 'host',
  roomCode: 'ABCD',
  serverBuild: 'abc1234',
  source: 'client',
  system: 'macos',
  ...told
})

const idsOf = (reports: AdminReportSummary[]) =>
  faultsOf(reports).map((fault) => fault.reports.map(({ id }) => id))

describe('faultsOf', () => {
  it('[admin] gathers a table’s silent clips, the screen’s and the server’s, whatever their code', () => {
    expect(
      idsOf([
        report(4, { code: 'stalled', kind: 'clip-fault' }),
        report(3, { code: 'unreachable', kind: 'clip-reported' }),
        report(2, { code: 'stalled', kind: 'clip-fault', roomCode: 'EFGH' }),
        report(1, { code: 'stalled', kind: 'clip-reported' })
      ])
    ).toEqual([[4, 3, 1], [2]])
  })

  it('[admin] gathers an error by what it says, across tables', () => {
    const boom = { errorMessage: 'boom', errorName: 'TypeError' }

    expect(
      idsOf([
        report(3, boom),
        report(2, { ...boom, errorMessage: 'other' }),
        report(1, { ...boom, roomCode: 'EFGH' })
      ])
    ).toEqual([[3, 1], [2]])
  })

  it('[admin] leaves apart what a person wrote, even twice the same, and what names no cause', () => {
    const written = { errorMessage: 'no sound', kind: 'bug-report' }

    expect(
      idsOf([
        report(4, written),
        report(3, written),
        report(2, {}),
        report(1, {})
      ])
    ).toEqual([[4], [3], [2], [1]])
  })
})
