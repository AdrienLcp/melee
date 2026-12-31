import { afterEach, describe, expect, it, vi } from 'vite-plus/test'

import { LEDGER_PAGE_ROWS } from '@melee/protocol/ledger'

import { fetchAdminLedger, fetchAdminRooms } from './melee-api'

const adminKey = 'key'

const roundRow = (index: number) => [
  ...[`r${index}`, 't', index, 'quiz', null, 'choice', null, null, null, null],
  ...[1, 1, 1, null, null, 0, 0, 0, 0, null, null]
]

describe('the admin reads', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it.each([
    [404, 'rejected'],
    [500, 'unreachable'],
    [503, 'unreachable']
  ])('[admin] reads a %i as %s', async (status, error) => {
    vi.stubGlobal('fetch', async () => new Response('', { status }))

    expect(await fetchAdminRooms({ adminKey })).toMatchObject({ error })
  })

  it('[admin] asks for the next page past the last row of a full one', async () => {
    const asked: string[] = []

    vi.stubGlobal('fetch', async (path: string) => {
      asked.push(path)
      const isRounds = path.startsWith('/api/admin/rounds')
      const page = path.includes('afterId')
        ? [roundRow(LEDGER_PAGE_ROWS)]
        : Array.from({ length: LEDGER_PAGE_ROWS }, (_, index) =>
            roundRow(index)
          )

      return Response.json(isRounds ? page : [])
    })

    const ledger = await fetchAdminLedger({ adminKey, from: 0, to: 9 })

    expect(ledger).toMatchObject({ status: 'success' })
    expect(ledger.status === 'success' && ledger.data.rounds.length).toBe(
      LEDGER_PAGE_ROWS + 1
    )
    expect(asked.at(-1)).toContain(
      `afterAt=${LEDGER_PAGE_ROWS - 1}&afterId=r${LEDGER_PAGE_ROWS - 1}`
    )
  })
})
