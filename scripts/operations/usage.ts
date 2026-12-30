import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { parseArgs } from 'node:util'

import { HOSTING } from './hosting.ts'
import { exitWithError, readCommand } from './shell.ts'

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
 *   pnpm usage --days 1 --alert-at 50,80      fails once today passes one
 *
 * `.github/workflows/usage.yaml` runs the last form every hour with
 * `--mail` (docs/operations/hosting.md, _The Free plan's daily ceilings_).
 *
 * Reads the token in CLOUDFLARE_API_TOKEN, or the one of `wrangler login`, never
 * printed; `--mail` needs _Email Sending · Edit_ on it. Changes nothing on
 * Cloudflare. Exits 1 past an alert not told yet or
 * when Cloudflare refuses, 2 on a bad option.
 */

const SCOPE = 'usage'

const USAGE = `Usage: pnpm usage [--days <n>] [--alert-at <percents>] [--told <file>] [--mail]

  --days <n>             the window, counted back from today (default 30, at most 31)
  --alert-at <percents>  fail when today passes one of these shares of a ceiling: 50,80
  --told <file>          the alerts already given today, read and written there, so
                         each ceiling fails the run once per share and per day
  --mail                 mail the owner in place of failing, a refused mail failing still
  -h, --help             this help`

/** The Workers Free plan's daily ceilings for the whole account, reset at 00:00 UTC. */
const CEILINGS = {
  workerRequests: {
    label: 'Worker requests',
    mailed: 'requêtes des Workers',
    perDay: 100_000
  },
  objectRequests: {
    label: 'DO requests',
    mailed: 'messages des parties',
    perDay: 100_000
  },
  objectGbSeconds: {
    label: 'DO duration GB-s',
    mailed: 'durée des parties',
    perDay: 13_000
  },
  objectRowsRead: {
    label: 'DO rows read',
    mailed: 'lignes lues par les parties',
    perDay: 5_000_000
  },
  objectRowsWritten: {
    label: 'DO rows written',
    mailed: 'lignes écrites par les parties',
    perDay: 100_000
  },
  databaseRowsRead: {
    label: 'D1 rows read',
    mailed: 'lignes lues dans D1',
    perDay: 5_000_000
  },
  databaseRowsWritten: {
    label: 'D1 rows written',
    mailed: 'lignes écrites dans D1',
    perDay: 100_000
  }
} as const

type Ceiling = keyof typeof CEILINGS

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

/** Duration is billed on 128 MB per object, whatever it uses. */
const BILLED_GB_PER_OBJECT = 0.125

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
        'alert-at': { type: 'string' },
        days: { type: 'string' },
        help: { short: 'h', type: 'boolean' },
        mail: { type: 'boolean' },
        told: { type: 'string' }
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

const alertShares = (values['alert-at']?.split(',') ?? []).map(Number)

if (alertShares.some((share) => !(share > 0 && share <= 100))) {
  refuse(
    '--alert-at takes percentages above 0 and up to 100, separated by commas'
  )
}

const readLoginToken = () => {
  const { ok, stdout } = readCommand('pnpm exec wrangler auth token', {
    cwd: HOSTING.workerDirectory
  })

  return ok ? stdout.split('\n').at(-1) : undefined
}

const bearer =
  process.env.CLOUDFLARE_API_TOKEN ||
  readLoginToken() ||
  exitWithError(SCOPE, 'no Cloudflare token: run `wrangler login` first')

const askCloudflare = async (path: string, init?: RequestInit) => {
  const response = await fetch(`https://api.cloudflare.com/client/v4/${path}`, {
    ...init,
    headers: {
      authorization: `Bearer ${bearer}`,
      'content-type': 'application/json'
    }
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

const today = Temporal.Now.plainDateISO('UTC')
const since = today.subtract({ days: days - 1 }).toString()

const query = `query ($account: String!, $since: Date!) { viewer { accounts(filter: { accountTag: $account }) {
  objects: durableObjectsPeriodicGroups(limit: 10000, filter: { date_geq: $since }) { dimensions { date namespaceId } sum { activeTime rowsRead rowsWritten } }
  calls: durableObjectsInvocationsAdaptiveGroups(limit: 10000, filter: { date_geq: $since }) { dimensions { date namespaceId } sum { requests } }
  databases: d1AnalyticsAdaptiveGroups(limit: 10000, filter: { date_geq: $since }) { dimensions { date databaseId } sum { rowsRead rowsWritten } }
  workers: workersInvocationsAdaptive(limit: 10000, filter: { date_geq: $since }) { dimensions { date scriptName } sum { requests } }
} } }`

type Row<Dimensions, Sum> = { dimensions: Dimensions; sum: Sum }

type Analytics = {
  calls: Row<{ date: string; namespaceId: string }, { requests: number }>[]
  databases: Row<
    { date: string; databaseId: string },
    { rowsRead: number; rowsWritten: number }
  >[]
  objects: Row<
    { date: string; namespaceId: string },
    { activeTime: number; rowsRead: number; rowsWritten: number }
  >[]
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

const account =
  (isAnalytics(answer) ? answer.data.viewer.accounts[0] : undefined) ??
  exitWithError(SCOPE, 'the analytics answer holds no account')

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

for (const { dimensions, sum } of account.objects) {
  const { date } = dimensions
  const isMelee = meleeNamespaces.has(dimensions.namespaceId)
  // activeTime is in microseconds.
  const gbSeconds = (sum.activeTime / 1_000_000) * BILLED_GB_PER_OBJECT

  spend({ amount: gbSeconds, ceiling: 'objectGbSeconds', date, isMelee })
  spend({ amount: sum.rowsRead, ceiling: 'objectRowsRead', date, isMelee })
  spend({
    amount: sum.rowsWritten,
    ceiling: 'objectRowsWritten',
    date,
    isMelee
  })
}

for (const { dimensions, sum } of account.calls) {
  spend({
    amount: sum.requests,
    ceiling: 'objectRequests',
    date: dimensions.date,
    isMelee: meleeNamespaces.has(dimensions.namespaceId)
  })
}

for (const { dimensions, sum } of account.databases) {
  const { date } = dimensions
  const isMelee = meleeDatabases.has(dimensions.databaseId)

  spend({ amount: sum.rowsRead, ceiling: 'databaseRowsRead', date, isMelee })
  spend({
    amount: sum.rowsWritten,
    ceiling: 'databaseRowsWritten',
    date,
    isMelee
  })
}

for (const { dimensions, sum } of account.workers) {
  spend({
    amount: sum.requests,
    ceiling: 'workerRequests',
    date: dimensions.date,
    isMelee: MELEE_SCRIPTS.has(dimensions.scriptName)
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

const date = today.toString()
const toldFile = values.told
/** One line an alert, dated: yesterday's never silence today's. */
const told =
  toldFile !== undefined && existsSync(toldFile)
    ? readFileSync(toldFile, 'utf8').split('\n')
    : []

const alerts = everyCeiling
  .flatMap((ceiling) =>
    alertShares
      .filter((share) => percentOf({ ceiling, date }) >= share)
      .map((share) => ({ ceiling, line: `${date} ${ceiling} ${share}`, share }))
  )
  .filter(({ line }) => !told.includes(line))

const mailAlerts = async () => {
  const reached = [...new Set(alerts.map(({ ceiling }) => ceiling))].map(
    (ceiling) =>
      `${CEILINGS[ceiling].mailed} à ${Math.round(percentOf({ ceiling, date }))} %`
  )

  // A refusal exits 1: the alert stays untold, and GitHub mails the red run.
  await askCloudflare(
    `accounts/${HOSTING.cloudflareAccountId}/email/sending/send`,
    {
      body: JSON.stringify({
        from: { address: 'melee@adrienlcp.com', name: 'Melee' },
        headers: { Importance: 'high' },
        subject: `Limite Cloudflare bientôt atteinte : ${reached.join(', ')}`,
        text: `Aujourd'hui, sur la limite gratuite du jour :\n\n${reached.map((line) => `- ${line}`).join('\n')}\n\nÀ 100 %, les parties en cours s'arrêtent jusqu'à minuit UTC. Le détail par projet : pnpm usage\n`,
        to: 'adrienlcp@gmail.com'
      }),
      method: 'POST'
    }
  )
}

if (alerts.length > 0) {
  if (values.mail) await mailAlerts()
  if (toldFile !== undefined) {
    writeFileSync(
      toldFile,
      [
        ...told.filter((line) => line.startsWith(date)),
        ...alerts.map(({ line }) => line)
      ].join('\n')
    )
  }

  const summary = alerts
    .map(
      ({ ceiling, share }) =>
        `${CEILINGS[ceiling].label} at ${Math.round(percentOf({ ceiling, date }))} % of today's ceiling, past the ${share} % alert`
    )
    .join(`\n${SCOPE}: `)

  if (!values.mail) exitWithError(SCOPE, summary)
  process.stdout.write(`${SCOPE}: mailed: ${summary}\n`)
}
