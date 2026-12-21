import { parseArgs } from 'node:util'

import { HOSTING } from './hosting.ts'
import { exitWithError, readCommand } from './shell.ts'

/**
 * `pnpm usage` — what the Cloudflare account spent per day against the Free
 * plan's daily ceilings, from the account's GraphQL analytics: Durable Object
 * requests and duration (GB-s), Worker requests. Run it before an evening that
 * may draw many tables, and whenever the question "are we near the limits?"
 * comes up. The ceilings are the account's, shared with every other project on
 * it, so the account's total is printed beside Melee's own share.
 *
 *   pnpm usage                 the last 30 days
 *   pnpm usage --days 7        a shorter window
 *
 * Prerequisite: `wrangler login` on this machine (the token comes from
 * `wrangler auth token`, never printed). Read only. Exits 1 when Cloudflare
 * refuses, 2 on a bad option.
 */

const SCOPE = 'usage'

const USAGE = `Usage: pnpm usage [--days <n>]

  --days <n>   the window, counted back from today (default 30, at most 31)
  -h, --help   this help`

/** The Workers Free plan's daily ceilings, reset at 00:00 UTC. */
const FREE_PLAN_PER_DAY = {
  durableObjectGbSeconds: 13_000,
  durableObjectRequests: 100_000,
  workerRequests: 100_000
} as const

/** Duration is billed on 128 MB per object, whatever it uses. */
const BILLED_GB_PER_OBJECT = 0.125

/** Melee's Workers, which own its Durable Object namespaces. */
const MELEE_SCRIPTS = new Set(['melee', 'melee-staging'])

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

const token = readCommand('pnpm exec wrangler auth token', {
  cwd: `${HOSTING.workerDirectory}`
})

if (!token.ok || token.stdout === '') {
  exitWithError(SCOPE, 'no Cloudflare token: run `wrangler login` first')
}

const bearer = token.stdout.split('\n').at(-1) ?? ''

const askCloudflare = async (path: string, init?: RequestInit) => {
  const response = await fetch(`https://api.cloudflare.com/client/v4/${path}`, {
    ...init,
    headers: {
      authorization: `Bearer ${bearer}`,
      'content-type': 'application/json'
    }
  })

  if (!response.ok) {
    exitWithError(SCOPE, `Cloudflare answered ${response.status} on ${path}`)
  }

  return response.json()
}

type Namespace = { id: string; name: string; script: string | null }

const isNamespaceList = (body: unknown): body is { result: Namespace[] } =>
  typeof body === 'object' &&
  body !== null &&
  'result' in body &&
  Array.isArray(body.result)

const namespaces = await askCloudflare(
  `accounts/${HOSTING.cloudflareAccountId}/workers/durable_objects/namespaces?per_page=1000`
)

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

const today = Temporal.Now.plainDateISO('UTC')
const since = today.subtract({ days: days - 1 }).toString()

const query = `query ($account: String!, $since: Date!) { viewer { accounts(filter: { accountTag: $account }) {
  objects: durableObjectsPeriodicGroups(limit: 10000, filter: { date_geq: $since }) { dimensions { date namespaceId } sum { activeTime } }
  calls: durableObjectsInvocationsAdaptiveGroups(limit: 10000, filter: { date_geq: $since }) { dimensions { date namespaceId } sum { requests } }
  workers: workersInvocationsAdaptive(limit: 10000, filter: { date_geq: $since }) { dimensions { date scriptName } sum { requests } }
} } }`

type Row<Dimensions, Sum> = { dimensions: Dimensions; sum: Sum }

type Analytics = {
  calls: Row<{ date: string; namespaceId: string }, { requests: number }>[]
  objects: Row<{ date: string; namespaceId: string }, { activeTime: number }>[]
  workers: Row<{ date: string; scriptName: string }, { requests: number }>[]
}

const isAnalytics = (
  body: unknown
): body is { data: { viewer: { accounts: Analytics[] } } } =>
  typeof body === 'object' &&
  body !== null &&
  'data' in body &&
  body.data !== null

