# One French word per thing on screen

From the vocabulary audit of 30/11/2026 (`docs/glossary.md`, section _Open /
inconsistent_). Waits on Adrien: the words are his to choose, and his
corrections are in `.handoff/lexique-a-relire.md` on his machine (untracked;
section _Tes corrections_). Do not start before he has answered it.

## What the audit found

- The wall has five French names across `dictionary-fr.ts`: _l'écran de la
  salle_, _l'écran de la pièce_, _le mur_, _le grand écran_, _l'écran que tout
  le monde voit_.
- The host's screen has no noun on screen; the docs say _console_.
- _Partie_ names the line-up (_Tes parties_), the game in progress (_Terminer
  la partie_) and the console's `stage` tab; _Changer de partie_ changes the
  game.
- No French noun for a variant or an entry.
- A room is _la table_, yet the console's `room` tab reads _Salle_ beside a
  tab _Table_.
- _Plateau_ names the track, the scores (two rule texts) and the Lights grid;
  _parcours_ and _tableau_ appear for the same things.

## What was proposed to him

_Le grand écran_ for the wall; _l'écran de l'hôte_ for the console; _partie_
for the line-up alone and _Changer de jeu_ on the button; _variante_ for a
game set a certain way, and _mode_ never alone; _table_ for the room
everywhere; _plateau_ for the track, _grille_ for Lights, _classement_ for
scores. His file overrides every one of these.

## The work

1. Read his corrections; settle the list of words.
2. Sweep `apps/game/src/presentation/i18n/dictionary-fr.ts` for each concept
   (the keys stay; the values change), then the English and Portuguese values
   for the same drift — a wall with five names in French likely has three in
   English.
3. Game pages and rule texts are prose a search engine reads
   (`.handoff/seo-search-console.md`): the same words there.
4. `docs/glossary.md`: the French column and the _Open / inconsistent_
   section, emptied of what is settled. `.claude/rules/i18n.md` gains the
   list, so the next string is written with it.

## Verify

`pnpm lint:ci`, `pnpm spell`, `pnpm typecheck`; a grep per retired word
returns nothing in the three dictionaries; the lobby, the console's tabs and
the menu read in a browser at phone width, since a longer word can break a
tab.

<!-- cspell:locale en,en-GB,fr -->
