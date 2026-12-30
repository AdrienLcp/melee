import { parseArgs } from 'node:util'

import {
  type Ceiling,
  CEILINGS,
  readSpendings
} from '../../apps/server/src/infrastructure/usage/cloudflare-usage.ts'
import { readSecret } from './bitwarden.ts'
import { HOSTING } from './hosting.ts'
import { SECRET_ENTRIES } from './secret-entries.ts'
import { exitWithError } from './shell.ts'

/**
 * `pnpm usage` — what the Cloudflare account spent per day against the Free
 * plan's daily ceilings, from the account's GraphQL analytics: Worker requests,
 * Durable Object requests, duration (GB-s) and rows, D1 rows. Run it before an
 * evening that may draw many tables, and whenever the question "are we near the
 * limits?" comes up. The ceilings are the account's, shared with every other
 * project on it, so the account's total is printed beside Melee's own share.
 *
 *   pnpm usage                                the last 30 days
 *   pnpm usage --days 7                       a shorter window
 *
 * Production's Worker checks the same figures every hour and mails the owner as
 * one nears (docs/operations/hosting.md, _The Free plan's daily ceilings_).
 *
 * Reads the token in CLOUDFLARE_API_TOKEN, or the Bitwarden entry
 * `cloudflareToken` names, never printed. Changes nothing. Exits 1 when
 * Cloudflare refuses, 2 on a bad option.
 */

const SCOPE = 'usage'

const USAGE = `Usage: pnpm usage [--days <n>]

  --days <n>  the window, counted back from today (default 30, at most 31)
  -h, --help  this help`

/** Two tables, so a line holds in a terminal. */
const TABLES: Ceiling[][] = [
  ['workerRequests', 'objectRequests', 'objectGbSeconds'],
  [
    'objectRowsRead',
    'objectRowsWritten',
    'databaseRowsRead',
    'databaseRowsWritten'
  ]
]

/** Melee's Workers, which own its Durable Object namespaces. */
const MELEE_SCRIPTS = new Set(['melee', 'melee-staging'])

/** Production's and staging's D1 databases, former ones included. */
const MELEE_DATABASE_PREFIX = 'melee-'

const refuse = (message: string): never => {
  process.stderr.write(`${SCOPE}: ${message}\n${USAGE}\n`)
  process.exit(2)
}

const { values } = (() => {
  try {
    return parseArgs({
      options: {
        days: { type: 'string' },
        help: { short: 'h', type: 'boolean' }
      }
    })
  } catch (error) {
    return refuse(error instanceof Error ? error.message : String(error))
  }
})()

if (values.help) {
  process.stdout.write(`${USAGE}\n`)
  process.exit(0)
}

const days = Number(values.days ?? 30)

if (!Number.isInteger(days) || days <= 0 || days > 31) {
  refuse(`--days must be an integer from 1 to 31, got "${values.days}"`)
}

const readBitwardenToken = () => {
  const secret = readSecret(SECRET_ENTRIES.cloudflareToken)

  return secret.status === 'success'
    ? secret.data
    : exitWithError(SCOPE, secret.error)
}

const bearer = process.env.CLOUDFLARE_API_TOKEN || readBitwardenToken()

const askCloudflare = async (path: string) => {
  const response = await fetch(`https://api.cloudflare.com/client/v4/${path}`, {
    headers: { authorization: `Bearer ${bearer}` }
  })

  if (!response.ok) {
    exitWithError(
      SCOPE,
      `Cloudflare answered ${response.status} on ${path}: ${await response.text()}`
    )
  }

  return response.json()
}

type Namespace = { id: string; name: string; script: string | null }

const isNamespaceList = (body: unknown): body is { result: Namespace[] } =>
  typeof body === 'object' &&
  body !== null &&
  'result' in body &&
  Array.isArray(body.result)

type Database = { name: string; uuid: string }

const isDatabaseList = (body: unknown): body is { result: Database[] } =>
  typeof body === 'object' &&
  body !== null &&
  'result' in body &&
  Array.isArray(body.result)

