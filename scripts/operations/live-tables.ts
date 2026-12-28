import {
  exitOnHelp,
  exitWithError,
  printStep,
  readCommand,
  REPOSITORY_ROOT
} from './shell.ts'

/** A quiz reveal read aloud or a break between two games sits this long without a frame. */
const PLAYING_WITHIN_MINUTES = 15

exitOnHelp(`pnpm tables:live — lists the tables playing in production: every room holding a
seat that moved in the last ${PLAYING_WITHIN_MINUTES} minutes. Reads only. Worth a look before a
deploy that changes PROTOCOL_VERSION, which may reload their screens mid-round.

Usage: pnpm tables:live [-h, --help]

Needs the wrangler login. Exits 0 whether or not a table plays, 1 when the
rooms could not be read. docs/operations/deploying.md`)

const SCOPE = 'tables:live'

type LiveTable = {
  code: string
  game: string | null
  idleMinutes: number
  seats: number
}

const readPlayingTables = (): LiveTable[] | null => {
  const sql = `SELECT code, game, seat_count AS seats, CAST((unixepoch() * 1000 - updated_at) / 60000 AS INTEGER) AS idleMinutes FROM rooms_live WHERE seat_count > 0 AND updated_at > (unixepoch() - ${PLAYING_WITHIN_MINUTES * 60}) * 1000 ORDER BY updated_at DESC`
  const { ok, stdout } = readCommand(
    `pnpm exec wrangler d1 execute OBSERVABILITY --remote --json --command "${sql}"`,
    { cwd: `${REPOSITORY_ROOT}apps/server` }
  )
  if (!ok) return null
  try {
    const parsed: unknown = JSON.parse(stdout.slice(stdout.indexOf('[')))
    const first: unknown = Array.isArray(parsed) ? parsed[0] : null

    return typeof first === 'object' &&
      first !== null &&
      'results' in first &&
      Array.isArray(first.results)
      ? first.results
      : null
  } catch {
    return null
  }
}

const tables =
  readPlayingTables() ??
  exitWithError(SCOPE, 'could not read the rooms: is wrangler logged in?')

if (tables.length === 0) {
  printStep(SCOPE, `no table in the last ${PLAYING_WITHIN_MINUTES} minutes`)
}
for (const { code, game, idleMinutes, seats } of tables) {
  printStep(
    SCOPE,
    `${code}: ${game ?? 'no game'}, ${seats} seats, ${idleMinutes} min ago`
  )
}
