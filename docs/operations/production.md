# Put Melee in production

Adrien's procedure, from a terminal. Claude runs none of it unless asked. What
the deploy does underneath, and every error it can print, is in
[deploying.md](deploying.md).

Prerequisites: `gh` logged in (`gh auth status`), the `wrangler` login
for step 2, the Bitwarden CLI unlocked for the last command of step 5. Every command runs from the main checkout, brought up to date:

```powershell
Set-Location C:/git/melee
pnpm worktree sync
```

## 1. See what would go out

```powershell
curl.exe -s https://staging.melee.adrienlcp.com/api/health
curl.exe -s https://melee.adrienlcp.com/api/health
```

`build` is the commit each one serves; the deploy sends staging's. The same
`build` twice means there is nothing to deploy. **Note production's**: it is
the one to go back to. What changed between the two:
`https://github.com/AdrienLcp/melee/compare/<production build>...<staging build>`.

## 2. See who is playing

```powershell
pnpm tables:live
```

A table in play only matters when `protocolVersion` differs between the two
answers of step 1: its screens then reload once, about a second. With the same
number, no table sees the deploy.

## 3. Deploy

```powershell
pnpm deploy:production
```

It starts the deploy and hands the terminal back. `--dry-run` starts nothing;
`--commit <sha>` sends another commit of `main` than staging's.

## 4. Follow it

```powershell
pnpm deploy:check
```

About two minutes, ending on `deploy:check: production serves <commit>`, the
staging `build` of step 1. The run also probes the page, its scripts and a room
lookup.

## 5. Try it

On https://melee.adrienlcp.com: the home page, then a table with a phone on it
— the code typed, a round answered, the reveal and the board — and whatever
screen the deploy changed. Then the errors players' screens sent:

```powershell
pnpm reports
```

## If something is wrong: go back

```powershell
pnpm deploy:production --commit <production build of step 1>
pnpm deploy:check
```

Lost that build? `gh release list` names every production deploy by date and
commit: take the second line. One or two versions back is safe, CI plays that
rollback on every commit; further, read [deploying.md](deploying.md), _Roll
back_, first.
