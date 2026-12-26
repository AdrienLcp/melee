# 88 — Logic (a quiz rubric)

**Done** 13/12/2026, in one session: the seam, the screens and all 60 rows.

What reality changed:

- **The note became `localizedText` everywhere**, `writtenInOneLanguage`
  copying a one-language note into each locale; a round stored with a string
  note, or with no `figure`, is read through `withLocalizedQuiz`.
- **The figures are computed, then committed as SVG.** The geometry of the 38
  drawings (gears, belts, isometric cubes shaded through an SVG `<mask>`,
  triangles from their sides) came out of a throwaway script, so every length
  drawn is the length written. The twins share their trap's drawing.
- **A figure takes a height, never a percentage width, on a phone's
  question card**: a width in per cent counts for nothing when the grid sizes
  the card, and the figure shrank to a strip. Its four candidates go two by
  two on any screen, since they are a letter or a number.
- **A number answer stays a bare number.** _10 centimes_ beside _20 centimes_
  is one edit apart, so the typed forgiveness paid the decoy; the unit moved
  into the question.
- **The evening floor for logic is twenty well-known rows**, not forty: a
  third of sixty is what a hand-drawn rubric holds.

A question you answer by thinking rather than by knowing: a number sequence to
finish, gears to follow, triangles to count, a short riddle, or a figure to
read — _which square has the largest area?_ above four labelled shapes, only
one of which is a square. That last kind is where the idea came from: a trap
like that only works as a surprise, so **the rubric is logic, not traps**. Most
questions are what they look like, and a trap stays rare enough that the table
never learns to hunt for it.

**Not a game: a rubric of the quiz**, for the reason silhouettes are one
(`docs/game-catalogue.md`, _A picture or a sound is a rubric of the quiz_): one
question, one answer, typed, picked or buzzed, and every quiz setting comes
with it. A question that needs a pen, or more than about twenty seconds of
reading, belongs to Casse-tête and stays out.

Category `logic`, labelled _Logique_, _Logic_, _Lógica_.

## Rules, as settled

- **In the general mix as well as on its own chip.** `logic` joins
  `GENERAL_QUIZ_CATEGORIES` in `ready-made-line-ups.ts`, so a figure question
  turns up between history and geography where nobody expects it. That is
  where a trap works best.
- **Written once for every screen.** A logic question belongs to no country,
  so a row carries its prompt, answer, decoys and note in all three languages,
  like a silhouette drawing's row. `logic` joins `everyLanguageCategories` and
  plays in _Sans frontières_.
- **A figure is a prompt field of its own**, `questionPrompt.figure`, served
  under `/figures/` and named after its content (the flag's 12-hex schema), so
  its name gives nothing away. It is a separate field from `silhouette`
  because a figure is something to read, not something to name: it is drawn
  larger, and it stays on the reveal beside the note. `null` on a question
  with no figure, such as a sequence written in the prompt.
- **Drawn by hand, in the room's ink.** One SVG per figure in
  `apps/server/scripts/logic-figures/`, `fill`/`stroke` `#000`, painted as a
  mask over `--card-ink` like a silhouette, so both palettes own the colour.
  Labels (`A`–`D`) and lengths are SVG `<text>` set in a system font, since a
  web font does not reach an SVG used as an image. Check them by eye at phone
  width.
- **Read in one look.** The figure never depends on colour, nothing in it is
  smaller than a label, and it works at the stage's picture height.
- **A letter answer is `choiceOnly`**: _B_ typed is just a pick with extra
  steps. A number or a word answer (_12_, _clockwise_, _Tuesday_) types like
  any other question.
- **The note explains the answer** (_only C is a square: 4 × 4 = 16_). The
  reveal shows it in each screen's language. If `revealedQuestionSchema.note`
  is still a bare string, it becomes `localizedText` in this stage.
- **A classic everyone already knows is out unless it gets a twist.** Two lines
  between arrowheads are answered _they are equal_ before anyone looks.
- **Traps are one row in five at most**, and every trap has a twin: the same
  figure without the trap, where the bigger-looking shape really is the
  answer. Otherwise _the bigger one is never the answer_ becomes a rule the
  table learns.

## The first bank: 60 rows

59 since 26/12/2026: the brick that weighs 1 kg plus half a brick went, hard
only by its wording. A riddle earns its place by the reasoning it asks for.

| Family     | What it asks                                                                                          | Rows |
| ---------- | ----------------------------------------------------------------------------------------------------- | ---- |
| Figures    | Which shape, which area, which perimeter, with the lengths written on the shapes; the traps live here | 15   |
| Sequences  | Numbers, letters or shapes: what comes next                                                           | 12   |
| Counting   | Triangles in a figure, cubes in a stack, the faces you cannot see                                     | 10   |
| Mechanisms | Gears, belts, pulleys, a balance scale: which way it turns, what weighs most                          | 10   |
| Riddles    | Short ones in one sentence: three cats, three mice, three minutes; a clock's angle; a family          | 13   |

`tier` `easy | medium | hard` like every rubric, spread about a third each.
Every answer is checked twice: worked out from scratch, then read against the
figure as drawn.

## Steps

1. **The seam.** `logic` in `questionCategories` and
   `everyLanguageCategories`, `figure` on the prompt (the schema, `null` on
   every other row), `PROTOCOL_VERSION` bumped. `logic-bank.json` and
   `logic-questions.ts` beside `silhouette-questions.ts`, merged in
   `question-bank.ts`, with `logic:figures` copying each figure under its
   content's name, as `silhouettes:drawings` does. A test checks that every
   banked file exists, that the three languages are filled, and that no decoy
   equals its answer. `GENERAL_QUIZ_CATEGORIES` gains `logic`.
2. **Screens.** `FigurePicture` beside `SilhouettePicture`, sharing the mask
   and the `--prompt-picture-height` sizing, and taller where the stage allows.
   The figure stays on the reveal beside the note, plus the chip in the quiz's
   setup and `quiz.category.logic` in the three dictionaries. Seen muted on a
   console, a wall and a 390 phone, both palettes, question and reveal.
3. **The bank**, all 60 rows, drawn and checked. If drawing them runs past
   one session, step 3 is its own session, and the rubric ships after it,
   never with fewer than 30 rows.

## How to tell it is done

- A quiz with only _Logique_ ticked deals all five families. The figure reads
  at phone width and on the wall, in both palettes.
- A general-mix quiz deals a logic question now and then.
- No frame sent to a player carries the answer or the note before the reveal.
- `pnpm validate` green, plus the quiz e2e spec.
