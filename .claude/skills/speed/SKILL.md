---
name: speed
description: Hotfix rapide sur Melee — la tâche, un commit, push direct sur main, sans validate ni e2e.
disable-model-invocation: true
---

# Speed: a hotfix straight to `main`

Adrien typed `/speed`: the change is small and he judges it safe. Do the task
and land it, nothing more.

1. **Worktree** — `pnpm worktree new <branch>` from the main checkout. It is
   the one ceremony kept: other sessions push from this machine too.
2. **The change** — the task alone, plus its `CHANGELOG.md` entry. A string
   goes in every dictionary, as always.
3. **Land** — commit, then `pnpm worktree land --now`. No `pnpm validate`, no
   e2e, no browser pass: the pre-push hook's lint, spell and typecheck are
   the whole gate. A hook failure is fixed and landed again.
4. **Clean up** — `pnpm worktree clean <branch>` from the main checkout.

Done when the commit is on `origin/main` and `git worktree list` no longer
shows this one. The reply gives the commit hash in one line. Then
`pnpm ci:watch <sha>` in the background, from the main checkout: a red run is
fixed or reverted at once, since every other session's landing is rebased on
this commit.
