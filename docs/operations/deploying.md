# Deploying

Two Workers on Cloudflare, built from the same commit by the same config
(`apps/server/wrangler.jsonc`):

| Environment | Address                               | Worker          | Deployed by                                                       |
| ----------- | ------------------------------------- | --------------- | ----------------------------------------------------------------- |
| staging     | `https://staging.melee.adrienlcp.com` | `melee-staging` | every green commit of `main`: `pnpm worktree land` or `pnpm ship` |
| production  | `https://melee.adrienlcp.com`         | `melee`         | `deploy-production.yaml`, run by hand, and only                   |

Each has its own Durable Objects and its own D1 database: a room opened on
staging does not exist in production, and a test evening never reaches a real
table. Staging answers `Disallow: /` in `robots.txt` (`INDEXABLE=false`), and
its pages load no audience tracker (`apps/game/index.html`), whose collector
would refuse its origin: it is neither listed nor counted. It alone plays the games on trial (`TRIAL_GAMES=true`, `trialGames`), which
production refuses.
Nothing is built or deployed from this machine.

## Ship to staging — `pnpm ship`

From a worktree, `pnpm worktree land` does this and plays the suite before
`main` has the commit ([scripts.md](scripts.md)). `pnpm ship` is for work
committed in the main checkout: it pushes `main` first and reads the suite
after, so a red run is on `main` until it is fixed.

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
| Green run, `deploy-staging` skipped its deploy steps | A newer commit of `main` went green during the run: staging takes the newest green one, and its own run deploys it.     |

## Put a commit in production

Production gets nothing on a push. It is deployed once every line of
the go-live checklist holds.

### Go-live checklist

Before:

1. Staging serves the commit:
   `curl.exe -s https://staging.melee.adrienlcp.com/api/health` gives its
   short sha as `build`.
2. One round played end to end on a local copy of the commit, never on
   staging, whose requests are production's (`docs/browser-driving.md`,
   _Local, never staging_), from a phone and a second screen: the code typed,
   a seat taken, an answer sent, the reveal and the board.
3. Only when the range changes how a room is stored or a socket kept, and
   Adrien agrees to spend the requests: a table opened on staging before the
   push kept playing through the deploy, its seats and scores kept
   (`pnpm deploy:table` films it).
4. The migrations the range adds are additive:
   `git diff --stat <production build>..<commit> -- apps/server/migrations`
   shows only new files, and none drops or renames a column — a rollback
   leaves them applied.
5. A `PROTOCOL_VERSION` bump in the range
   (`git diff <production build>..<commit> -- packages/protocol/src/version.ts`)
   is one the range meant: a screen open in production that cannot read
   the new views reloads once onto the new build.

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

A deploy that keeps production's `PROTOCOL_VERSION` goes at any hour: no
table sees it (_What a deploy does to a table_ below). One that changes it
may reload a screen mid-round, so the command then reads `rooms_live` and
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

### What a deploy does to a table

Measured on staging on 2026-12-21 with `pnpm deploy:table`, a blind test
playing on a console and two phones across three deploys — the previous
production release, the one before it (protocol 104 → 103), and back to the
head (103 → 104):

- **No socket dropped**, in any of them, over six to eight minutes each: the
  rounds, their clocks, the clip and the scores went on as if nothing
  happened. Cloudflare defers a Durable Object's code update until it
  hibernates between two frames (five minutes at most by default), and a
  socket accepted through the hibernation API stays connected across it.
- **The room takes the new code within half a minute**: a screen joining
  thirty seconds after the deploy was welcomed by the new protocol.
- **The screens already there keep their page**, so after a protocol change
  they read views the new code writes. A view they cannot decode used to be
  dropped in silence, a frozen screen; they now reload onto the new build
  (`reloadOnUnreadableView`), the seat coming back with its session. That
  reload is the one thing a table can see of a deploy, and only of one that
  changes `PROTOCOL_VERSION`: filmed on a phone mid-round, about 0.9 s of the
  page's skeleton (never a blank page) under _Mise à jour…_
  (`isBootedOntoNewBuild`), then the same question back, its clock having
  run on.
- **A screen arriving inside that half-minute** loads the new page against
  the old code and is refused `protocol_version_mismatch`; having just
  reloaded, it now tries again on the reconnect backoff instead of showing a
  refusal.

A deploy therefore needs no wait for a quiet hour unless the protocol
changes, which is what `pnpm deploy:production` checks.

| Error                                | Fix                                                                                     |
| ------------------------------------ | --------------------------------------------------------------------------------------- |
| `production serves …, expected …`    | A newer run deployed after this one: `gh run list --workflow deploy-production.yaml`.   |
| `<sha> is not on main`               | Only a commit of `main` goes to production: push it there first.                        |
| `<sha> predates the room secrets …`  | See _Roll back_: close the live rooms or wait a day, then `-f older-than-digests=true`. |
| `<sha> has no green validate run`    | Its CI run failed or is still running: wait, or fix and ship again.                     |
| `Authentication error [code: 10000]` | The Cloudflare token expired or lost a permission: renew it ([secrets.md](secrets.md)). |

## Roll back

A rollback of one or two versions is safe by construction, and CI holds it
so: `rollback-drill` (`pnpm rollback:drill`), a job `validate` waits for,
runs this commit's Worker under `wrangler dev`, opens a table of every
shelved game and plays each into the middle of a round (a buzz holding the
floor, a pause, a reveal, every game's round in play), stops it, starts the
last production release on the same Durable Object storage, and has every
screen come back with its session: same phase, same round, same seats and
scores, and a room that still answers its console. It does the same with the
release before that, and the other way round (the release writing, this
commit reading), which is the deploy itself. A commit that would break one of
them never reaches staging, so never production.

A change one-way on purpose — a stored field an older Worker misreads, as
the room secrets kept as digests were — names its commit in
`scripts/operations/rollback-floor`: the releases older than it are no
rollback target, and the drill skips them. Say so here, as the digests do
below.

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
the head. No release is cut for staging. Rehearsed on 2026-12-21, one
version back and two (`41273c3`, then `c78b42e`), each under a table in
play: both green, and the table never noticed. `wrangler rollback --env
staging` was not tried in that sitting.

## Nothing else is deployed from a laptop

`wrangler deploy` from a checkout ships whatever the working tree holds,
uncommitted changes included, and stamps no commit. Both environments are
deployed by CI only, with the `CLOUDFLARE_ACCOUNT_ID` repository secret and
each environment's own `CLOUDFLARE_API_TOKEN`, written by `pnpm secrets:sync`
([secrets.md](secrets.md)). The last resort when CI cannot deploy is in
[hosting.md](hosting.md), _Deploy by hand_.
