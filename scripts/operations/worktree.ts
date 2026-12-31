import {
  cpSync,
  existsSync,
  readFileSync,
  rmSync,
  writeFileSync
} from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { setTimeout as wait } from 'node:timers/promises'
import { parseArgs } from 'node:util'

import { exitWithError, printStep, readCommand, runCommand } from './shell.ts'

/**
 * `pnpm worktree` — the life of a session's worktree, as
 * `.claude/rules/worktrees.md` lays it out: cut, land on `main`, clean up.
 *
 *   pnpm worktree new <branch>     cut C:/git/wt-<branch> from origin/main, install, copy the ignored inputs
 *   pnpm worktree land             from inside a worktree: rebase on origin/main, play CI on land/<branch>, push to main once green
 *   pnpm worktree clean <branch>   from the main checkout: remove a landed worktree and its branch
 *   pnpm worktree finish <branch>  from the main checkout: land, then clean once all is green
 *   pnpm worktree sync             fast-forward the main checkout to origin/main
 *
 * `land` and `finish` last as long as a CI run, so run them in the background. Landings of
 * this machine take turns. Markdown alone goes straight to main, and so does
 * --now, the hotfix's way past the suite.
 *
 * Every command takes --dry-run (prints what it would do, does nothing).
 * `clean` refuses a worktree with uncommitted changes, commits not on
 * origin/main, or a process still running from it; --stop-servers kills
 * those processes by their tree first.
 *
 * Needs git, pnpm for `new`, gh logged in for `land` and `finish`. Exits 0 when done, 1 when a step fails or
 * the state is refused, 2 on a bad command or option.
 */

const SCOPE = 'worktree'
const LAND_ATTEMPTS = 3
const TURN_POLL_MS = 10_000

/** Git-ignored files a dev stack or a session needs, copied from the main checkout. */
const IGNORED_INPUTS = [
  'apps/server/.dev.vars',
  '.claude/skills',
  '.claude/settings.local.json'
]

