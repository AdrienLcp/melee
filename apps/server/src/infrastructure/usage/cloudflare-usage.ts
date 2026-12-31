import { z } from 'zod'

// `pnpm usage` runs this file with bare Node: no `@/` import here.

/** The Workers Free plan's daily ceilings for the whole account, reset at 00:00 UTC. */
export const CEILINGS = {
  databaseRowsRead: {
    label: 'D1 rows read',
    mailed: 'lignes lues dans D1',
    perDay: 5_000_000
  },
  databaseRowsWritten: {
    label: 'D1 rows written',
    mailed: 'lignes écrites dans D1',
    perDay: 100_000
  },
  objectGbSeconds: {
    label: 'DO duration GB-s',
    mailed: 'durée des parties',
    perDay: 13_000
  },
  objectRequests: {
    label: 'DO requests',
    mailed: 'messages des parties',
    perDay: 100_000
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
  workerRequests: {
    label: 'Worker requests',
    mailed: 'requêtes des Workers',
    perDay: 100_000
  }
} as const

export type Ceiling = keyof typeof CEILINGS

/** Duration is billed on 128 MB per object, whatever it uses. */
const BILLED_GB_PER_OBJECT = 0.125

const MICROSECONDS_PER_SECOND = 1_000_000

const QUERY = `query ($account: String!, $since: Date!) { viewer { accounts(filter: { accountTag: $account }) {
  objects: durableObjectsPeriodicGroups(limit: 10000, filter: { date_geq: $since }) { dimensions { date namespaceId } sum { activeTime rowsRead rowsWritten } }
  calls: durableObjectsInvocationsAdaptiveGroups(limit: 10000, filter: { date_geq: $since }) { dimensions { date namespaceId } sum { requests } }
  databases: d1AnalyticsAdaptiveGroups(limit: 10000, filter: { date_geq: $since }) { dimensions { date databaseId } sum { rowsRead rowsWritten } }
  workers: workersInvocationsAdaptive(limit: 10000, filter: { date_geq: $since }) { dimensions { date scriptName } sum { requests } }
} } }`

const rowsOf = <Dimensions extends z.ZodRawShape, Sum extends z.ZodRawShape>({
  dimensions,
  sum
}: {
  dimensions: Dimensions
  sum: Sum
}) =>
  z.array(z.object({ dimensions: z.object(dimensions), sum: z.object(sum) }))

const analyticsSchema = z
  .object({
    data: z.object({
      viewer: z.object({
        accounts: z.tuple([
          z.object({
            calls: rowsOf({
              dimensions: { date: z.string(), namespaceId: z.string() },
              sum: { requests: z.number() }
            }),
            databases: rowsOf({
              dimensions: { databaseId: z.string(), date: z.string() },
              sum: { rowsRead: z.number(), rowsWritten: z.number() }
            }),
            objects: rowsOf({
              dimensions: { date: z.string(), namespaceId: z.string() },
              sum: {
                activeTime: z.number(),
                rowsRead: z.number(),
                rowsWritten: z.number()
              }
            }),
            workers: rowsOf({
              dimensions: { date: z.string(), scriptName: z.string() },
              sum: { requests: z.number() }
            })
          })
        ])
      })
    })
  })
  .transform(({ data }) => data.viewer.accounts[0])

export type Spending = {
  amount: number
  ceiling: Ceiling
  /** The UTC day, `2026-12-31`. */
  date: string
  /** The Durable Object namespace, the database or the script that spent it. */
  spender: string
}

/** What each project of the account spent since a UTC day, from Cloudflare's analytics. Throws when they cannot be read. */
export const readSpendings = async ({
  accountId,
  since,
  token
}: {
  accountId: string
  since: string
  /** A Cloudflare token allowed _Account Analytics · Read_. */
  token: string
}): Promise<Spending[]> => {
  const response = await fetch('https://api.cloudflare.com/client/v4/graphql', {
    body: JSON.stringify({
      query: QUERY,
      variables: { account: accountId, since }
    }),
    headers: {
      authorization: `Bearer ${token}`,
      'content-type': 'application/json'
    },
    method: 'POST'
  })
  const body = await response.text()

  if (!response.ok) {
    throw new Error(
      `Cloudflare's analytics answered ${response.status}: ${body}`
    )
  }

  const analytics = analyticsSchema.safeParse(JSON.parse(body))

  // GraphQL answers a refused query 200, with its errors in the body.
  if (!analytics.success) {
    throw new Error(`Cloudflare's analytics refused the query: ${body}`)
  }

  const { calls, databases, objects, workers } = analytics.data

  return [
    ...objects.flatMap(({ dimensions, sum }): Spending[] => {
      const spent = { date: dimensions.date, spender: dimensions.namespaceId }

      return [
        {
          ...spent,
          amount:
            (sum.activeTime / MICROSECONDS_PER_SECOND) * BILLED_GB_PER_OBJECT,
          ceiling: 'objectGbSeconds'
        },
        { ...spent, amount: sum.rowsRead, ceiling: 'objectRowsRead' },
        { ...spent, amount: sum.rowsWritten, ceiling: 'objectRowsWritten' }
      ]
    }),
    ...calls.map(({ dimensions, sum }): Spending => ({
      amount: sum.requests,
      ceiling: 'objectRequests',
      date: dimensions.date,
      spender: dimensions.namespaceId
    })),
    ...databases.flatMap(({ dimensions, sum }): Spending[] => {
      const spent = { date: dimensions.date, spender: dimensions.databaseId }

      return [
        { ...spent, amount: sum.rowsRead, ceiling: 'databaseRowsRead' },
        { ...spent, amount: sum.rowsWritten, ceiling: 'databaseRowsWritten' }
      ]
    }),
    ...workers.map(({ dimensions, sum }): Spending => ({
      amount: sum.requests,
      ceiling: 'workerRequests',
      date: dimensions.date,
      spender: dimensions.scriptName
    }))
  ]
}
