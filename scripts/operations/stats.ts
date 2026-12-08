import { readFileSync } from 'node:fs'
import { parseArgs } from 'node:util'

import { readSecret } from './bitwarden.ts'
import { HOSTING } from './hosting.ts'
import { REPOSITORY_ROOT } from './shell.ts'

/**
 * `pnpm stats` — reads `GET /api/admin/stats`, the figures `/admin` draws,
 * for a session to read: the rounds and tables of the window, by game, by
 * rubric × level, the questions played often enough to be read alone.
 *
 *   pnpm stats                   the last 30 days of production, as text
 *   pnpm stats --days 7          a shorter window
 *   pnpm stats --json            the whole response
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
  --json          print the whole response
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
const query = new URLSearchParams({
  days: String(days),
  withOwn: String(values['with-own'] === true)
})
const response = await fetch(`${origin}/api/admin/stats?${query}`, {
  headers: { Authorization: `Bearer ${key}` }
})

if (!response.ok) {
  process.stderr.write(`${SCOPE}: ${origin} answered ${response.status}\n`)
  process.exit(1)
}

type Tally = { answers: number; correct: number; flags: number; rounds: number }
type Stats = {
  byGame: (Tally & { dropped: number; game: string; medianMs: number | null })[]
  byQuestion: (Tally & {
    contentId: string
    game: string
    rubric: string | null
  })[]
  byRubric: (Tally & {
    game: string
    rubric: string | null
    tier: string | null
  })[]
  hidden: { rounds: number; tables: number }
  tables: { count: number; withWall: number }
  totals: Tally & { dropped: number }
}

const body: unknown = await response.json()

if (values.json) {
  process.stdout.write(`${JSON.stringify(body, null, 2)}
`)
  process.exit(0)
}

/** The server parsed it through `adminStatsResponseSchema`; this checks only that it is that answer. */
const isStats = (value: unknown): value is Stats =>
  typeof value === 'object' &&
  value !== null &&
  ['byGame', 'byQuestion', 'byRubric', 'hidden', 'tables', 'totals'].every(
    (field) => field in value
  )

if (!isStats(body)) {
  process.stderr
    .write(`${SCOPE}: ${origin} answered something other than the statistics
`)
  process.exit(1)
}

const stats = body

const rate = ({ answers, correct }: Tally): string =>
  answers === 0 ? '—' : `${Math.round((correct / answers) * 100)}%`

const lines = [
  `${origin}, last ${days} days${values['with-own'] ? ', own tables included' : ''}`,
  `${stats.totals.rounds} rounds (${stats.totals.dropped} dropped), ${stats.tables.count} tables (${stats.tables.withWall} with a wall), ${stats.totals.flags} flags`,
  `left out: ${stats.hidden.rounds} rounds, ${stats.hidden.tables} tables`,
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
