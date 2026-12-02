# Updating the dependencies

Brings every dependency of every workspace package, pnpm itself and Biome's
configuration to their latest.

Prerequisites: on `main`, everything committed; Node 26 (`node --version`).

```powershell
pnpm deps:upgrade
```

It runs `corepack use pnpm@latest`, `pnpm -r up -L` (every dependency to its
latest, majors included, in the root and in each of `apps/*` and
`packages/*`) and `biome migrate --write`.

Then:

1. Read `git diff -- '**/package.json'`: for each version whose first number
   changed (or second, under 1.0), read the package's release notes for
   breaking changes. Three need more than that:
   - **TypeScript** stays on the native 7.x line; a tool that needs the
     JavaScript compiler API would pin it back (`.claude/CLAUDE.md`).
   - **Wrangler** may move the `compatibility_date` it accepts: bump it in
     `apps/server/wrangler.jsonc` deliberately, never as a side effect.
   - **`@adrienlcp/*`** are Adrien's own bricks: a change to one is made in
     its repository, and lands here only as this bump.
2. Check everything:

   ```powershell
   pnpm validate
   ```

   Expected: lint, spelling, build, typecheck and tests with coverage all
   pass. A dependency reaches every screen, so the end-to-end journeys run in
   CI after the push: read that run before trying staging.
3. Commit, then `pnpm ship` ([deploying.md](deploying.md)), and try staging
   before production.

The CI actions (the `uses:` lines under `.github/`) are not touched by this
command. Each is pinned to a full commit SHA with its `# vX.Y.Z` beside it,
and the repository refuses any action that is not
(`sha_pinning_required`): Dependabot's weekly `github-actions` pull request
moves the pin and the comment together (`.github/dependabot.yml`). By hand,
take the SHA a release tag points at, never the tag:

```powershell
gh api repos/<owner>/<action>/commits/<tag> -q .sha
```

The two images CI runs, actionlint and gitleaks, are pinned by `@sha256:`
digest the same way; Dependabot does not move those, so bump them here.

Dependabot also opens a weekly grouped pull request of the npm minor and
patch bumps, and a security pull request as soon as an advisory has a fix.
Either one is checked out, validated and landed on `main` like any other
change; what a fix may wait is in [vulnerabilities.md](vulnerabilities.md).

## Common errors

| Symptom                                     | Fix                                                                                                                                                                        |
| ------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ERR_PNPM_PEER_DEP_ISSUES` or peer warnings | A package has not caught up with a new major of its peer. Hold the peer one major back in `package.json` (`"name": "^<previous major>"`), `pnpm install`, and retry later. |
| Biome errors after the upgrade              | Run `pnpm lint` (it fixes what it can), then read what remains: a new rule, or a renamed option `biome migrate` could not move.                                            |
| Playwright cannot launch Chromium           | Playwright moved to a new browser build: `pnpm exec playwright install chromium`.                                                                                          |
| TypeScript errors in code nobody touched    | A dependency's types changed: read its release notes; fix the call sites.                                                                                                  |
| `corepack` refuses to download pnpm         | `corepack enable` (as administrator once), or update Node.                                                                                                                 |
| Something breaks and there is no time       | `git checkout -- '**/package.json' pnpm-lock.yaml`, then `pnpm install`: back to the previous versions.                                                                    |
