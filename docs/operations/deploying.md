# Deploying

Two Workers on Cloudflare, built from the same commit by the same config
(`apps/server/wrangler.jsonc`):

| Environment | Address                               | Worker          | Deployed by                                         |
| ----------- | ------------------------------------- | --------------- | --------------------------------------------------- |
| staging     | `https://staging.melee.adrienlcp.com` | `melee-staging` | every push to `main`, once CI is green: `pnpm ship` |
| production  | `https://melee.adrienlcp.com`         | `melee`         | `deploy-production.yaml`, run by hand, and only     |

Each has its own Durable Objects and its own D1 database: a room opened on
staging does not exist in production, and a test evening never reaches a real
table. Staging answers `Disallow: /` in `robots.txt` (`INDEXABLE=false`), and
the analytics server refuses its origin, so it is neither listed nor counted. It
alone plays the games on trial (`TRIAL_GAMES=true`, `trialGames`), which
production refuses.
Nothing is built or deployed from this machine.

## Ship to staging — `pnpm ship`

Prerequisites: on `main`, everything committed, `origin/main` pulled, `gh`
logged in ([README.md](README.md)).

```powershell
pnpm ship
```

Expected: `git push` output, then `ship: pushed; watching CI run <id>`, the
run's jobs ticking green — checks, the end-to-end shards, Lighthouse,
`validate`, then `deploy-staging` — and
`ship: deployed to https://staging.melee.adrienlcp.com`, followed by the
command that puts it in production. The run takes about as long as its
slowest end-to-end shard. Check the commit staging runs:

```powershell
curl.exe -s https://staging.melee.adrienlcp.com/api/health
```

`build` is the short commit.

| Error                                                | Fix                                                                                                                     |
| ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `only main deploys`                                  | `git switch main`, merge or cherry-pick the work there.                                                                 |
| `the working tree has uncommitted changes`           | Commit (or `git stash`) first. Another session's files count too: wait for it to commit.                                |
| `origin/main has commits this checkout lacks`        | `git pull --rebase`, then `pnpm validate`, then `pnpm ship`.                                                            |
| `nothing to ship`                                    | Every commit is already pushed. To re-deploy staging on the same commit: `gh workflow run ci.yaml`.                     |
| `the CI run failed`                                  | Open the run link it prints; see [troubleshooting.md](troubleshooting.md).                                              |
| `pushed; follow the deploy on …/actions`             | `gh` is missing or logged out; the push is done, watch the page. `gh auth login` fixes it for next time.                |
| The push stops on `lint:ci`, `spell` or `typecheck`  | The pre-push hook checks every file on disk, untracked ones included: fix it, or wait for the session whose file it is. |
| Green run, `deploy-staging` skipped its deploy steps | A newer commit reached `main` during the run: only the head of `main` deploys, and its own run does it.                 |

## Put a commit in production

Production gets nothing on a push. Once staging has been tried, which means
every line of the go-live checklist holds.

### Go-live checklist

Before:

1. Staging serves the commit:
   `curl.exe -s https://staging.melee.adrienlcp.com/api/health` gives its
   short sha as `build`.
2. One round played on staging end to end, from a phone and a second screen:
   the code typed, a seat taken, an answer sent, the reveal and the board.
3. A table opened on staging before the push reconnected on its own after
   the deploy, its seats and scores kept.
4. The migrations the range adds are additive:
   `git diff --stat <production build>..<commit> -- apps/server/migrations`
   shows only new files, and none drops or renames a column — a rollback
   leaves them applied.
5. A `PROTOCOL_VERSION` bump in the range
   (`git diff <production build>..<commit> -- packages/protocol/src/version.ts`)
   is one the range meant: every screen open in production reloads once
   onto the new build.

After:

6. The command below ends on `production serves <commit>`, and
   `curl.exe -s https://melee.adrienlcp.com/api/health` agrees.

`<production build>` is what `https://melee.adrienlcp.com/api/health` answers
before the deploy.

```powershell
pnpm deploy:production
```

deploys the commit staging runs, and

```powershell
pnpm deploy:production --commit abc1234
```

