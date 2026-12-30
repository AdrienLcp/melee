# Vulnerabilities

How an advisory on a dependency is found, how long its fix may wait, and the
ones accepted for now, each with its date.

## Where they show up

- **Every CI run** (`checks` in `.github/workflows/ci.yaml`): a critical
  advisory on a production dependency (`pnpm audit --prod --audit-level
  critical`) turns the run red, so staging is not deployed. Every high
  advisory of the whole tree is written to the run's summary, without
  blocking.
- **Every Monday** (`.github/workflows/audit.yaml`): the same two audits with
  no push needed, and no deploy. A red run mails the owner.
- **GitHub's security alerts** (alerts and automated security fixes are
  on): an alert on the repository's _Security_ tab, and a pull request as
  soon as a fixed version exists. Every other bump is made by hand
  ([updating-dependencies.md](updating-dependencies.md)).

Locally: `pnpm audit` for everything, `pnpm audit --prod` for what reaches the
Worker and the page.

## How long a fix may wait

Counted from the day the advisory is published. A **production** dependency
is one `pnpm audit --prod` lists: it runs in the Worker or in a player's
browser. A **dev** dependency only runs on a workstation or a CI runner
(the Worker's local server, Lighthouse, Playwright, the build).

| Severity | Production dependency                 | Dev dependency                           |
| -------- | ------------------------------------- | ---------------------------------------- |
| Critical | Same day: CI is red until it is fixed | 7 days                                   |
| High     | 7 days                                | 30 days, or accepted below with a reason |
| Moderate | 30 days                               | Next `pnpm deps:upgrade`, or accepted    |
| Low      | Next `pnpm deps:upgrade`              | Next `pnpm deps:upgrade`                 |

The fix, in order of preference: bump the direct dependency
([updating-dependencies.md](updating-dependencies.md)); bump the parent that
pins the vulnerable one; an `overrides:` entry in `pnpm-workspace.yaml` to a
patched version **of the same major**, with a comment naming the advisory
and when to drop it. `minimumReleaseAge` holds a fresh release back a day;
that day is never skipped for a fix.

When no fix exists, or the only fix is a major the parent does not accept,
the advisory is accepted in the table below with its date, why it does not
reach a player, and the next date to look again.

## Accepted

| Date       | Advisory                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | Package and path                                                              | Why it is accepted                                                                                                                      | Look again |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| 2026-12-23 | high [GHSA-42h4-gpjh-8xhf](https://github.com/advisories/GHSA-42h4-gpjh-8xhf), [GHSA-67qx-9g9r-35qr](https://github.com/advisories/GHSA-67qx-9g9r-35qr); moderate [GHSA-qx47-vpjg-465w](https://github.com/advisories/GHSA-qx47-vpjg-465w), [GHSA-f3vc-4w2g-4762](https://github.com/advisories/GHSA-f3vc-4w2g-4762), [GHSA-5pwf-qwq7-cwxj](https://github.com/advisories/GHSA-5pwf-qwq7-cwxj), [GHSA-pvqx-4ghw-x6gp](https://github.com/advisories/GHSA-pvqx-4ghw-x6gp) | `domutils` 3.2.2, `linkedom > htmlparser2`, also under `@adrienlcp/prerender` | Dev only: it reads the pages this build writes, never a player's text. The fix is domutils 4.1, a major htmlparser2 10 does not accept. | 2027-01-23 |

## Fixed

| Date       | Advisory                                                                                                                                                                                                                                                                                                                                | What fixed it                                                                                                 |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| 2026-12-23 | moderate [GHSA-3g3m-2fjr-6pw4](https://github.com/advisories/GHSA-3g3m-2fjr-6pw4), [GHSA-qxr8-q827-836c](https://github.com/advisories/GHSA-qxr8-q827-836c), [GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249), [GHSA-c859-jr93-m5j4](https://github.com/advisories/GHSA-c859-jr93-m5j4), `glob` and `minimatch` | `@lhci/cli` 0.18, whose `lighthouse` no longer pulls the vulnerable versions                                  |
| 2026-12-02 | high [GHSA-37g9-w4hg-h9qr](https://github.com/advisories/GHSA-37g9-w4hg-h9qr), `ws` < 8.23.0                                                                                                                                                                                                                                            | `ws` 8.23.1 as the server's dev dependency; Wrangler 4.177, whose miniflare pins 8.23.1, retired the override |
| 2026-12-02 | high [GHSA-c475-qrg2-pj4r](https://github.com/advisories/GHSA-c475-qrg2-pj4r) and two moderate, `basic-ftp`                                                                                                                                                                                                                             | `@lhci/cli` 0.16.1, whose `lighthouse` no longer pulls it                                                     |
