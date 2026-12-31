# AGENTS.md

Entry point for coding agents working in **Melee** (a pnpm monorepo of party games sharing one room, one QR code, and one set of screens).

**Source of truth:** `.claude/CLAUDE.md` and `.claude/rules/` stay authoritative. Do not duplicate their full text here — this file stays compact so agents with per-file rule caps (for example 24 KB) never truncate silently, and routes you to the exact files to read before editing.

## Start here

1. Read [`.claude/CLAUDE.md`](.claude/CLAUDE.md) for the product overview, commands and rules; what each game and concept is lives in [`docs/domain-vocabulary.md`](docs/domain-vocabulary.md), looked up by entry.
2. [`docs/refused-ideas.md`](docs/refused-ideas.md) holds what was weighed and turned down: read it before proposing a question source, a host or a new kind of room.
3. Read [`docs/game-catalogue.md`](docs/game-catalogue.md) before generalising anything (hoisting a field to the room, splitting a union, naming something "shared").

## Tech stack

pnpm monorepo · TypeScript 7 (native Go compiler; no JS compiler API consumers) · React 19 + React Compiler on Oxc (no Babel) · Vite 8 · Hono · native WebSocket (no Socket.IO, no OpenAPI code generation) · Zod 4 · `react-aria-components` · indented SASS · Vite+ (Oxlint, Oxfmt) · Vitest.

## Commands & workflow

