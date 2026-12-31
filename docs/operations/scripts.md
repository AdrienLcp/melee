# Scripts

Every procedure that is the same each time is one command. A session runs it
and reads its summary; anyone runs it the same way without one. `--help` on any
of them but `deps:upgrade` (a chain of pnpm commands, which runs anyway) prints
its usage and runs nothing.

A command does the one action it is named after. A check before or after it is
a command of its own, named in the `--help` of the first.

| Command                                                       | What it answers                                                                                                                     | Writes?                                                            |
| ------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| `pnpm worktree new <branch>`                                  | A worktree `C:/git/wt-<branch>` cut from `origin/main`, installed, ready for dev                                                    | A folder and a branch; `--dry-run` prints them                     |
| `pnpm worktree land [--now]`                                  | The worktree's commits played in CI on `land/<branch>`, on `main` once green, then on staging; `--now` skips the wait, for a hotfix | Pushes `land/<branch>`, then `main` (deploys staging); `--dry-run` |
| `pnpm worktree clean <branch>`                                | A landed worktree and its branch gone, the worktrees left                                                                           | Deletes; refuses anything not landed; `--dry-run`                  |
| `pnpm worktree finish <branch>`                               | `land`, then `clean` once all is green; a red run leaves the worktree as it is                                                      | What the two do; `--dry-run`                                       |
| `pnpm worktree sync`                                          | The main checkout fast-forwarded to `origin/main`                                                                                   | The main checkout, fast-forward only                               |
| `pnpm ci:watch [<sha>] [--workflow <file>] [--branch <name>]` | A commit's CI run, job by job, and the failing log up to its error; `--fail-fast` stops at the first red job                        | No                                                                 |
| `pnpm ship`                                                   | `main` pushed from the main checkout, its run followed to the staging deploy                                                        | Pushes `main`                                                      |
| `pnpm deploy:production`                                      | The production deploy of a commit of `main` started, nothing else                                                                   | Production; `--dry-run`                                            |
| `pnpm deploy:check`                                           | The last production deploy followed to its end, and the commit production serves                                                    | No                                                                 |
| `pnpm tables:live`                                            | The tables playing in production right now                                                                                          | No (reads D1 with the `cf` login)                                  |
| `pnpm usage [--days <n>]`                                     | What the Cloudflare account spent each day against the Free plan's daily ceilings, Melee's share beside the account's               | No (reads analytics with the `Cloudflare Pages token` entry)       |
| `pnpm storage [--alert-at <percent>]`                         | What each project holds of the 5 GB the Cloudflare account shares; to see who fills it                                              | No (reads Cloudflare with the `Cloudflare Pages token` entry)      |
| `pnpm rollback:drill`                                         | Whether this commit and the last two production releases pick up each other's rooms mid-round                                       | No (temp worktrees, local Workers)                                 |
| `pnpm deploy:table <url>`                                     | What a deploy does to a table in play there: drops, notice, clip, rounds, late guests                                               | A room on that origin; films under the temp folder                 |
| `pnpm secrets:sync`                                           | The deploy secrets of GitHub written from Bitwarden                                                                                 | GitHub secrets                                                     |
| `pnpm worker:secret <NAME> "<entry>" --env <e>`               | A secret one Worker reads, set from its Bitwarden entry                                                                             | The Worker's secret; `--dry-run`                                   |
| `pnpm reports [<query>]`                                      | The error reports of production (`--env staging`, `--local`)                                                                        | Only `delete <id>`                                                 |
| `pnpm stats`                                                  | The figures `/admin` draws, as text or JSON                                                                                         | No                                                                 |
| `node scripts/operations/probe.ts <url> [<sha>]`              | What a deployed Melee serves: build, shell, cache headers, a room lookup                                                            | No                                                                 |
| `pnpm deps:upgrade`                                           | pnpm and every dependency at its latest                                                                                             | `package.json` files and the lockfile                              |
| `pnpm lighthouse`                                             | The app built, then its Lighthouse scores                                                                                           | `dist`, reports under `.lighthouseci`                              |
| `pnpm scale:measure`                                          | Where each _To scale_ figure stands in its grid                                                                                     | `scale-figures.json`                                               |
| `pnpm tiles:measure`                                          | How much of each flag a sliding tile shows                                                                                          | `tile-flags.ts` of the sliding-tiles puzzle                        |

The banks the server deals are rebuilt by hand, never by the build, from
`apps/server` (`pnpm --filter @melee/server <command>`). Each writes its JSON
under `apps/server/src/infrastructure/questions/` and reads the network (cached
under `apps/server/scripts/.cache/`) unless said otherwise.

| Command                               | When to run it                                                      | Writes                                                  |
| ------------------------------------- | ------------------------------------------------------------------- | ------------------------------------------------------- |
| `questions:build`                     | An upstream pack changed, or a repair was added; cold, half an hour | `question-bank.json`                                    |
| `flags:build`                         | After bumping `flag-icons`                                          | `flag-bank.json`, `apps/game/public/flags/`             |
| `capitals:build`                      | After `flags:build`                                                 | `capital-bank.json`                                     |
| `silhouettes:build`                   | After `flags:build` (no network)                                    | `silhouette-bank.json`, `apps/game/public/silhouettes/` |
| `silhouettes:drawings`                | After drawing a silhouette (no network)                             | `apps/game/public/silhouettes/`                         |
| `logic:figures`                       | After drawing a logic figure (no network)                           | `logic-bank.json`, `apps/game/public/figures/`          |
| `quantities:build`                    | To refresh the estimate's quantities                                | `quantity-bank.json`                                    |
| `pictures:build`                      | After adding pictured rows                                          | `picture-bank.json`, `apps/game/public/pictures/`       |
| `blacksquare:build`                   | After changing a black square theme                                 | `black-square-bank.json`                                |
| `words:build [<folder>] [languages…]` | After downloading new word lists by hand (no network)               | `word-bank-<language>.json`                             |

## Prerequisites

Node 26 and pnpm through corepack; `gh` logged in for anything that reads or
starts a run; the Bitwarden CLI unlocked for `secrets:sync`, `worker:secret`, `stats` and
the remote `reports` ([secrets.md](secrets.md)). `pnpm worktree` and `ci:watch`
need nothing else.

## Exit codes

`0` done, `1` a step failed or the state was refused (the message says
which, and what to do), `2` a bad command or option. `ci:watch --no-wait`
exits `3` while the run is still going.

The rules a worktree follows, and why each step is there:
`.claude/rules/worktrees.md`.