const USAGE = `Usage: pnpm worktree <new <branch> | land | clean <branch> | finish <branch> | sync> [--dry-run] [--now] [--stop-servers]

  new <branch>    cut C:/git/wt-<branch> from origin/main, pnpm install, copy the ignored inputs
  land            rebase the current worktree on origin/main, play CI on land/<branch>,
                  push to main once green, wait for staging (Markdown alone: straight to main)
  clean <branch>  remove a landed worktree, prune, delete its branch (run from the main checkout)
  finish <branch> land the worktree, then clean it once green; a red run leaves it as it is
                  (run from the main checkout)
  sync            fast-forward the main checkout to origin/main
  --dry-run       print what it would do, do nothing
  --now           with land: straight to main, the suite read after (a hotfix)
  --stop-servers  with clean or finish: kill the processes running from the worktree first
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
        now: { type: 'boolean' },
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

/** Whether this runs from inside `path`, a folder Windows then refuses to remove. */
const isRunFrom = (path: string) => {
  const cwd = resolve(process.cwd()).toLowerCase()

  return (
    samePath(cwd, path) ||
    cwd.startsWith(join(resolve(path), '/').toLowerCase())
  )
}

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

  printStep(SCOPE, `${isDryRun ? 'dry run: would be ready' : 'ready'}: ${path}`)
}

const isRunning = (pid: number) => {
  try {
    process.kill(pid, 0)

    return true
  } catch {
    return false
  }
}

const lockHolder = (path: string) => {
  try {
    return readFileSync(path, 'utf8')
  } catch {
    return ''
  }
}

/**
 * One landing at a time on this machine: a run fills GitHub's twenty runners,
 * so two side by side both take twice as long, and the second to end plays
 * again on a `main` the first moved. Returns what gives the turn back.
 */
const takeTurn = async (branch: string) => {
  // shortcut: whoever looks first takes a freed turn, not the longest waiting; a queue the day one starves
  const path = join(mainCheckout(), '.git', 'melee-land.lock')
  let waitedFor = ''
  while (true) {
    try {
      writeFileSync(path, `${process.pid} ${branch}`, { flag: 'wx' })
      break
    } catch {
      const holder = lockHolder(path)
      if (holder && !isRunning(Number.parseInt(holder, 10))) {
        rmSync(path, { force: true })
        continue
      }
      if (holder !== waitedFor) {
        printStep(SCOPE, `waiting for the landing of ${holder} (pid, branch)`)
        waitedFor = holder
      }
      await wait(TURN_POLL_MS)
    }
  }
  const release = () => {
    if (lockHolder(path) === `${process.pid} ${branch}`) rmSync(path)
  }
  process.on('exit', release)

  return release
}

/** The same code, Markdown aside: what is green for one is green for the other. */
const isSameCode = (from: string, to: string, cwd: string) =>
  readCommand(`git diff --quiet ${from} ${to} -- . ":(exclude)*.md"`, { cwd })
    .ok

/** Lands the worktree at `here`, and exits on anything short of green. */
const land = async (here: string) => {
  if (samePath(here, mainCheckout())) {
    exitWithError(SCOPE, 'this is the main checkout: land from a worktree')
  }
  if (read('git status --porcelain', here)) {
    exitWithError(SCOPE, 'uncommitted changes: commit them first')
  }
  const branch = checkBranchName(read('git branch --show-current', here))
  const trial = `land/${branch}`

  if (isDryRun) {
    step('git fetch --quiet origin', here)
    step('git rebase origin/main', here)
    const goesStraight =
      values.now === true || isSameCode('origin/main', 'HEAD', here)
    if (!goesStraight) {
      step(`git push origin +HEAD:refs/heads/${trial}`, here)
      printStep(SCOPE, `would wait for the CI run of ${trial} to be green`)
    }
    step('git push origin HEAD:main', here)
    printStep(SCOPE, 'dry run: nothing pushed')

    return
  }

  const rebase = () => {
    step('git fetch --quiet origin', here)
    if (read('git rev-list --count origin/main..HEAD', here) === '0') {
      exitWithError(SCOPE, 'nothing to land: origin/main has every commit')
    }
    if (!runCommand('git rebase origin/main', { cwd: here })) {
      exitWithError(
        SCOPE,
        'the rebase stopped on a conflict: resolve it (CHANGELOG.md keeps both entries, newest first), `git rebase --continue`, then land again'
      )
    }
  }

  rebase()
  const goesStraight =
    values.now === true || isSameCode('origin/main', 'HEAD', here)
  const giveTurnBack = goesStraight ? () => {} : await takeTurn(branch)

  let green = ''
  let refusals = 0
  while (true) {
    rebase()
    const sha = read('git rev-parse HEAD', here)
    if (!goesStraight && !(green && isSameCode(green, sha, here))) {
      step(`git push origin +HEAD:refs/heads/${trial}`, here)
      if (
        !runCommand(
          `node scripts/operations/ci-watch.ts ${sha} --branch ${trial} --fail-fast`,
          { cwd: here }
        )
      ) {
        exitWithError(
          SCOPE,
          `${trial} is not green, main is untouched. Fix, commit, land again; for a hiccup, gh run rerun <id> --failed, then land again`
        )
      }
      green = sha
      // main may have moved during the run: only what was tried goes on it
      continue
    }

    const hasTrial = read(`git ls-remote origin refs/heads/${trial}`, here)
    if (
      runCommand(
        `git push --atomic origin HEAD:main${hasTrial ? ` :refs/heads/${trial}` : ''}`,
        { cwd: here }
      )
    )
      break
    refusals += 1
    if (refusals >= LAND_ATTEMPTS)
      exitWithError(SCOPE, 'the push was refused again: read the message above')
    printStep(SCOPE, 'push refused, main may have moved: rebasing again')
  }
  giveTurnBack()

  const sha = read('git rev-parse --short HEAD', here)
  if (goesStraight) {
    printStep(SCOPE, `landed ${sha} on main; CI: pnpm ci:watch ${sha}`)

    return
  }
  printStep(SCOPE, `landed ${sha} on main; waiting for staging`)
  if (
    !runCommand(
      `node scripts/operations/ci-watch.ts ${sha} --branch main --fail-fast`,
      { cwd: here }
    )
  ) {
    exitWithError(SCOPE, `${sha} is on main, but its run there is red`)
  }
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
  if (isRunFrom(path)) {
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

/** `land` then `clean`, from outside the worktree since it goes at the end. */
const finish = async (branch: string) => {
  const path = worktreePathOf(branch)
  if (values.now === true) {
    usageError('finish waits for green: with --now, land, read the run, clean')
  }
  if (!existsSync(path)) exitWithError(SCOPE, `no worktree at ${path}`)
  if (isRunFrom(path)) {
    exitWithError(
      SCOPE,
      `run finish from the main checkout (${mainCheckout()}), not from ${path}`
    )
  }
  const current = read('git branch --show-current', path)
  if (current !== branch) {
    exitWithError(
      SCOPE,
      `${path} is on ${current || 'no branch'}, not ${branch}`
    )
  }

  await land(path)
  if (isDryRun) printStep(SCOPE, `would clean ${branch} once green`)
  else clean(branch)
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
    await land(read('git rev-parse --show-toplevel'))
    break
  case 'clean':
    clean(checkBranchName(argument))
    break
  case 'finish':
    await finish(checkBranchName(argument))
    break
  case 'sync':
    sync()
    break
  default:
    usageError(
      command === undefined ? 'give a command' : `unknown command "${command}"`
    )
}