const [namespaces, databases] = await Promise.all([
  askCloudflare(
    `accounts/${HOSTING.cloudflareAccountId}/workers/durable_objects/namespaces?per_page=1000`
  ),
  askCloudflare(
    `accounts/${HOSTING.cloudflareAccountId}/d1/database?per_page=100`
  )
])

if (!isNamespaceList(namespaces)) {
  exitWithError(SCOPE, 'the namespace list came back in a shape not known')
}

const meleeNamespaces = new Set(
  isNamespaceList(namespaces)
    ? namespaces.result
        .filter((namespace) => MELEE_SCRIPTS.has(namespace.script ?? ''))
        .map((namespace) => namespace.id)
    : []
)

const meleeDatabases = new Set(
  isDatabaseList(databases)
    ? databases.result
        .filter(({ name }) => name.startsWith(MELEE_DATABASE_PREFIX))
        .map(({ uuid }) => uuid)
    : []
)

const since = Temporal.Now.plainDateISO('UTC')
  .subtract({ days: days - 1 })
  .toString()

const spendings = await readSpendings({
  accountId: HOSTING.cloudflareAccountId,
  since,
  token: bearer
}).catch((error: unknown) =>
  exitWithError(SCOPE, error instanceof Error ? error.message : String(error))
)

type Spent = { account: number; melee: number }

const byDay = new Map<string, Map<Ceiling, Spent>>()

const spentOn = ({ ceiling, date }: { ceiling: Ceiling; date: string }) =>
  byDay.get(date)?.get(ceiling) ?? { account: 0, melee: 0 }

const spend = ({
  amount,
  ceiling,
  date,
  isMelee
}: {
  amount: number
  ceiling: Ceiling
  date: string
  isMelee: boolean
}) => {
  const before = spentOn({ ceiling, date })
  const day = byDay.get(date) ?? new Map<Ceiling, Spent>()

  day.set(ceiling, {
    account: before.account + amount,
    melee: before.melee + (isMelee ? amount : 0)
  })
  byDay.set(date, day)
}

for (const { amount, ceiling, date, spender } of spendings) {
  spend({
    amount,
    ceiling,
    date,
    isMelee:
      meleeNamespaces.has(spender) ||
      meleeDatabases.has(spender) ||
      MELEE_SCRIPTS.has(spender)
  })
}

const percentOf = ({ ceiling, date }: { ceiling: Ceiling; date: string }) =>
  (spentOn({ ceiling, date }).account / CEILINGS[ceiling].perDay) * 100

const CELL_WIDTH = 26

const cell = ({ ceiling, date }: { ceiling: Ceiling; date: string }) => {
  const { account: total, melee } = spentOn({ ceiling, date })
  const share = Math.round(percentOf({ ceiling, date }))

  return `${Math.round(melee).toString().padStart(7)} / ${Math.round(total)
    .toString()
    .padStart(7)} ${share.toString().padStart(3)} %`.padEnd(CELL_WIDTH)
}

const dates = [...byDay.keys()].toSorted()

process.stdout.write(
  `${SCOPE}: Melee / whole account, and the account's share of each Free plan daily ceiling\n`
)

for (const table of TABLES) {
  const heads = table.map((ceiling) =>
    CEILINGS[ceiling].label.padEnd(CELL_WIDTH)
  )

  process.stdout.write(`\ndate         ${heads.join('').trimEnd()}\n`)
  for (const date of dates) {
    const cells = table.map((ceiling) => cell({ ceiling, date }))

    process.stdout.write(`${date}   ${cells.join('').trimEnd()}\n`)
  }
}

const everyCeiling = TABLES.flat()
const peakShare = Math.max(
  0,
  ...dates.flatMap((date) =>
    everyCeiling.map((ceiling) => percentOf({ ceiling, date }))
  )
)

process.stdout.write(
  `\n${SCOPE}: busiest day reached ${Math.round(peakShare)} % of a daily ceiling over ${days} days\n` +
    `${SCOPE}: DO requests count every WebSocket message; Cloudflare bills an incoming one as 1/20 of a request, so the share billed is lower\n`
)
