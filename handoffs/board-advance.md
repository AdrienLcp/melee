# How far a round moves a pawn

Feedback of 30/11/2026, after evenings played on a track with a wall. Nothing
here is built. Read `docs/glossary.md` (_Points and squares_) and
`docs/realtime-protocol.md:468-531` first.

## What Adrien said

> Dans le jeu "blind test", on a joué à deux, mon adversaire a eu bon, et a
> gagné trois cases, moi j'ai eu faux, ça m'a fait gagner 0 case. […] il
> faudrait que le nombre de cases soit basé sur le nombre de joueurs, non ? Là
> le joueur va prendre beaucoup d'avance. Si on est que deux ET que l'un a bon,
> et l'autre faux, celui qui a bon devrait avancer d'une case et l'autre de 0.
> Et si les deux ont bon, le premier à avoir répondu peut avancer de 2 alors
> que l'autre que de 1 (avec une différence de 300ms […] pour éviter les
> avantages wifi, lags serveurs). Et à adapter en fonction du nombre de
> joueurs (avec un max de 3 cases pour le 1er à répondre). […] Je sais pas si
> tu es d'accord avec moi. Il faudrait bien définir tout ça. Et pas que sur
> blind test, partout. Et quand on aura trouvé un bon équilibre, on pourra
> ajouter des réglages sur tout ça.

## What the code does today

- Two strategies, one per room: `packages/protocol/src/board.ts:11`
  (`onePointOneCase`, the default at `:83-88`, and `rank`). Track of 10–100
  squares, 40 by default.
- `packages/core/src/board/one-point-one-case.ts:46-65`: each pawn alone. A
  perfect answer walks 3, any other `floor(answer / 30 points)` between 1 and
  2, the round's lone best imperfect one +1 (still at most 2), a wrong one 0.
  The clock's share is removed first: speed never moves a pawn, so there is
  no tie window. **Seat count is not an input** — what he saw.
- `packages/core/src/board/rank.ts:25-41`: 3, 2, 1 by place among pawns that
  scored, then 1 each. Order from `answer-order.ts` (perfect, then answer
  points, then `speedBonus` between equal answers). A tie is exact equality to
  the thousandth of a point — no window in milliseconds.
- After either: `board-strategy.ts:118-160` (`advanceOnTrack`), optional
  `catchUp`, clamp at the last square. Teams walk one pawn
  (`apps/server/src/domain/room/team-service.ts:494-546`).
- The rule moved three times on 28/11 (`6f24396e`, `9ef09bf1`, `b237e041`).

## Where this session stands before measuring

He is right about the problem: at two seats a right answer against a wrong one
is a 3–0 swing, and a seat that is always right ends a 40-square track in 14
rounds whatever the table does.

His fix has one cost to put to him with numbers: at two seats it makes
_answering first_ (2 against 1) worth exactly what _being right_ is (1 against
0). That undoes "the answer comes first and the clock settles near-ties", and
a room with `paysForSpeed` off (En famille) must not race at all.

Candidate to measure beside his: a pawn walks **one square per pawn whose
answer it beat**, at most 3, at least 1 for any answer that scored; the first
perfect answer walks one more only when the room `paysForSpeed` and it leads
the next by more than the tie window. At two seats: right against wrong 1–0,
both right 2–1 or 1–1 inside the window, and alone right among eight still 3.

## The work

1. **Measure before choosing.** A script (scratch, not committed) playing
   10 000 evenings per rule on a 40-square track: today's default, `rank`,
   his rule, the candidate. Tables of 2, 3, 4, 8 and 24 seats; accuracy
   profiles (one strong seat at 0.9 among 0.5; everyone at 0.7; a child at
   0.3). Report rounds to the finish, the lead after 10 rounds, and the share
   of rounds nobody moves. Games with graded answers (atlas, estimate,
   timeline, shades) need imperfect answers in the model.
2. **The tie window.** The server stamps on arrival, so two phones a network
   apart differ by tens of milliseconds for the same press. Pick the window
   from what `apps/server` can observe (the spread of arrival for one
   broadcast), not from a guess; 300 ms is his opening number.
3. **Pick one rule and make it the default.** Say what happens to the
   strategy select (`apps/game/src/features/host/board-setup.tsx:115-129`):
   a rule that fits every table needs no second strategy, and the settings he
   mentions come after the balance, not with it.
4. Tests in `packages/core/src/board/` (tagged, each broken once), the table
   in `docs/realtime-protocol.md`, `docs/glossary.md`, the rules text the
   screens print (`dictionary-{fr,en,pt}.ts`, grep `board.`), `CHANGELOG.md`.

Done when the final message gives Adrien the measured table, the rule chosen
and why — he asked whether we agree, so the answer is an argument, not a
menu.

<!-- cspell:locale en,en-GB,fr -->
