# 05 — Quiz: the emoji rubric's name, and questions that do not say what they ask

Both are words a player reads: nothing is written before Adrien has said yes
to the wording.

## The "Rébus" rubric

> « Dans le jeu "Quiz", la variante "Rébus" est mal nommée. C'est pas vraiment
> un rébus. Il faut revoir ça. »

He is right: a rebus spells a word by the _sound_ of its pictures; these rows
(`apps/server/src/infrastructure/questions/rebus-{fr,en,pt}.json`, schema in
`rebus-questions.ts`) summarise a film, series, song or saying in emojis
(`🧊🚢💔` → Titanic). Shown as `quiz.category.rebus` ("Rébus", "Rebus",
"Rébus" — `dictionary-fr.ts:3119`, `dictionary-en.ts:3246`,
`dictionary-pt.ts:3451`) and `quiz.rebus.alt` (`:3155`, `:3286`, `:3490`).

- Proposed to Adrien: FR **Emojis**, EN **Emoji**, PT **Emojis** — a noun like
  its neighbours (_Drapeaux_, _Silhouettes_, _Capitales_), and what the screen
  shows. The alt becomes _Les emojis à déchiffrer_ / _The emojis to decode_.
  His answer goes here before any edit.
- Values only: the `rebus` keys, ids (`rebus-fr-*`) and stored rounds stay —
  renaming them buys nothing a player sees. Update `docs/glossary.md` and the
  `CLAUDE.md` sentence ("an emoji rebus rubric") to the new word.

## "Quelle est la durée d'un cycle solaire ?"

> « On a eu la question "Quelle est la durée d'un cycle solaire", il faudrait
> ajouter une description pour expliquer de quoi on parle, ajouter des détails
> dans la réponse, … »

- FR `vikidia-soleil-8` (`question-bank.json:130936`), answer _11 ans_,
  decoys _3 ans / 1 mois / 8 mois_, `note: null`; PT `pt-vikidia-soleil-8`
  (source `apps/server/scripts/questions-pt.json:63374`); no EN row.
- The bank is generated (`pnpm questions:build`,
  `apps/server/scripts/build-question-bank.ts`): a hand edit of the JSON is
  lost. The durable route is `apps/server/scripts/question-repairs.json`
  (keyed by id, overrides `prompt` / `note` / …, needs a `why`, applied at
  `build-question-bank.ts:220-230`) — but its doc comment (`:57-87`) says it
  is "not a place to make a question better". That sentence changes with this
  work: a prompt that does not say what it asks is a defect, like a wrong
  answer.
- There is no context field shown _before_ answering
  (`questionPromptSchema`, `packages/protocol/src/question.ts:~150`); the note
  travels with the answer only (`question.ts:111`, `room-view.ts:764`). Don't
  add one: a prompt that needs a caption is a prompt to rewrite.
- Proposed to Adrien: prompt _En moyenne, combien de temps dure un cycle
  d'activité du Soleil (de ses taches solaires) ?_; note _Le nombre de taches solaires monte puis redescend en 11 ans environ, et le
  champ magnétique du Soleil s'inverse à chaque cycle._ Same in PT.
- Bigger than one row: 12 262 of 16 665 rows have no note, and the vikidia
  rows are where vague prompts come from. Sweep the vikidia science rows whose
  prompt leans on a term a table would not know, and propose the list of
  rewrites to Adrien in one go rather than row by row.

## Check

`pnpm questions:build` then the bank tests; a quiz round in the browser,
muted, on the rubric chip and that question.
