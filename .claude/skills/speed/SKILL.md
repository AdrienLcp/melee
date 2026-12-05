---
name: speed
description: Hotfix rapide sur Melee — la tâche, un commit, push direct sur main, sans validate ni e2e.
disable-model-invocation: true
---

# Speed: a hotfix straight to `main`

Adrien typed `/speed`: the change is small and he judges it safe. Do the task
and land it, nothing more.

1. **Worktree** — cut one as `worktrees.md` says (fetch, `worktree add` from
   `origin/main`, `pnpm install`). It is the one ceremony kept: other
   sessions push from this machine too.
2. **The change** — the task alone, plus its `CHANGELOG.md` entry. A string
   goes in every dictionary, as always.
3. **Land** — commit, `git rebase origin/main`, `git push origin HEAD:main`.
   No `pnpm validate`, no e2e, no browser pass: the pre-push hook's lint,
   spell and typecheck are the whole gate. A hook failure is fixed and
   pushed again.
4. **Clean up** — remove the worktree and the branch (`worktrees.md`, _Clean
   up as the work ends_).

Done when the commit is on `origin/main` and `git worktree list` no longer
shows this one. The reply gives the commit hash in one line; CI reads it
after the push, and the next session opens on that run.
