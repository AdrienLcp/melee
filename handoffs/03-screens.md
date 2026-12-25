<!-- cspell:words Lumières tape touche allumée lumière laissé manche donné personne évite croix carré trouvé revoir -->

# 3 — Cash's field, Lumières' count, Cinq indices' tiles, two texts

`impeccable` first; every new string through `humanizer`, in the three
languages. The three French texts marked _agreed_ were approved by Adrien on
25/12: ship them as written, and write their English and Portuguese to match.

## _On tape_: the field stays after the one try

> « On comprend pas si on a eu bon ou faux. On attend les résultats ? Ok
> pourquoi pas, mais faudrait cacher l'input alors non ? »

- **Cause**: `TypedAnswer` (`features/player/answer-forms.tsx`) empties the
  field on send and leaves it there, disabled. A miss prints _Pas celle-là._ in
  muted ink; a right answer prints _Tu l'as._ in `.status`, which
  `answer-forms.sass` hides in a box under 20rem, the size of a phone with its
  question. So a right answer can say nothing at all.
- **Proposed**: once the one try is sent, the field folds away and the line
  the seat sent takes its place, printed as a pick is on its tile, with _the
  others are still answering_ under it. It says neither right nor wrong: the
  tiles beside it do not either before the reveal, and the two must match. The
  half-found stamps of a blind test go with it, on a one-try line alone.
- After a reload the line must still be there: read it from the snapshot, or
  say only that the answer is sent.

## Lumières: the count is off centre, and its words are old

Screenshot `6.jpg`.

- **Cause of the offset**: `.count-game` has `align-self: end`, meant for the
  grid of `.player-round.notice:has(> .count-game + .countdown)`
  (`player-round.sass`, 112). Lumières puts `.round-instruction` between the
  two (`player-round.tsx`, 289), the grid no longer matches, and in the flex
  column `end` means right.
- **Proposed**: drop that instruction from the count. The tagline over it says
  the same thing, and the board repeats it once open. The grid then matches
  again. The rule stays fragile: check every game's count, the inner clock's
  prompt included, on a table of several games.
- **_Agreed_**: the board is now a grid whose lit cell is a coloured square and whose
  trap is a cross: no lamp is drawn. The texts: `lights.instruction` « Touche le carré,
  évite la croix. », without its second half when `hasTraps` is off;
  `lights.tagline` « Touche le carré. Puis le suivant. ». Sweep `lights.home`,
  `lights.scoring` and `lights.cell` for the same word, in the three languages.

## Case noire: « y a laissé sa manche »

Screenshot `8.jpg`: five rows repeating the phrase.

- `blacksquare.blackWord.fell`, drawn once per seat in
  `presentation/components/black-square-reveal.tsx`.
- **_Agreed_**: say it once, over the pawns and names: « Donné par », then
  the seats. No gender to agree and no line repeated five times.
  `nobodyFell` becomes « Personne ne l'a donné ».

## Cinq indices: candidates cut

> « Les propositions peuvent être coupées, d'après l'un des joueurs. »

- **Lead**: the seat's tiles (`five-clues-seat.sass`, `.answer-tile`) are sized
  by the screen alone, where a quiz's shrink with the longest candidate
  (`--choice-length`, `choosing-round.sass`), and they stand two abreast. The
  film bank's longest French name is _Le Monde de Narnia : Le Lion, la Sorcière
  blanche et l’Armoire magique_. Reproduce it first, and see whether it is cut
  by the screen or hyphenated in mid-word (`hyphens: auto`).
- `e2e/choice-fits.spec.ts` has a five clues room with a short set of names:
  give it the bank's longest, in every language.

## The small square button

> « A quoi sert le petit bouton carré ? »

- `ReviewFlag`: _Question à revoir_, one tap to send the question to
  `/admin`'s _Contenus_. Only a screen reader is told so.
- **_Agreed_**: if its owner does not recognise it, no player will. Print a word beside the icon, « Question à revoir ».

## /admin on a phone: the figures' box is open

Screenshots `2.jpg` and `5.jpg`.

- **Cause**: `.statement` (`features/admin/admin-console.sass`, 432) lays five
  figures in two columns and draws each cell's top line. The fifth is alone on
  its row, so nothing closes the box under _Joueurs au plus_.
- **Proposed**: under `tight`, the last figure spans both columns.

## Done when

Checked on a local copy, volume at 0, both palettes, at 320, 390 and 430 wide
with a keyboard up, and the fold of the field filmed.