any commit of `main`. `--dry-run` prints what it would start and starts
nothing. It runs `deploy-production.yaml` (the same as **Actions → Deploy
production → Run workflow** on GitHub), follows the run, then reads
`/api/health`.

A deploy cuts every socket, so the command first reads `rooms_live` and
refuses while a table plays: a room holding a seat that moved in the last
fifteen minutes. It names the tables; wait for them to end, or pass `--force`
(also the way past a wrangler that cannot read D1).

The workflow refuses a commit that is not on `main` or has no green `validate`
run, then builds that commit, applies the D1 migrations, deploys it and
probes it (`scripts/operations/probe.ts`: the build `/api/health` reports, the
`/fr` shell and one of its scripts with their cache headers, a room lookup) —
about two minutes. `deploy-staging` ends on the same probe.

Each production deploy then gets a GitHub release, tagged
`prod-<date>-<time>-<short sha>`, whose notes list the subjects of the commits
since the release before, or say it rolled back: `gh release list` is what
production ran, and when. `CHANGELOG.md` keeps its single `Unreleased` block.

Expected: the run's steps ticking green, then
`deploy:production: production serves <commit>: https://melee.adrienlcp.com — finish the go-live checklist: docs/operations/deploying.md`,
whose last step is the checklist's sixth line.

A room in progress survives a deploy: its Durable Object keeps its state and
the screens reconnect.

| Error                                | Fix                                                                                     |
| ------------------------------------ | --------------------------------------------------------------------------------------- |
| `production serves …, expected …`    | A newer run deployed after this one: `gh run list --workflow deploy-production.yaml`.   |
| `<sha> is not on main`               | Only a commit of `main` goes to production: push it there first.                        |
| `<sha> predates the room secrets …`  | See _Roll back_: close the live rooms or wait a day, then `-f older-than-digests=true`. |
| `<sha> has no green validate run`    | Its CI run failed or is still running: wait, or fix and ship again.                     |
| `Authentication error [code: 10000]` | The Cloudflare token expired or lost a permission: renew it ([secrets.md](secrets.md)). |

## Roll back

The same command, with the last good commit:

```powershell
pnpm deploy:production --commit <last good commit>
```

When even two minutes is too long, `pnpm exec wrangler rollback` from
`apps/server`, in a terminal set up as in [hosting.md](hosting.md), _Worker
secrets_, puts the previous version back at once, with no build — the one
command run from a laptop, since it ships nothing new. The next run of the
workflow replaces it, so follow it with a proper deploy of the fix. A
migration already applied stays: migrations are additive for that reason.

**Never behind the room secrets kept as digests** — a commit without
`apps/server/src/domain/room/stored-secrets.ts` — while a room is live. A room
written since keeps its host token, console and seats as digests alone, which
the older Worker reads as no token at all: the room code would admit a wall,
and its clip is the answer. The workflow refuses such a commit; close every
live room or wait a day (a room lives no longer), then run it with
`-f older-than-digests=true`. `wrangler rollback` has no such guard: it is
for the version just before, never one behind that commit.

### Rehearse it on staging

The same workflow deploys to staging when asked, so the rollback is tried
where no table is playing:

```powershell
gh workflow run deploy-production.yaml -f environment=staging -f commit=<an older commit of main>
```

Expected: the run green, its probe on the older commit, and
`curl.exe -s https://staging.melee.adrienlcp.com/api/health` giving that
commit as `build`. `gh workflow run ci.yaml --ref main` puts staging back on
the head. No release is cut for staging. Not rehearsed yet: write the date
here once it has been, with `wrangler rollback --env staging` tried in the
same sitting.

## Nothing else is deployed from a laptop

`wrangler deploy` from a checkout ships whatever the working tree holds,
uncommitted changes included, and stamps no commit. Both environments are
deployed by CI only, with the `CLOUDFLARE_ACCOUNT_ID` repository secret and
each environment's own `CLOUDFLARE_API_TOKEN`, written by `pnpm secrets:sync`
([secrets.md](secrets.md)). The last resort when CI cannot deploy is in
[hosting.md](hosting.md), _Deploy by hand_.
