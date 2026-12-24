import { setTimeout as wait } from 'node:timers/promises'

import { exitWithError, printStep } from './shell.ts'

/**
 * Reads a deployed Melee from outside, the way a screen arriving at the table
 * would: the build it serves, the page shell and one of its scripts with the
 * cache headers each must carry, a script no build holds, and a room lookup
 * that wakes a Durable Object. Run by both deploy jobs right after `wrangler deploy`, with the
 * commit they deployed, and by `probe.yaml` on a schedule, without one.
 *
 *   node scripts/operations/probe.ts https://staging.melee.adrienlcp.com 0f75a67…
 *   node scripts/operations/probe.ts https://melee.adrienlcp.com
 *
 * Exits 0 when every check holds, 1 on the first that does not.
 * Node builtins only: the scheduled probe runs it with no install.
 */

const SCOPE = 'probe'
const SHORT_SHA_LENGTH = 7
/** A Worker version reaches every edge in seconds: ninety of them is a failure. */
const BUILD_POLL_INTERVAL_MS = 5000
const BUILD_ATTEMPTS = 18
/**
 * The edge can answer the new shell a few seconds before the scripts it
 * names: a 404 or a 5xx on one right after a deploy is waited out, never
 * thirty seconds.
 */
const SCRIPT_ATTEMPTS = 6
const REQUEST_TIMEOUT_MS = 10_000
/** Any code of the alphabet: the lookup answers either way, and wakes the object. */
const LOOKUP_CODE = 'AAAA'

const SHELL_CACHE = ['max-age=0', 'must-revalidate']
const ASSET_CACHE = ['max-age=31536000', 'immutable']
/** Named by no build: a tab opened before a deploy asks for files like it. */
const GONE_SCRIPT_PATH = '/assets/gone-from-every-build.js'
const SCRIPT_PATTERN = /\/assets\/[\w.-]+\.js/

const [origin, commit] = process.argv.slice(2)
const USAGE = 'usage: probe.ts <https://origin> [commit]'

if (origin === '--help' || origin === '-h') {
  console.info(USAGE)
  process.exit(0)
}
if (origin === undefined || !origin.startsWith('https://')) {
  exitWithError(SCOPE, USAGE)
}

const describeError = (error: unknown) =>
  error instanceof Error ? error.message : String(error)

const request = async (path: string, init: RequestInit = {}) => {
  try {
    return await fetch(`${origin}${path}`, {
      ...init,
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS)
    })
  } catch (error) {
    return exitWithError(
      SCOPE,
      `${path} did not answer: ${describeError(error)}`
    )
  }
}

const servedBuild = async (): Promise<string | null> => {
  try {
    const response = await fetch(`${origin}/api/health`, {
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS)
    })
    if (!response.ok) return null
    const body: unknown = await response.json()

    return typeof body === 'object' &&
      body !== null &&
      'status' in body &&
      body.status === 'ok' &&
      'build' in body &&
      typeof body.build === 'string'
      ? body.build
      : null
  } catch {
    return null
  }
}

/** The build, once it is the expected one or, with none expected, once it answers. */
const awaitBuild = async (expected: string | undefined) => {
  let served = await servedBuild()
  for (
    let attempt = 1;
    attempt < BUILD_ATTEMPTS &&
    (served === null || (expected !== undefined && served !== expected));
    attempt++
  ) {
    await wait(BUILD_POLL_INTERVAL_MS)
    served = await servedBuild()
  }

  return served
}

const expectCache = (path: string, response: Response, parts: string[]) => {
  const cacheControl = response.headers.get('cache-control') ?? ''
  if (!parts.every((part) => cacheControl.includes(part))) {
    exitWithError(
      SCOPE,
      `${path} is cached as "${cacheControl}", expected ${parts.join(', ')}`
    )
  }
}

const expected = commit?.slice(0, SHORT_SHA_LENGTH)
const served = await awaitBuild(expected)
if (served === null) {
  exitWithError(SCOPE, `${origin}/api/health did not answer "ok"`)
}
if (expected !== undefined && served !== expected) {
  exitWithError(SCOPE, `${origin} serves ${served}, expected ${expected}`)
}
printStep(SCOPE, `${origin} serves ${served}`)

const shellPath = '/fr'
const shell = await request(shellPath)
const page = await shell.text()
if (!(shell.ok && page.includes('<div id="root"'))) {
  exitWithError(
    SCOPE,
    `${shellPath} answered ${shell.status} without the app's shell`
  )
}
expectCache(shellPath, shell, SHELL_CACHE)

const scriptOf = (html: string) =>
  html.match(SCRIPT_PATTERN)?.[0] ??
  exitWithError(SCOPE, `${shellPath} names no script under /assets/`)
let scriptPath = scriptOf(page)
let script = await request(scriptPath, { method: 'HEAD' })
// Right after a deploy an isolate still on the last build can serve the
// shell, naming a script the new deploy no longer holds: the shell is asked
// again rather than the same dead path.
for (
  let attempt = 1;
  attempt < SCRIPT_ATTEMPTS && (script.status === 404 || script.status >= 500);
  attempt++
) {
  await wait(BUILD_POLL_INTERVAL_MS)
  scriptPath = scriptOf(await (await request(shellPath)).text())
  script = await request(scriptPath, { method: 'HEAD' })
}
const contentType = script.headers.get('content-type') ?? ''
if (!(script.ok && contentType.includes('javascript'))) {
  exitWithError(
    SCOPE,
    `${scriptPath} answered ${script.status} as "${contentType}"`
  )
}
expectCache(scriptPath, script, ASSET_CACHE)
printStep(SCOPE, `${shellPath} and ${scriptPath} served, cache headers right`)

// The shell answered here, a 200 of HTML the `_headers` rule keeps for a year,
// would leave that tab broken without a word.
const gone = await request(GONE_SCRIPT_PATH)
if (gone.status !== 404) {
  exitWithError(
    SCOPE,
    `${GONE_SCRIPT_PATH} answered ${gone.status}, expected 404`
  )
}
printStep(SCOPE, 'a script no build holds is a 404')

const lookupPath = `/api/rooms/${LOOKUP_CODE}`
const lookup = await request(lookupPath)
const answer: unknown = lookup.ok ? await lookup.json() : null
if (!(
  typeof answer === 'object' &&
  answer !== null &&
  'exists' in answer &&
  typeof answer.exists === 'boolean'
)) {
  exitWithError(
    SCOPE,
    `${lookupPath} answered ${lookup.status} without "exists"`
  )
}
printStep(SCOPE, `${lookupPath} answered: the rooms are reachable`)