const answer = await askCloudflare('graphql', {
  body: JSON.stringify({
    query,
    variables: { account: HOSTING.cloudflareAccountId, since }
  }),
  method: 'POST'
})

if (!isAnalytics(answer)) {
  exitWithError(
    SCOPE,
    `the analytics query was refused: ${JSON.stringify(answer)}`
  )
}

const account = isAnalytics(answer) ? answer.data.viewer.accounts[0] : undefined

if (account === undefined) {
  exitWithError(SCOPE, 'the analytics answer holds no account')
}

type Day = {
  accountGbSeconds: number
  accountObjectRequests: number
  accountWorkerRequests: number
  meleeGbSeconds: number
  meleeObjectRequests: number
  meleeWorkerRequests: number
}

const byDay = new Map<string, Day>()

const dayOf = (date: string): Day => {
  const known = byDay.get(date)

  if (known !== undefined) return known

  const fresh: Day = {
    accountGbSeconds: 0,
    accountObjectRequests: 0,
    accountWorkerRequests: 0,
    meleeGbSeconds: 0,
    meleeObjectRequests: 0,
    meleeWorkerRequests: 0
  }

  byDay.set(date, fresh)

  return fresh
}

for (const { dimensions, sum } of account?.objects ?? []) {
  const day = dayOf(dimensions.date)
  // activeTime is in microseconds.
  const gbSeconds = (sum.activeTime / 1_000_000) * BILLED_GB_PER_OBJECT

  day.accountGbSeconds += gbSeconds
  if (meleeNamespaces.has(dimensions.namespaceId))
    day.meleeGbSeconds += gbSeconds
}

for (const { dimensions, sum } of account?.calls ?? []) {
  const day = dayOf(dimensions.date)

  day.accountObjectRequests += sum.requests
  if (meleeNamespaces.has(dimensions.namespaceId))
    day.meleeObjectRequests += sum.requests
}

for (const { dimensions, sum } of account?.workers ?? []) {
  const day = dayOf(dimensions.date)

  day.accountWorkerRequests += sum.requests
  if (MELEE_SCRIPTS.has(dimensions.scriptName))
    day.meleeWorkerRequests += sum.requests
}

const percentOf = (value: number, ceiling: number) =>
  `${Math.round((value / ceiling) * 100)
    .toString()
    .padStart(3)} %`

const cell = (melee: number, total: number, ceiling: number) =>
  `${Math.round(melee).toString().padStart(7)} / ${Math.round(total)
    .toString()
    .padStart(7)} ${percentOf(total, ceiling)}`

process.stdout.write(
  `${SCOPE}: Melee / whole account, and the account's share of each Free plan daily ceiling\n` +
    `date         DO duration GB-s           DO requests                Worker requests\n`
)

const dates = [...byDay.keys()].toSorted()

for (const date of dates) {
  const day = dayOf(date)

  process.stdout.write(
    `${date}   ${cell(day.meleeGbSeconds, day.accountGbSeconds, FREE_PLAN_PER_DAY.durableObjectGbSeconds)}   ${cell(day.meleeObjectRequests, day.accountObjectRequests, FREE_PLAN_PER_DAY.durableObjectRequests)}   ${cell(day.meleeWorkerRequests, day.accountWorkerRequests, FREE_PLAN_PER_DAY.workerRequests)}\n`
  )
}

const peakShare = Math.max(
  ...dates.map((date) => {
    const day = dayOf(date)

    return Math.max(
      day.accountGbSeconds / FREE_PLAN_PER_DAY.durableObjectGbSeconds,
      day.accountObjectRequests / FREE_PLAN_PER_DAY.durableObjectRequests,
      day.accountWorkerRequests / FREE_PLAN_PER_DAY.workerRequests
    )
  }),
  0
)

process.stdout.write(
  `${SCOPE}: busiest day reached ${Math.round(peakShare * 100)} % of a daily ceiling over ${days} days\n` +
    `${SCOPE}: DO requests count every WebSocket message; Cloudflare bills an incoming one as 1/20 of a request, so the share billed is lower\n`
)
