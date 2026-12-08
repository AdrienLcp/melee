import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { describe, expect, it } from 'vite-plus/test'

import { PUBLISHER } from '@/features/legal/legal-details'
import { instantMsOf, nowMs } from '@/infrastructure/clock'

const SECURITY_TXT = readFileSync(
  resolve(import.meta.dirname, '../../../public/.well-known/security.txt'),
  'utf8'
)

const DAY_MS = 24 * 60 * 60 * 1000

/** RFC 9116 asks for less than a year; a month's warning leaves time to renew it. */
const RENEWAL_WARNING_MS = 30 * DAY_MS
const LONGEST_VALIDITY_MS = 366 * DAY_MS

const fieldValues = (name: string): string[] =>
  SECURITY_TXT.split('\n')
    .filter((line) => line.startsWith(`${name}: `))
    .map((line) => line.slice(name.length + 2))

describe('security.txt', () => {
  it('[security-txt] names the contact page the legal notice links to', () => {
    expect(fieldValues('Contact').toSorted()).toEqual(
      [PUBLISHER.contactHrefFor.en, PUBLISHER.contactHrefFor.fr].toSorted()
    )
  })

  it('[security-txt] expires more than a month and less than a year away', () => {
    const [expires] = fieldValues('Expires')
    const left = instantMsOf(expires ?? '') - nowMs()

    expect(left).toBeGreaterThan(RENEWAL_WARNING_MS)
    expect(left).toBeLessThan(LONGEST_VALIDITY_MS)
  })

  it('[security-txt] points at the policy and states its languages', () => {
    expect(fieldValues('Policy')).toEqual([
      'https://github.com/AdrienLcp/melee/blob/main/SECURITY.md'
    ])
    expect(fieldValues('Preferred-Languages')).toEqual(['fr, en'])
  })
})
