import { readFileSync } from 'node:fs'
import { parseArgs } from 'node:util'

import { statsOf } from '../../packages/core/src/ledger/stats.ts'
import { QUIZ_BANK_SIZES } from '../../packages/core/src/quiz/bank-sizes.ts'
import {
  LEDGER_PAGE_ROWS,
  type LedgerCursor,
  ledgerRoundsPageSchema,
  ledgerTablesPageSchema
} from '../../packages/protocol/src/ledger.ts'
import { readSecret } from './bitwarden.ts'
import { HOSTING } from './hosting.ts'
import { REPOSITORY_ROOT } from './shell.ts'

/**
 * `pnpm stats` — computes the figures `/admin` draws from the same rows
 * (`GET /api/admin/rounds` and `/tables`), for a session to read: the rounds and tables of the window, by game, by
 * rubric × level, the questions played often enough to be read alone.
 *
 *   pnpm stats                   the last 30 days of production, as text
 *   pnpm stats --days 7          a shorter window
 *   pnpm stats --json            every figure
 *   pnpm stats --with-own        the owner's and the driven tables included
 *
 * Production by default; `--env staging` for staging, `--local` for the
 * `pnpm dev` stack (its key from apps/server/.dev.vars). The key of either
 * host comes from Bitwarden ("melee ADMIN_TOKEN <env>"), never a file.
 * Exits 1 when the server refuses, 2 on a bad option.
 */

const SCOPE = 'stats'

const USAGE = `Usage: pnpm stats [options]

  --env staging   read staging instead of production
  --local         read the pnpm dev stack
  --days <n>      the window, counted back from now (default 30)
  --with-own      include the owner's tables and driven browsers
  --json          print every figure
  -h, --help      this help`

const refuse = (message: string): never => {
  process.stderr.write(`${SCOPE}: ${message}\n${USAGE}\n`)
  process.exit(2)
}

const { values } = (() => {
  try {
    return parseArgs({
      options: {
        days: { type: 'string' },
        env: { type: 'string' },
        help: { short: 'h', type: 'boolean' },
        json: { type: 'boolean' },
        local: { type: 'boolean' },
        'with-own': { type: 'boolean' }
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
if (values.env !== undefined && values.env !== 'staging') {
  refuse('--env takes "staging" only; production is the default')
}

const days = Number(values.days ?? 30)

if (!Number.isInteger(days) || days <= 0) {
  refuse(`--days must be a positive integer, got "${values.days}"`)
}

const localKey = (): string => {
  const vars = readFileSync(`${REPOSITORY_ROOT}apps/server/.dev.vars`, 'utf8')
  const key = /^ADMIN_TOKEN=(.+)$/m.exec(vars)?.[1]?.trim()

  return key ?? refuse('no ADMIN_TOKEN in apps/server/.dev.vars')
}

const remoteKey = (env: 'production' | 'staging'): string => {
  const read = readSecret(`melee ADMIN_TOKEN ${env}`)

  return read.status === 'success' ? read.data : refuse(read.error)
}

const origin = values.local
  ? 'http://127.0.0.1:3100'
  : `https://${values.env === 'staging' ? HOSTING.stagingDomain : HOSTING.productionDomain}`
const key = values.local
  ? localKey()
  : remoteKey(values.env === 'staging' ? 'staging' : 'production')
const to = Math.round(performance.timeOrigin + performance.now())
const from = to - days * 86_400_000

/** Every row of the window, a page after the other until one comes short. */
const everyRow = async <Row>({
  cursorOf,
  path,
  schema
}: {
  cursorOf: (row: Row) => LedgerCursor
  path: string
  schema: { parse: (page: unknown) => Row[] }
}): Promise<Row[]> => {
  const rows: Row[] = []
  let after: LedgerCursor | null = null

  for (;;) {
    const query = new URLSearchParams({
      from: String(from),
      to: String(to),
      ...(after === null
        ? {}
        : { afterAt: String(after.at), afterId: after.id })
    })
    const response = await fetch(`${origin}/api/admin/${path}?${query}`, {
      headers: { Authorization: `Bearer ${key}` }
    })

    if (!response.ok) {
      process.stderr.write(`${SCOPE}: ${origin} answered ${response.status}\n`)
      process.exit(1)
    }

    const page = schema.parse(await response.json())
    const last = page.at(-1)
    rows.push(...page)

    if (last === undefined || page.length < LEDGER_PAGE_ROWS) {
      return rows
    }

    after = cursorOf(last)
  }
}

const [rounds, tables] = await Promise.all([
  everyRow({
    cursorOf: ({ endedAt, roundId }) => ({ at: endedAt, id: roundId }),
    path: 'rounds',
    schema: ledgerRoundsPageSchema
  }),
  everyRow({
    cursorOf: ({ closedAt, tableId }) => ({ at: closedAt, id: tableId }),
    path: 'tables',
    schema: ledgerTablesPageSchema
  })
])
const stats = statsOf({
  banks: QUIZ_BANK_SIZES,
  from,
  rounds,
  tables,
  to,
  withOwn: values['with-own'] === true
})

if (values.json) {
  process.stdout.write(`${JSON.stringify(stats, null, 2)}
`)
  process.exit(0)
}

const rate = ({
  answers,
  correct
}: {
  answers: number
  correct: number
}): string =>
  answers === 0 ? '—' : `${Math.round((correct / answers) * 100)}%`

const lines = [
  `${origin}, last ${days} days${values['with-own'] ? ', own tables included' : ''}`,
  `${stats.totals.rounds} rounds (${stats.totals.dropped} dropped), ${stats.tables.count} tables (${stats.tables.withWall} with a wall), ${stats.totals.flags} flags`,
  `left out: ${stats.hidden.rounds} rounds, ${stats.hidden.tables} tables; ${stats.tables.unplayed} more opened and never played`,
  '',
  'game            rounds  dropped  right  median  flags',
  ...stats.byGame.map(
    (game) =>
      `${game.game.padEnd(16)}${String(game.rounds).padStart(6)}${String(game.dropped).padStart(9)}${rate(game).padStart(7)}${(game.medianMs === null ? '—' : `${(game.medianMs / 1000).toFixed(1)}s`).padStart(8)}${String(game.flags).padStart(7)}`
  ),
  '',
  'game / rubric / tier                    rounds  right',
  ...stats.byRubric.map(
    (row) =>
      `${`${row.game} / ${row.rubric ?? '—'} / ${row.tier ?? '—'}`.padEnd(40)}${String(row.rounds).padStart(6)}${rate(row).padStart(7)}`
  ),
  '',
  `questions (15+ plays, or flagged): ${stats.byQuestion.length}`,
  ...stats.byQuestion.map(
    (row) =>
      `  ${row.game} ${row.contentId} (${row.rubric ?? '—'}): ${row.rounds} plays, ${rate(row)} right, ${row.flags} flags`
  )
]

process.stdout.write(`${lines.join('\n')}\n`)
