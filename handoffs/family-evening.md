# En famille, playable at eight

Feedback of 30/11/2026. Content and dealing; no screen changes.

## What Adrien said

> La partie "en famille" est trop difficile pour les enfants. Le but de cette
> partie est d'avoir des jeux et des modes de jeux jouables pour des enfants
> de 8 - 10 ans, pour qu'on puisse jouer en famille. On a eu des drapeaux
> compliqués pour des gosses (et même pour des adultes). On a aussi vu un pays
> difficile sur le jeu "Atlas". On a eu le mot "didgeridoo" dans le jeu "cases
> noires", c'est chaud. Des fruits rouges compliqués, aussi. Il faut
> simplifier tout ça (pour la partie "en famille", du moins).

## What the evening deals today

`packages/core/src/room/ready-made-line-ups.ts:402-433` (`familyFor`), room
at `:386` (`isFamilyFriendly`, `paysForSpeed` off), 20 rounds: blind test on
children's songs, quiz `kids`, `rebus` and `flags`, five clues (animal,
character, film), timeline, higher-lower, atlas on countries, petit bac,
black square, think alike, most likely, reflex, lights, shades, inner clock —
everything with a difficulty set to `easy`.

`easy` means the easy tier, then medium, then hard as it runs dry
(`packages/core/src/round/difficulty-draw.ts:14-19,38`).

## Why it still deals hard things

- **Flags and Atlas** share the flag tier (`flag-questions.ts:40,64`,
  `country-bank.ts:190-195`): 78 of 229 countries are `easy`. Easy for a quiz
  table, not for a child.
- **Black square** filters the _theme_ by tier
  (`black-square-bank.ts:217-232`) but always deals a quarter of rare answers
  (`packages/core/src/blacksquare/answer-deal.ts:19-27`), and a black word
  has no tier (`black-square-bank.ts:101-105`). `didgeridoo` is the black word
  of the easy theme `percussion-instruments`
  (`black-square-authored-leisure.json:194-211`); `red-fruits` is an easy
  theme whose answers are not (`black-square-authored-food.json:407-413`).
- **Think alike** has no tier at all (`think-alike-bank.ts:16-19,43-59`).
- Not reported, to read with the same eyes: timeline, higher-lower, five
  clues, rebus, petit bac's categories, most likely's lines.

## Direction

`easy` is one tier too coarse for this evening: a child's table is a fourth
level, below easy, and `isFamilyFriendly` already says which room wants it.
Decide between a `child` tier on the rows and a flag beside the tier, by what
the banks need — a flag is known by a child or not, whatever its quiz tier.
Then, game by game:

- countries: a short list a child of eight knows (about 30), dealt to flags
  and atlas alike;
- black square: at this level every cell comes from the common answers, no
  rare quarter, and the black word is one a child can read aloud; themes
  whose pool cannot fill a grid that way leave the level;
- think alike: prompts tagged, the others kept out;
- the unreported games read row by row at this level.

The pool at this level must stay deep enough for an evening of 20 rounds
replayed several times: count each game's pool and say where it is thin.

## Verify

Deal the evening a few hundred times from the server's own dealing code and
print every question, flag, country, theme, cell, black word and prompt it
produced, in French; read the list as a child of eight would and fix what
does not pass. A test per game pins that the child level never falls through
to a harder tier without saying so. `docs/plans/62-difficulty.md` and
`68-evening-content.md` hold what was settled before; update the plan the
change belongs to, and `CHANGELOG.md`.

<!-- cspell:locale en,en-GB,fr -->
