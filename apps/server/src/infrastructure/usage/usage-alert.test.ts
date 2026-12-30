import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { describe, expect, it } from 'vite-plus/test'

import type { MailSender } from '@/infrastructure/reports/bug-report-mail'
import type { Spending } from '@/infrastructure/usage/cloudflare-usage'
import {
  checkUsageWith,
  USAGE_CHECK_CRON
} from '@/infrastructure/usage/usage-alert'

/** 2026-12-31, 12:00 UTC. */
const NOON = 1_798_718_400_000
const NEXT_NOON = NOON + 86_400_000

const requests = ({
  amount,
  date = '2026-12-31'
}: {
  amount: number
  date?: string
}): Spending => ({
  amount,
  ceiling: 'workerRequests',
  date,
  spender: 'melee'
})

const checkOver = (readSpendings: () => Promise<Spending[]>) => {
  const kept = new Map<string, string[]>()
  const subjects: string[] = []
  const sender: MailSender = {
    send: async ({ subject }) => {
      subjects.push(subject)
    }
  }

  return {
    check: checkUsageWith({
      from: 'melee@example.com',
      readSpendings,
      sender,
      to: 'owner@example.com',
      told: {
        keep: async ({ alerts, day }) => {
          kept.set(day, [...(kept.get(day) ?? []), ...alerts])
        },
        on: async (day) => kept.get(day) ?? []
      }
    }),
    sender,
    subjects
  }
}

describe('the Cloudflare usage alert', () => {
  it('[usage] mails once at 50 %, once at 80 %, and again the next day', async () => {
    let spendings = [requests({ amount: 49_999 })]
    const { check, subjects } = checkOver(async () => spendings)

    await check({ now: NOON })
    expect(subjects).toEqual([])

    // Two projects of the account add up.
    spendings = [requests({ amount: 30_000 }), requests({ amount: 22_000 })]
    await check({ now: NOON })
    await check({ now: NOON })
    expect(subjects).toEqual([
      'Limite Cloudflare bientôt atteinte : requêtes des Workers à 52 %'
    ])

    spendings = [requests({ amount: 81_000 })]
    await check({ now: NOON })
    expect(subjects).toHaveLength(2)

    spendings = [
      requests({ amount: 81_000 }),
      requests({ amount: 60_000, date: '2027-01-01' })
    ]
    await check({ now: NEXT_NOON })
    expect(subjects.at(-1)).toBe(
      'Limite Cloudflare bientôt atteinte : requêtes des Workers à 60 %'
    )
  })

  it('[usage] tries a refused mail again at the next check', async () => {
    const { check, sender, subjects } = checkOver(async () => [
      requests({ amount: 60_000 })
    ])
    const { send } = sender

    sender.send = async () => {
      throw new Error('refused')
    }
    await expect(check({ now: NOON })).rejects.toThrow('refused')

    sender.send = send
    await check({ now: NOON })
    expect(subjects).toHaveLength(1)
  })

  it('[usage] mails a check that keeps failing on its second failure of the day, once', async () => {
    const { check, subjects } = checkOver(async () => {
      throw new Error('token expired')
    })

    await expect(check({ now: NOON })).rejects.toThrow('token expired')
    expect(subjects).toEqual([])

    await expect(check({ now: NOON })).rejects.toThrow('token expired')
    await expect(check({ now: NOON })).rejects.toThrow('token expired')
    expect(subjects).toEqual([
      'Limites Cloudflare : la vérification est en panne'
    ])
  })

  it('[usage] runs on a Cron Trigger cloudflare.config.ts declares', () => {
    const config = readFileSync(
      resolve(import.meta.dirname, '../../../cloudflare.config.ts'),
      'utf8'
    )

    expect(config).toContain(`'${USAGE_CHECK_CRON}'`)
  })
})
