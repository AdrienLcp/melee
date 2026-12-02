import { parseArgs } from 'node:util'

import { REPOSITORY_ROOT, runCommand } from './shell.ts'

/**
 * `pnpm reports` — reads the `reports` table of the OBSERVABILITY D1
 * database through `wrangler d1 execute`: the queries docs/observability.md
 * used to list by hand. Every query is a SELECT but `delete`, which answers
 * an erasure request (docs/observability.md, _Erasing a report_).
 *
 *   pnpm reports                     the last twenty, newest first
 *   pnpm reports bugs                the last bug reports sent from the menu, with their notes
 *   pnpm reports top                 what broke most this week, by browser
 *   pnpm reports show 42             one report's whole context (JSON)
 *   pnpm reports trail 42            that report's event trail, oldest first
 *   pnpm reports trail               the trail of the last bug report from an in-app browser
 *   pnpm reports room K7PX           every report a table sent, oldest first
 *   pnpm reports delete 42           erase one report, and print its id if it was there
 *
 * Production by default; `--env staging` for staging, `--local` for the copy
 * `pnpm dev` writes to. Needs the wrangler login on the machine, or a terminal
 * set up as in docs/operations/hosting.md, _Worker secrets_.
 * Exits with wrangler's status, 2 on a bad option.
 */

const SCOPE = 'reports'
const DEFAULT_LIMIT = 20
const SERVER_DIRECTORY = `${REPOSITORY_ROOT}apps/server`

const USAGE = `Usage: pnpm reports [latest | bugs | top | show <id> | trail [<id>] | room <code> | delete <id>] [options]

  --env staging   read staging instead of production
  --local         read the local copy pnpm dev writes to
  --limit <n>     rows for latest, bugs and top (default ${DEFAULT_LIMIT})
  --dry-run       print the wrangler command, run nothing
  -h, --help      this help`

type Query = { json: boolean; sql: string }

/** Letters and digits only, so a code is safe to write into the query as it is. */
const ROOM_CODE = /^[A-Z0-9]{4}$/

const LAST_IN_APP_BUG_REPORT = `(SELECT id FROM reports WHERE kind = 'bug-report'
  AND json_extract(context, '$.inAppBrowser') IS NOT NULL
  ORDER BY received_at DESC LIMIT 1)`

const queries = {
  bugs: (limit: number): Query => ({
    json: false,
    sql: `SELECT id, datetime(received_at / 1000, 'unixepoch') AS at, role, game, phase,
      room_code, browser_name, browser_version, system, error_message AS note
      FROM reports WHERE kind = 'bug-report' ORDER BY received_at DESC LIMIT ${limit}`
  }),
  delete: (id: number): Query => ({
    json: false,
    sql: `DELETE FROM reports WHERE id = ${id} RETURNING id`
  }),
  latest: (limit: number): Query => ({
    json: false,
    sql: `SELECT id, datetime(received_at / 1000, 'unixepoch') AS at, source, kind, code,
      error_name, error_message, browser_name, browser_version, system, role,
      game, phase, room_code
      FROM reports ORDER BY received_at DESC LIMIT ${limit}`
  }),
  room: (code: string): Query => ({
    json: false,
    sql: `SELECT id, datetime(received_at / 1000, 'unixepoch') AS at, kind, role,
      game, phase, browser_name, system, error_message
      FROM reports WHERE room_code = '${code}' ORDER BY received_at`
  }),
  show: (id: number): Query => ({
    json: true,
    sql: `SELECT context FROM reports WHERE id = ${id}`
  }),
  top: (limit: number): Query => ({
    json: false,
    sql: `SELECT kind, error_message, browser_name, browser_version, count(*) AS n
      FROM reports WHERE received_at > (unixepoch() - 7 * 86400) * 1000
      GROUP BY 1, 2, 3, 4 ORDER BY n DESC LIMIT ${limit}`
  }),
  trail: (id: number | null): Query => ({
    json: true,
    sql: `SELECT json_extract(e.value, '$.ago') AS ago, json_extract(e.value, '$.type') AS type,
      json_extract(e.value, '$.count') AS n, json_extract(e.value, '$.detail') AS detail
      FROM reports, json_each(reports.context, '$.events') AS e
      WHERE reports.id = ${id ?? LAST_IN_APP_BUG_REPORT}
      ORDER BY ago DESC`
  })
}

const refuse = (message: string): never => {
  process.stderr.write(`${SCOPE}: ${message}\n${USAGE}\n`)
  process.exit(2)
}

const readArguments = () => {
  try {
    return parseArgs({
      allowPositionals: true,
      options: {
        'dry-run': { type: 'boolean' },
        env: { type: 'string' },
        help: { short: 'h', type: 'boolean' },
        limit: { type: 'string' },
        local: { type: 'boolean' }
      }
    })
  } catch (error) {
    return refuse(error instanceof Error ? error.message : String(error))
  }
}

const readPositiveInteger = (raw: string | undefined, name: string) => {
  const value = Number(raw)

  return Number.isInteger(value) && value > 0
    ? value
    : refuse(`${name} must be a positive integer, got "${raw}"`)
}

const readRoomCode = (raw: string | undefined) => {
  const code = raw?.toUpperCase()

  return code !== undefined && ROOM_CODE.test(code)
    ? code
    : refuse(`the table code must be four letters or digits, got "${raw}"`)
}

const queryFor = (positionals: string[], limit: number): Query => {
  const [command = 'latest', argument] = positionals

  switch (command) {
    case 'latest':
    case 'bugs':
    case 'top':
      return queries[command](limit)
    case 'show':
      return queries.show(readPositiveInteger(argument, 'the report id'))
    case 'delete':
      return queries.delete(readPositiveInteger(argument, 'the report id'))
    case 'room':
      return queries.room(readRoomCode(argument))
    case 'trail':
      return queries.trail(
        argument === undefined
          ? null
          : readPositiveInteger(argument, 'the report id')
      )
    default:
      return refuse(`unknown command "${command}"`)
  }
}

const { positionals, values } = readArguments()

if (values.help) {
  process.stdout.write(`${USAGE}\n`)
  process.exit(0)
}
if (values.env !== undefined && values.env !== 'staging') {
  refuse(`--env takes "staging" only; production is the default`)
}
if (values.env !== undefined && values.local) {
  refuse('--env and --local exclude each other')
}

const limit =
  values.limit === undefined
    ? DEFAULT_LIMIT
    : readPositiveInteger(values.limit, '--limit')
const query = queryFor(positionals, limit)
const oneLineSql = query.sql.replace(/\s+/g, ' ')

const command = [
  'pnpm exec wrangler d1 execute OBSERVABILITY',
  values.local ? '--local' : '--remote',
  values.env ? `--env ${values.env}` : '',
  query.json ? '--json' : '',
  `--command "${oneLineSql}"`
]
  .filter(Boolean)
  .join(' ')

if (values['dry-run']) {
  process.stdout.write(`${SCOPE}: would run, from apps/server:\n${command}\n`)
  process.exit(0)
}

process.exit(runCommand(command, { cwd: SERVER_DIRECTORY }) ? 0 : 1)
