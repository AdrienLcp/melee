# Worktrees, landing and processes on Windows

> **Unscoped on purpose**: it applies before a branch is started and after it
> lands, when no file of the repository is being read.

## Every session that writes works in its own worktree

`C:/git/melee` is the **main checkout**: sessions that only read run there,
and nothing is edited, committed or checked out in it. A session that changes
a file — code, docs, a rule — starts by cutting a branch from `origin/main`
into a worktree of its own, whether or not another session is running: a
sibling may start after you, and a shared tree is what made one session's
work in progress stop another's push.

**Nothing pushes the main checkout forward**, since every landing goes from a
worktree straight to `origin/main`. A session that reads it — a question, a
mockup, a dev server, `DESIGN.md` — first fast-forwards it, the one move it
takes: `pnpm worktree sync`.

Left behind, it serves the code of days ago as today's: mockups of the shelf
were once built on the box of stage 29, 39 commits after the neo-brutalist
redraw had landed.

`pnpm worktree new <branch>`, from the main checkout, cuts
`C:/git/wt-<branch>` from `origin/main`, installs it, copies the git-ignored
inputs (`apps/server/.dev.vars`, `.claude/skills/`,
`.claude/settings.local.json`) and leaves the empty `apps/game/dist` that
`wrangler dev` needs. What it encodes, for when it refuses:

- **Under `C:/git/wt-<branch>`**, short: a worktree under a deep temp folder
  pushes pnpm's `node_modules` paths past Windows' limit.
- **A worktree holds only what git tracks**, hence the copied inputs: the
  admin token `pnpm dev` needs, the vendored skills, the local settings.
- **`wrangler dev` exits on an assets folder that does not exist**; an empty
  one is enough for a dev stack, where Vite serves the pages. Start each half
  with `pnpm exec`, not `npx`, which looks for the binary in the wrong folder.
- **Its end-to-end servers take ports of their own.**
  `e2e/support/worktree-ports.ts` picks three ports from 20000–27799 by a
  hash of the checkout's path, so two worktrees run `pnpm test:e2e` or
  `pnpm validate` at the same time with no setup. Two paths that hash to the
  same slot fail at once on _is already used_: set `MELEE_E2E_PORT_SLOT`
  (0–2599) in one of them. The dev ports stay 3100 and 5273, and a second
  dev stack picks its own.

## Landing on `main`

The branch stays local: the work lands on `main` itself, with no pull
request.

1. The targeted tests of what changed — never `pnpm validate` or e2e locally (`CLAUDE.md`, _Commands_).
2. `pnpm worktree land`: fetch, rebase on `origin/main`, `git push origin
   HEAD:main`, rebasing again when `main` moved under the push. It stops on
   a rebase conflict: a conflict in `CHANGELOG.md` keeps both entries, the
   newest first; `git rebase --continue`, then land again.
3. `pnpm ci:watch` reads the commit's CI run — each job as it ends, then the
   failing log up to its error. It lasts as long as the slowest e2e shard:
   run it in the background. `--no-wait` says where it stands now.

**The pre-push hook** (`.githooks/pre-push`) runs `lint:ci`, `spell` and
`typecheck` over every file on disk, untracked ones included: a scratch file
left in the worktree stops the push like a committed one. It runs no test —
four minutes on a busy machine was too long for a hotfix — so the tests before
`main` are step 2's, and `/speed` skips them. Never `--no-verify`. CI reads a
commit once it has landed, and only the deploys refuse a red one —
`deploy-staging` needs `validate`, `deploy-production.yaml` checks its run.

**A file rewritten from Python on Windows** (`open(path, 'w')`) comes back
with CRLF line endings. The commit stores LF, but the format check reads the
copy on disk and refuses the push. Write with `newline='\n'`.

**Rebasing onto a `main` that deleted a module** the branch imports, or the
reverse: grep the new code for imports of every module either side removed.
Git replays both cleanly, and the build breaks on an import that no longer
resolves — step 2 is what catches it.

## Clean up as the work ends

Once the last push of the work is on `main` — in the same step that deletes
its handoff in `C:/git/melee/.handoff/` — the session removes everything it
made with `pnpm worktree clean <branch>`, from the main checkout. It refuses a
worktree with uncommitted changes or commits not on `origin/main` (a rebased
branch is never seen as merged, so that log is the check, and `-D` the
delete), and one a process still runs from: `wrangler dev` keeps its
`.wrangler/` SQLite files locked. `--stop-servers` kills those by their
process tree first — only processes whose command line names that worktree.
It removes the folder through the `\\?\` long-path prefix (`git worktree
remove` fails half-way on pnpm's `node_modules`), prunes, deletes the branch
and lists the worktrees left: only what other sessions hold.

## Processes

- **A dev server is stopped by its process tree**, by the PID that started
  it — `taskkill /T /F /PID <pid>` (`//T //F //PID` from Git Bash). Stopping
  the shell that ran `pnpm dev` leaves its `node` and `workerd` children
  holding 3100 and 5273. Never by image name: other sessions' servers and the
  user's own browser run under the same names.
- **Never rebuild `apps/game/dist` under a running `wrangler dev`**: it serves
  404 while the folder is emptied, then hangs. Stop it, build, start it again.
- **Git Bash rewrites an argument that starts with `/`** into a Windows path
  (`/ws/rooms` → `C:/Program Files/Git/ws/rooms`): prefix the command with
  `MSYS_NO_PATHCONV=1` when an argument is a URL path or a `/X` option.
- **A copy that may meet a junction dereferences it**:
  `cpSync(from, to, { dereference: true, recursive: true })`. pnpm and a
  worktree's copied data use junctions, and `cpSync` copying the junction
  itself fails with `EPERM`.
- **`wrangler dev --persist-to` takes a long path, never an 8.3 short one**
  (`C:/Users/ABCDEF~1/…`, what `%TEMP%` hands out): under one, D1 and the
  Durable Objects work and every rate limiter throws `internal error` inside
  miniflare, so `POST /api/rooms` answers 500 and the home page says _That
  did not go through_. Spell the folder out — `cygpath -ml <path>` in Git
  Bash.
- **Scratch files go in the session's own scratchpad**, never a fixed name in
  `/tmp`, which every session shares.
