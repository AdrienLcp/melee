import { cpSync, existsSync, mkdirSync, rmSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { parseArgs } from 'node:util'

import { exitWithError, printStep, readCommand, runCommand } from './shell.ts'

/**
 * `pnpm worktree` — the life of a session's worktree, as
 * `.claude/rules/worktrees.md` lays it out: cut, land on `main`, clean up.
 *
 *   pnpm worktree new <branch>     cut C:/git/wt-<branch> from origin/main, install, copy the ignored inputs
 *   pnpm worktree land             from inside a worktree: rebase on origin/main, push HEAD:main
 *   pnpm worktree clean <branch>   from the main checkout: remove a landed worktree and its branch
 *   pnpm worktree sync             fast-forward the main checkout to origin/main
 *
 * Every command takes --dry-run (prints what it would do, does nothing).
 * `clean` refuses a worktree with uncommitted changes, commits not on
 * origin/main, or a process still running from it; --stop-servers kills
 * those processes by their tree first.
 *
 * Needs git, and pnpm for `new`. Exits 0 when done, 1 when a step fails or
 * the state is refused, 2 on a bad command or option.
 */

const SCOPE = 'worktree'
const LAND_ATTEMPTS = 3

/** Git-ignored files a dev stack or a session needs, copied from the main checkout. */
const IGNORED_INPUTS = [
  'apps/server/.dev.vars',
  '.claude/skills',
  '.claude/settings.local.json'
]

const USAGE = `Usage: pnpm worktree <new <branch> | land | clean <branch> | sync> [--dry-run] [--stop-servers]

  new <branch>    cut C:/git/wt-<branch> from origin/main, pnpm install, copy the ignored inputs
  land            rebase the current worktree on origin/main and push HEAD:main
  clean <branch>  remove a landed worktree, prune, delete its branch (run from the main checkout)
  sync            fast-forward the main checkout to origin/main
  --dry-run       print what it would do, do nothing
  --stop-servers  with clean: kill the processes running from the worktree first
  -h, --help      this help`

const describeError = (error: unknown) =>
  error instanceof Error ? error.message : String(error)

const readOptions = () => {
  try {
    return parseArgs({
      allowPositionals: true,
      options: {
        'dry-run': { type: 'boolean' },
        help: { short: 'h', type: 'boolean' },
        'stop-servers': { type: 'boolean' }
      }
    })
  } catch (error) {
    process.stderr.write(`${SCOPE}: ${describeError(error)}\n${USAGE}\n`)
    process.exit(2)
  }
}

const usageError = (message: string): never => {
  process.stderr.write(`${SCOPE}: ${message}\n${USAGE}\n`)
  process.exit(2)
}

const read = (command: string, cwd?: string) =>
  readCommand(command, { cwd }).stdout

const samePath = (a: string, b: string) =>
  resolve(a).toLowerCase() === resolve(b).toLowerCase()

/** The checkout every worktree hangs off, wherever this runs from. */
const mainCheckout = () =>
  dirname(
    resolve(read('git rev-parse --path-format=absolute --git-common-dir'))
  )

const worktreePathOf = (branch: string) =>
  join(dirname(mainCheckout()), `wt-${branch.replaceAll('/', '-')}`)

const { positionals, values } = readOptions()
const isDryRun = values['dry-run'] === true

/** Runs a step that writes, or only prints it under --dry-run. */
const step = (command: string, cwd: string) => {
  if (isDryRun) {
    printStep(SCOPE, `would run in ${cwd}: ${command}`)

    return
  }
  printStep(SCOPE, command)
  if (!runCommand(command, { cwd })) exitWithError(SCOPE, `failed: ${command}`)
}

const checkBranchName = (branch: string | undefined) =>
  branch !== undefined && /^[\w./-]+$/.test(branch)
    ? branch
    : usageError('give a branch name (letters, digits, - _ . /)')

const cut = (branch: string) => {
  const main = mainCheckout()
  const path = worktreePathOf(branch)
  if (existsSync(path)) exitWithError(SCOPE, `${path} already exists`)
  if (read(`git branch --list ${branch}`, main)) {
    exitWithError(SCOPE, `branch ${branch} already exists`)
  }

  step('git fetch --quiet origin', main)
  step(`git worktree add -b ${branch} "${path}" origin/main`, main)
  step('pnpm install --frozen-lockfile', path)

  for (const input of IGNORED_INPUTS) {
    const from = join(main, input)
    if (!existsSync(from)) continue
    if (isDryRun) printStep(SCOPE, `would copy ${input}`)
    else {
      // dereference: pnpm and copied data hold junctions, which cpSync cannot copy as such
      cpSync(from, join(path, input), {
        dereference: true,
        errorOnExist: false,
        force: false,
        recursive: true
      })
    }
  }
  // wrangler dev exits when the assets folder it names does not exist
  if (!isDryRun) mkdirSync(join(path, 'apps/game/dist'), { recursive: true })

  printStep(SCOPE, `${isDryRun ? 'dry run: would be ready' : 'ready'}: ${path}`)
}

const land = () => {
  const here = read('git rev-parse --show-toplevel')
  if (samePath(here, mainCheckout())) {
    exitWithError(SCOPE, 'this is the main checkout: land from a worktree')
  }
  if (read('git status --porcelain')) {
    exitWithError(SCOPE, 'uncommitted changes: commit them first')
  }

  const attempt = (left: number): void => {
    step('git fetch --quiet origin', here)
    if (!isDryRun && read('git rev-list --count origin/main..HEAD') === '0') {
      exitWithError(SCOPE, 'nothing to land: origin/main has every commit')
    }
    if (!isDryRun && !runCommand('git rebase origin/main', { cwd: here })) {
      exitWithError(
        SCOPE,
        'the rebase stopped on a conflict: resolve it (CHANGELOG.md keeps both entries, newest first), `git rebase --continue`, then land again'
      )
    }
    if (isDryRun) {
      printStep(SCOPE, 'would run: git rebase origin/main')
      printStep(SCOPE, 'would run: git push origin HEAD:main')

      return
    }
    if (runCommand('git push origin HEAD:main', { cwd: here })) return
    if (left <= 1)
      exitWithError(SCOPE, 'the push was refused again: read the message above')
    printStep(SCOPE, 'push refused, main may have moved: rebasing again')
    attempt(left - 1)
  }
  attempt(LAND_ATTEMPTS)

  const sha = read('git rev-parse --short HEAD')
  printStep(
    SCOPE,
    isDryRun
      ? 'dry run: nothing pushed'
      : `landed ${sha} on main; CI: pnpm ci:watch ${sha}`
  )
}

/** Processes started from inside `path`, found by their command line: never by image name. */
const processesRunningFrom = (path: string) => {
  if (process.platform !== 'win32') return []
  const pattern = resolve(path).replaceAll("'", "''")
  const { stdout } = readCommand(
    `powershell -NoProfile -Command "Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -and $_.CommandLine.Replace('/', '\\').ToLower().Contains('${pattern.toLowerCase()}') -and -not $_.CommandLine.Contains('Get-CimInstance') } | ForEach-Object { $_.ProcessId }"`
  )

  return stdout.split(/\s+/).filter(Boolean)
}

const removeFolder = (path: string) => {
  if (isDryRun) {
    printStep(SCOPE, `would remove ${path}`)

    return
  }
  printStep(SCOPE, `removing ${path}`)
  if (process.platform === 'win32') {
    // the \\?\ prefix: pnpm's node_modules paths pass Windows' length limit
    step(
      `powershell -NoProfile -Command "Remove-Item -LiteralPath '\\\\?\\${resolve(path)}' -Recurse -Force"`,
      mainCheckout()
    )
  } else rmSync(path, { force: true, recursive: true })
}

const clean = (branch: string) => {
  const main = mainCheckout()
  const path = worktreePathOf(branch)
  const cwd = resolve(process.cwd()).toLowerCase()
  if (
    samePath(cwd, path) ||
    cwd.startsWith(join(resolve(path), '/').toLowerCase())
  ) {
    exitWithError(
      SCOPE,
      `run clean from the main checkout (${main}), not from ${path}`
    )
  }

  step('git fetch --quiet origin', main)
  if (existsSync(path) && read('git status --porcelain', path)) {
    exitWithError(
      SCOPE,
      `${path} has uncommitted changes: land or discard them first`
    )
  }
  if (read(`git branch --list ${branch}`, main)) {
    const unlanded = read(
      `git log --format="%h %s" origin/main..${branch}`,
      main
    )
    if (unlanded) {
      exitWithError(
        SCOPE,
        `${branch} has commits not on origin/main:\n${unlanded}`
      )
    }
  }

  const running = existsSync(path) ? processesRunningFrom(path) : []
  if (running.length > 0 && values['stop-servers'] !== true) {
    exitWithError(
      SCOPE,
      `processes still run from ${path} (PIDs ${running.join(', ')}): stop them, or pass --stop-servers`
    )
  }
  for (const pid of running) {
    // A tree-kill takes a listed child with its parent: one already gone
    // is skipped, where killing it again failed the whole clean-up.
    if (isDryRun || processesRunningFrom(path).includes(pid))
      step(`taskkill /T /F /PID ${pid}`, main)
  }

  if (existsSync(path)) removeFolder(path)
  step('git worktree prune', main)
  if (read(`git branch --list ${branch}`, main))
    step(`git branch -D ${branch}`, main)

  printStep(
    SCOPE,
    isDryRun ? 'dry run: nothing removed' : `cleaned ${branch}; still here:`
  )
  if (!isDryRun) runCommand('git worktree list', { cwd: main })
}

const sync = () => {
  const main = mainCheckout()
  step('git fetch --quiet origin', main)
  step('git merge --ff-only origin/main', main)
  printStep(
    SCOPE,
    isDryRun
      ? 'dry run: main checkout untouched'
      : `main checkout at ${read('git rev-parse --short HEAD', main)}`
  )
}

if (values.help) {
  process.stdout.write(`${USAGE}\n`)
  process.exit(0)
}

const [command, argument] = positionals
switch (command) {
  case 'new':
    cut(checkBranchName(argument))
    break
  case 'land':
    land()
    break
  case 'clean':
    clean(checkBranchName(argument))
    break
  case 'sync':
    sync()
    break
  default:
    usageError(
      command === undefined ? 'give a command' : `unknown command "${command}"`
    )
}
