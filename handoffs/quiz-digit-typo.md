# Handoff — a quiz answer one digit off is paid

<!-- cspell:words ndeguerremondiale ereguerremondiale premiereguerremondiale Tamagotchi Candoo -->

_Saved 2026-12-17 · from the wall night of 2026-12-16_

## Goal

Adrien: "David a répondu « 1ere guerre mondiale » en « cash » et ça a été
accepté alors que la réponse était « seconde guerre mondiale », il n'a pas la
bonne guerre mais gagne quand même. A corriger."

Photo: `C:/git/melee/.handoff/wall-night-photos/2.jpg`.

## Cause (found, not fixed)

Row `mintaka-99c7b724` in
`apps/server/src/infrastructure/questions/question-bank.json` (~line 95200):
answer _Seconde Guerre mondiale_, accepted spellings include
`2nde Guerre mondiale`, decoy `Première Guerre mondiale`.

`gradeQuizGuess` (`packages/core/src/quiz/question-answer.ts`) tries every
accepted spelling through `matchesAnswer`
(`packages/core/src/round/answer-matching.ts`). `2ndeguerremondiale` is 18
characters, so `forgivenTypos` allows 3 edits; `1ereguerremondiale` is exactly
3 away (`1→2`, `e→n`, `r→d`). `forgivenessBetween` only shrinks the allowance
against the decoys **as written** — `premiereguerremondiale` is far from
`2ndeguerremondiale`, so nothing stops it. The guess is the decoy's own
shorthand.

## Decided

- A digit is never a typo. Forgiveness must not change, add or drop a digit:
  `1ere` vs `2nde`, `1914` vs `1915`, `5 minutes` vs `7 minutes`. Fix it once
  in `answer-matching.ts` (the shared matcher), so the blind test, the map's
  naming and black square inherit it. Simplest shape: compare the digit runs of
  target and attempt first and refuse a fuzzy match when they differ (an exact
  match still passes).
- Tests in `answer-matching.test.ts` / `question-answer.test.ts`, tagged, with
  this row's exact case, and one break on purpose.

## To weigh

- Whether `1ere`/`premiere` and `2nde`/`seconde` should also be folded as the
  same token, so `1ere guerre mondiale` is recognised as the decoy outright.
  Not needed for this bug once digits are strict; only if a sweep of the bank
  shows other rows written in words vs digits.
- Sweep: run every bank row's accepted spellings against its decoys with the
  new rule and list any row whose accepted spelling now fails its own answer
  (there should be none).

## Fact check, for Adrien

Dave is wrong: the Second World War killed about 70–85 million people, the
First about 15–22 million (the 1918 flu is not counted as war deaths). The
bank's answer stands.

## Verify

`pnpm test:core:watch` red then green; `pnpm validate` before the push.
Nothing a screen shows changes, so no e2e.
