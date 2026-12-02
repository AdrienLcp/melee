# Handoff — local checks before a push

_Saved 2026-12-02 · C:/git/melee, on `main`, nothing uncommitted for this work_

## Goal

Adrien, 2026-12-02: the e2e workers "prennent trop de ressources sur mon
PC" — can they be limited, and should a session run only the tests it
changed before pushing, and let CI run the whole suite? Make the local check
cheap without letting a broken screen reach staging.

## What was measured

- `pnpm test:e2e` locally: 291 tests on 4 workers (`fullyParallel`, the
  `layouts` project takes every worker), about 12 s each, about 16 minutes in
  all. One worker would be about an hour.
- On a loaded machine 6 of the first 257 failed with no code at fault: the
  server stopped answering (home page disabled, "On te trouve une place…",
  connection resets in the `[WebServer]` log). All passed in CI.
- CI already runs every spec over 7 shards (`.github/workflows/ci.yaml`,
  `e2e` matrix), and `deploy-staging` needs every shard green, so a push that
  breaks a screen never deploys.

## Decided (the recommendation Adrien answered with "prépare le handoff")

1. **Locally, before a push**: lint, spell, build, typecheck and the unit
   tests — what `validate` runs minus e2e — plus **only the e2e specs the
   change touches** (`pnpm test:e2e e2e/<spec>.spec.ts`, or `--grep '<title>'`).
   **No e2e at all** when the change cannot show on a screen (a question
   bank, a server rule, a doc).
2. **The whole e2e suite runs in CI only.** A session reads the CI result
   after the push (`gh run watch`) and fixes a red shard on sight.
3. **Local workers capped at 2** in `e2e/playwright.config.ts`
   (`workers: process.env.CI ? undefined : 2` on the `layouts` project, or the
   top-level `workers`), so a full local run, when one is really wanted, stays
   usable beside the rest of the machine (about 30 minutes). CI keeps its own.

## Next steps

1. `e2e/playwright.config.ts`: cap local workers at 2 as above, with the why.
2. `package.json`: give the local check a script of its own (e.g.
   `validate:local` = everything `validate` runs but `test:e2e`), or take e2e
   out of `validate` — check what CI's `validate` job calls first, it must
   keep running the full gate there.
3. Rewrite the doctrine that says otherwise:
   - `.claude/CLAUDE.md` _Commands_: "`pnpm validate` … run before saying
     something works" → the local check plus the touched specs, the whole
     suite left to CI.
   - `.claude/rules/e2e.md` (line 14 prefers `validate` because it builds
     first — keep the build-first point for a spec run alone).
   - the memory `one-validate-at-the-end.md` in
     `C:/Users/AdrienLacourpaille/.claude/projects/C--git-melee/memory/`.
   - any skill or doc under `.claude/` or `docs/` that tells a session to run
     the full `pnpm test:e2e` / `pnpm validate` before a push
     (`grep -rn "validate\|test:e2e" .claude docs`).
4. Run the new local check once, push, watch CI green, delete this file.

## Context

- Rule 0 (motion filmed) and rule 4 (UI verified in a real browser, muted)
  are untouched: they are about driving the screen a change touches, which
  stays local.
- Lighthouse no longer gates performance (`0eb6cc4e`), so it is no reason to
  run anything heavy locally either.
