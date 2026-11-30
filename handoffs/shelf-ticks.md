# The shelf's ticks belong to the hand that ticked them

Feedback of 30/11/2026. Small, on its own files.

## What Adrien said

> Sur la page d'accueil, j'ai l'impression que des fois j'ai des jeux
> décochés. Est-ce que c'est parce que j'ai joué à la partie "en famille", et
> que ça m'a décoché les jeux qui ne faisaient pas partie de cette partie ?
> Par défaut, tant que l'utilisateur ne décoche pas de lui-même sur son poste,
> on laisse tout coché (sauf les 3 jeux qui demandent un arbitre, dans la
> dernière section, comme d'hab).

## Confirmed by reading

- The ticks are stored whole under `melee:line-up-games`
  (`apps/game/src/infrastructure/storage/preferences-storage.ts:63,405,414`).
  With nothing stored, `apps/game/src/features/shelf/use-shelf-ticks.ts:20-26`
  falls back to `familyGames`
  (`packages/core/src/room/shelf-families.ts:47`, host tools left out).
- `useRememberLineUpGames`
  (`apps/game/src/features/host/use-remember-line-up-games.ts:30-41`, called
  at `host-console-page.tsx:322`) overwrites them with the room's line-up
  whenever it holds more than one game: a ready-made evening, a saved one, a
  shared link, any edit in the lobby. After En famille the shelf keeps its
  sixteen games and nothing else.
- A game added to the shelf later is never ticked on a device that has a
  stored set: `withCurrentGameKinds` (`preferences-storage.ts:385`) renames,
  it adds nothing.

## The fix

1. A room's line-up no longer writes the shelf's ticks. Check what the hook
   was for (`git log -S useRememberLineUpGames`) before removing it: if it
   was "the next room opens on what I last played", that belongs to the saved
   evenings, not to the shelf.
2. Store what the user **unticked**, and the host tools they ticked, instead
   of the ticked set: everything else is ticked, new games included.
3. Migrate the stored key once. A set written by the hook cannot be told from
   one ticked by hand, and the bug is the common case: dropping the old key
   and starting everyone on the default is the honest migration.

## Verify

A unit test on the storage (tagged, broken once); in a browser: tick by hand,
open En famille, come back to the home page — the ticks are the hand's. Then
a stored set from before the change loads as the default.

<!-- cspell:locale en,en-GB,fr -->
