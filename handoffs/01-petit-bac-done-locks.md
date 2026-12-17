# 01 — Petit Bac: "J'ai fini" locks the seat's votes

> « On peut encore cliquer sur "ne compte pas" dans le jeu "petit bac" quand on
> a cliqué sur "j'ai fini", ça me paraît étrange. »

## What happens

- Both presses live in `PetitBacVote`,
  `apps/game/src/features/player/petit-bac-sheet.tsx:381-487`. The vote shows
  one category at a time (`:394`); "J'ai fini" (`petitbac.vote.done`) sends
  `onDone(categoryIndex)` (`:471`) and is disabled by
  `hasVoted = content.votesDone.includes(view.youId)` (`:401`). The "ne compte
  pas" `ToggleButton` (`:446-459`) never reads `hasVoted`.
- The server agrees with the screen: `votePetitBacRow`
  (`apps/server/src/domain/round/petit-bac-round.ts:377-429`) checks round,
  seat and author but never `votesDone`, so a vote sent after "done" still
  changes the score (`:425`). `finishPetitBacVote` is `:435-472`.

## Decided

"Done" is final for that category, as its word says. Both sides:

1. Server: `votePetitBacRow` refuses a seat already in `votesDone` with a
   refusal code of its own (look at how the other petit-bac refusals are
   named in `packages/protocol`). Test first, broken once on purpose.
2. Player screen: every vote toggle of the category reads `hasVoted` —
   `isDisabled`, so react-aria's `data-disabled` styles it — and the done
   state is visible as a state change that moves (`sass-architecture`).

Rejected: letting a vote reopen "done". It turns one press into a toggle the
table has to watch, and the category settles the moment the last seat is done.

## Check

`pnpm test` for the server rule; in the browser, muted, a two-seat petit bac:
press "J'ai fini", the toggles grey out and refuse a press. The e2e specs that
touch petit bac (`grep -l petit e2e/`) only.