- **Every writing session works in its own worktree** (`pnpm worktree new <branch>` → `C:/git/wt-<branch>`). Never edit or commit directly on the main checkout (`C:/git/melee`). Run `pnpm worktree sync` before read-only checks there.
- **No heavy local runs before pushing:** do **not** run `pnpm validate` or `pnpm test:e2e` locally (parallel sessions starve the machine). Run targeted checks only (`vitest run <file>`, `tsc` on the touched package).
- **Landing on `main`:** commit in the worktree, then hand Adrien `pnpm worktree finish <branch>` to run from the main checkout: `land`, then `clean` once green, each still a command of its own; do not run or follow it yourself, save for Markdown alone. It runs the full CI suite (Chromium, Firefox, WebKit) before advancing `main` and waits for staging. Never `git push origin HEAD:main` by hand. Markdown-only changes go straight through the pre-push hook (`lint:ci` + `spell` + `typecheck` on every file on disk, **untracked included**).
- **Clean up:** `finish` does it; after a `land` alone, `pnpm worktree clean <branch>` from the main checkout. Stop dev servers by process tree (`taskkill /T /F /PID <pid>`), never by image name.
- **Staging & production:** every green landing on `main` deploys **staging** only. Production is deployed and checked by Adrien (`docs/operations/production.md`). **Browser checks run on a local copy, never on staging** (staging shares production's daily quota).
- **Dev ports:** Worker `3100` (`cf dev`), app `5273` (`pnpm dev`).

## Five rules that matter most

0. **Every visible state change moves** — pages, panels, blocks, and states enter and leave with motion (no abrupt cuts). Film one only when Adrien reports a jump (`docs/browser-driving.md`, _Filming a motion_).
1. **A player is never sent the answer** — host, wall, and player have separate message unions; player frames are encoded through their Zod schema so leaks are stripped.
2. **The server owns time** — buzz order is stamped on arrival; `player.buzz` carries no timestamp.
3. **State travels as a whole snapshot**, never a delta.
4. **Verify a new screen in a real browser, muted** (a retouch is Adrien's to look at) — set `melee:volume` to `'0'` in `localStorage` before the first navigation (`addInitScript` or reload). Check lists/boards **full** (`MAX_PLAYERS_PER_ROOM` seats with long names) at phone width. The wall never scrolls.

## Always / Never

- **Never:** hardcode user-visible strings (use dictionaries) or colours (use tokens in both palettes) · use `npm`/`yarn` (`pnpm` only) · use `as any`, `as unknown as`, `// oxlint-disable`, `@ts-ignore`, `@ts-expect-error` · write `function` declarations (use `const` arrows) · create barrel `index.ts` re-exports · encode player frames with bare `JSON.stringify` / `encodeMessage` · trust client timestamps · import external libraries outside their boundary module · write comments a better name makes unnecessary.
- **Always:** use `react-aria-components` and style from `data-*` attributes · animate every visible state change in and out · use object parameters when two arguments share a type · use `type` for props with JSDoc where helpful · tag every test (`it('[clock] …')`) and break new tests once on purpose to watch them fail · one `CHANGELOG.md` line for what a player notices · correct every document that states a game rule you change, in the same commit.
- **Language:** everything committed is **English** (code, comments, docs, commit messages, translation keys). French user-visible strings live only in `apps/game/src/presentation/i18n/` (and country names in `packages/core/src/countries/`).

## Rule router (`.claude/rules/`)

### Always-on rules (read before editing or creating files)

- [`.claude/rules/file-naming.md`](.claude/rules/file-naming.md) — kebab-case naming, no barrel `index.ts`
- [`.claude/rules/muted-testing.md`](.claude/rules/muted-testing.md) — always start test browsers with `melee:volume` set to `'0'`
- [`.claude/rules/project-structure.md`](.claude/rules/project-structure.md) — monorepo layout, import syntax, where new files live
- [`.claude/rules/worktrees.md`](.claude/rules/worktrees.md) — worktree lifecycle, `pnpm worktree land`, pre-push hook, Windows process handling

### Scoped rules (read the matching file before editing)

| Area / glob                                                                                                                                             | Rule file                                                                            | What it covers                                                        |
| ------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ | --------------------------------------------------------------------- |
| `apps/**/src/**`, `apps/*/scripts/**`, `packages/**/src/**`                                                                                             | [`.claude/rules/abstraction-boundaries.md`](.claude/rules/abstraction-boundaries.md) | Which module may import which external library                        |
| `**/*.sass`, `apps/game/index.html`, `apps/game/src/presentation/theme/**`                                                                              | [`.claude/rules/sass-architecture.md`](.claude/rules/sass-architecture.md)           | Layers, cascade order, tokens, both palettes, `data-*` states, motion |
| `**/*.ts`, `**/*.tsx`                                                                                                                                   | [`.claude/rules/code-style.md`](.claude/rules/code-style.md)                         | `const` arrows, inline type imports, `null` as absence, naming        |
| `**/*.ts`, `**/*.tsx`, `**/*.sass`, `**/*.css`                                                                                                          | [`.claude/rules/comments.md`](.claude/rules/comments.md)                             | Names first; comments only for constraints code cannot say            |
| `apps/game/src/**`, `apps/server/src/infrastructure/**`                                                                                                 | [`.claude/rules/data-fetching.md`](.claude/rules/data-fetching.md)                   | Aborting superseded HTTP requests                                     |
| `apps/game/src/presentation/components/**/*.tsx`                                                                                                        | [`.claude/rules/design-system.md`](.claude/rules/design-system.md)                   | Wrapping `react-aria-components` primitives                           |
| `e2e/**`                                                                                                                                                | [`.claude/rules/e2e.md`](.claude/rules/e2e.md)                                       | Playwright journeys (build first, three specs)                        |
| `**/*.tsx`, `apps/game/src/presentation/head/**`, `apps/game/src/presentation/i18n/**`                                                                  | [`.claude/rules/i18n.md`](.claude/rules/i18n.md)                                     | Translation dictionaries, prefix test, placeholders                   |
| `locale.ts`, `i18n-provider.tsx`, `language-names.ts`, `apps/game/vite.config.ts`                                                                       | [`.claude/rules/locales.md`](.claude/rules/locales.md)                               | Adding a locale (three lists that must agree)                         |
| `legal/`, `storage/`, `browser.ts`, `theme-store.ts`, `index.html`, server `logging/`, `music/`, `worker/`, `room-deadlines.ts`, `cloudflare.config.ts` | [`.claude/rules/privacy.md`](.claude/rules/privacy.md)                               | No cookies, device storage, `/legal` accuracy, expiring data          |
| `**/*.tsx`, `apps/game/src/**/*.ts`                                                                                                                     | [`.claude/rules/react-components.md`](.claude/rules/react-components.md)             | React Compiler owns memoization, hoisting, `style` prop               |
| `packages/protocol/**`, `apps/server/src/**`, `apps/game/src/infrastructure/messaging/**`                                                               | [`.claude/rules/realtime-protocol.md`](.claude/rules/realtime-protocol.md)           | Wire contract, role-scoped unions, anti-cheat strip, server time      |
| `features/host/**`, `features/wall/**`, `features/player/**`, `presentation/components/**`, `e2e/**`                                                    | [`.claude/rules/screen-roles.md`](.claude/rules/screen-roles.md)                     | Screen contracts, scrolling rules, overflow priority                  |
| `apps/game/src/helpers/**`, `features/**/use-*.ts`, `packages/core/src/helpers/**`, `answer-matching.ts`                                                | [`.claude/rules/search.md`](.claude/rules/search.md)                                 | Shared normaliser for record search vs answer matching                |
| `**/*.test.ts`, `apps/server/src/__tests__/**`                                                                                                          | [`.claude/rules/test-conventions.md`](.claude/rules/test-conventions.md)             | Bracketed tags, mutation check, socket harness                        |

## Key docs

- [`docs/glossary.md`](docs/glossary.md) — domain terms and French UI labels
- [`docs/browser-driving.md`](docs/browser-driving.md) — muted browser checks, filming motion, local-never-staging
- [`docs/realtime-protocol.md`](docs/realtime-protocol.md) — complete wire format and guarantees
- [`docs/architecture.md`](docs/architecture.md) · [`docs/component-shape.md`](docs/component-shape.md) · [`docs/observability.md`](docs/observability.md) · [`docs/saas-rules.md`](docs/saas-rules.md)

## Skills

Project skills live in `.claude/skills/` and are registered for discovery via `.agents/skills.json` (duplicates/unused tools excluded).
