<!-- cspell:words Pise pise pisa celine dion sophie penchée Italie italien italienne nationalité anglaise écossaise suédoise suisse française -->

# 1 — Right answers refused, the French song deck, the unsent word

Core and server. No screen changes.

## A line that says the answer twice

> « La réponse était "la tour de pise". Je crois que "pise" était accepté
> aussi. Mais pas "pise la tour de pise". »

- **Cause**: `gradeQuizGuess` (`packages/core/src/quiz/question-answer.ts`)
  compares the whole line with one spelling at a time. The silhouette row
  `leaning-tower-of-pisa` accepts _Tour de Pise_, _Pise_, _Tour penchée_.
- **Proposed**: a line that is nothing but accepted spellings one after the
  other is right. Every word has to be used up, so _trois ou quatre_ is still
  refused: searching inside a line stays the blind test's alone.
- Check beside it: `oqdb-157-1` and `mintaka-9ced84ad` answer _Pise_ and their
  prompt says _tour_. _La tour de Pise_ typed there is refused today. Words
  the prompt already says could be dropped from the line as
  `remaindersAfterWordsSaidIn` drops them from the answer.

## P!nk

> « Ce serait bien d'accepter "pink" quand même. »

- **Cause**: `wordsOf` (`packages/core/src/round/answer-matching.ts`) splits on
  `!`, so _P!nk_ is `pnk`, too short for a forgiven typo.
- **Proposed**: a symbol standing for a letter between two letters is read as
  that letter (`!` → `i`, `$` → `s`, `@` → `a`), as an **extra** accepted fold:
  _pnk_ and _P!nk_ keep working. Ke$ha and A$AP Rocky are the same defect.
- `$` before a figure is money (`$5`, eight rows of the bank): never a letter.
- The bank row `otdb-11dea2e1190b` has the same answer with no _Pink_ in
  `accepted`; its Portuguese twin has it.

## Italie, italien, italienne

> « Accepter "Italie" et "italien" pour "italienne", quand la question le
> permet. Audit le reste pour faire les autres trucs du genre pareil. »

- **Row**: `oqdb-100-2`, answer _Italienne_, `accepted: []`. _Italien_ is two
  edits away and nine letters forgive one.
- **Same defect, found by a rough search**: `oqdb-4-3`, `oqdb-52-1`,
  `oqdb-220-4`, `oqdb-377-2`, `oqdb-483-3`, `oqdb-253-1`, `vikidia-celine-dion-3`,
  `vikidia-la-grande-sophie-1`, `mmmlu-miscellaneous-408`,
  `mmmlu-miscellaneous-449`. The other way round, the `polyfact-…-P27-…` rows
  ask _De quelle nationalité est…_ and answer a country: _belge_ is refused
  where _Belgique_ is expected. The search read French one-word answers only:
  English, Portuguese, and answers of several words are still to be read.
- **Proposed**: for a question asking a nationality or an origin, the country
  and both genders of its adjective count, in the three languages. One table
  country → adjectives, applied where the question's kind is known, rather
  than hundreds of hand-written `accepted`.
- **Where the question does not permit it**: a language (_Quelle langue
  parle-t-on…_ is not answered _Italie_), a row whose decoys hold the other
  form, a row asking for the word itself. Then audit the other families of the
  same defect: masculine and feminine, singular and plural, a job's two
  genders. Report the count per family.

## _What About Us_ in _Chanson française_

- **Lead**: the evening's _Chanson française_ entry is Deezer's live genre
  chart, `/chart/52/tracks` (`pathsFor`, `deezer-client.ts`;
  `GRAND_MIX_CHARTS_OF_LOCALE`, `ready-made-line-ups.ts`). On 25/12, asked from
  Adrien's machine, that chart held no P!nk, and neither did the six _Bleu
  blanc hits_ playlists. The file's own comment says a chart is the caller's
  country's: the Worker may be asking from another country.
- Read the round first: `pnpm stats --with-own` or `/admin` (the vault was
  locked during the triage). If it really was dealt under genre 52, compare the
  chart as the Worker receives it.
- **Proposed**: deal _Chanson française_ from the editors' six playlists
  (`GENRE_DECADE_PLAYLIST_IDS[52]`, 50 tracks each, French on inspection)
  instead of the chart. That holds whatever the cause.

## The unsent word of Mot le plus long

> « Il faut garder la dernière proposition du joueur même s'il n'a pas validé. »

- It is already kept, since 12/11 (`useLean`, `leanWord` in
  `round-service.ts`) — but only while the row **is a word at that moment**.
- **Cause**: one tile laid after a valid word makes the row a non-word, and
  `leanWord` then deletes the lean: `TRESSE` + one letter at the bell pays
  nothing.
- **Proposed**: keep the last valid word the row spelled, and drop it only when
  the seat sends one or has nothing better to gain. Erasing the row does not
  take it back. Two tests of `longest-word-game.test.ts` (near 382 and 430)
  cover leans.
- Look at _Le compte est bon_ (`leanCalculation`) and _Mot mystère_
  (`acceptedTry`), which drop a lean on the same condition.

## Done when

Each case above has a test broken once on purpose, `question-bank.test.ts`
passes, and the audit's counts are in the changelog entry.
