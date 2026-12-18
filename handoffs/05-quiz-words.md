# 05 — Quiz: vikidia science prompts that do not say what they ask

<!-- cspell:ignore planete neuronnes electroluminescente negatif -->

The _Emojis_ rubric and the solar-cycle question are on `main`. What is left
is the sweep, and it is words a player reads: nothing is written before
Adrien has said yes to the list below.

Each line goes into `apps/server/scripts/question-repairs.json` (a `prompt`,
sometimes a `drop`, always a `why`), then into `question-bank.json`. **Do not
take the bank `pnpm questions:build` writes in a worktree as it is**: the
source cache (`apps/server/scripts/.cache`, git-ignored) differs from the one
that built the committed bank, and a rebuild drifts a hundred accepted
spellings nobody asked about. Copy the main checkout's cache first (or the
build downloads every source again), rebuild, then carry only the repaired
rows into the committed bank.

The PT rows were translated with the prompt already clarified for most of
these, which is where several rewrites come from.

| Id (FR)                               | Today                                                                                          | Proposed                                                                                                   | PT twin                |
| ------------------------------------- | ---------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- | ---------------------- |
| `vikidia-lynx-3`                      | Quelle est la particularité du lynx ? → ses oreilles                                           | Quelle partie du corps du lynx porte des pinceaux de poils noirs ?                                         | already clear          |
| `vikidia-chien-1`                     | Un chien est? → un mammifère                                                                   | À quelle classe d'animaux appartient le chien ?                                                            | none                   |
| `vikidia-lion-2`                      | Le lion est : → un félin                                                                       | À quelle famille d'animaux appartient le lion ?                                                            | already clear          |
| `vikidia-mars-planete-5`              | Mars est visible… → simplement à l'œil nu                                                      | Comment peut-on voir Mars depuis la Terre ?                                                                | already clear          |
| `vikidia-anatomie-6`                  | Les neuronnes servent : → À transmettre les ordres…                                            | À quoi servent les neurones ?                                                                              | none                   |
| `vikidia-cercle-3`                    | Combien peut-il y avoir de point par cercle ?                                                  | Combien de points un cercle compte-t-il ?                                                                  | already clear          |
| `vikidia-soleil-4`                    | Depuis quand le Soleil s'est-il formé ?                                                        | Il y a combien de temps le Soleil s'est-il formé ?                                                         | already clear          |
| `vikidia-soleil-7`                    | L'énergie du noyau traverse la zone convective en : → 10 jours                                 | Combien de temps l'énergie du Soleil met-elle à traverser sa couche extérieure, où la matière bouillonne ? | none                   |
| `vikidia-atome-4`                     | Le nombre de masse A indique le nombre ........ dans un atome.                                 | Dans un atome, que compte le nombre de masse (noté A) ?                                                    | already clear          |
| `vikidia-atome-5`                     | Le nombre atomique Z indique le nombre ......... dans un atome.                                | Dans un atome, que compte le numéro atomique (noté Z) ?                                                    | already clear          |
| `vikidia-chat-difficile-5`            | Le chat a une vision de : → 200°                                                               | Quelle est la largeur du champ de vision d'un chat ?                                                       | none                   |
| `vikidia-angle-1`                     | Un angle droit, c'est un angle dont la mesure vaut : → 100 grades                              | Un angle droit mesure 90 degrés. Combien mesure-t-il en grades ?                                           | none                   |
| `vikidia-blob-1`, `-7`, `-8`          | … du blob ? (nobody says what a blob is)                                                       | name it once: « le blob, cet organisme jaune fait d'une seule cellule »                                    | `-1`, `-7` same change |
| `vikidia-atome-7`                     | Quel est le symbole du nombre de charge ? → Z                                                  | **drop**: same answer as `atome-6`, and a term no table knows                                              | none                   |
| `vikidia-diode-electroluminescente-4` | Dans quel sens la diode laisse-t-elle passer le courant ? → Dans le sens passant               | **drop**: the answer restates the question                                                                 | none                   |
| `vikidia-nombre-negatif-7`            | On effectue un produit dont au moins un facteur est 2 ou -2… → Tous les entiers relatifs pairs | **drop**: school vocabulary in the prompt and the answer                                                   | none                   |

## Check

The bank tests, then the rows read back from `question-bank.json`.
