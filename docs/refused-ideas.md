# Refused, and why

Ideas weighed once and turned down, so that nobody pays for the same search
twice. Each says what would reopen it. The build plans they come from are in
git: `git show cc5f08cb:docs/plans/`.

## Question sources

Do not search these again for French questions:

- **FQuAD**, **QFrCoRE** — CC BY-NC, non-commercial.
- **Qulture** — 818 rows behind a clean API, every right reserved; only the 16
  on data.gouv are licensed. Writing to the publisher is the only way in.
- **quizz.biz** — the largest French bank there is, all rights reserved.
- **EXAMS** — CC BY-SA with decoys, but 318 French test rows and nothing else.
- **manu/french-trivia**, **SimonLeclere/JsonQuizz** — no licence declared.
- **data.gouv.fr** — nothing beyond Qulture and 258 civic-exam rows.
- **Kaggle** — nothing French; re-uploads of Open Trivia DB.
- **PIAF, SQuAD-fr, Belebele** — extractive: a question means nothing away from
  its paragraph.
- **A French Open Trivia DB** does not exist; OpenQuizzDB, already ingested,
  holds that place. `github.com/Zeuh/OpenQuizzDB` mirrors its packs in bulk, a
  cleaner route than `openquizzdb-source.ts` takes, worth a look the next time
  that script is opened.

**Wikidata aliases on OpenQuizzDB's answers: no.** The alias pass works on a
source whose answers are named entities. A person has one identity and several
spellings; a common noun has one spelling and several neighbours, and banking
them pays _turquoise_ for a question answering _Bleu_. 15% of the resolutions
also changed the concept (_Urologue_ → _Urologie_). The safe part is 120 rows
of 2 132.

**`music` and `books` as quiz chips**: 84 French rows for the first, 109 English
for the second. Mintaka holds 2 500 raw rows of each the day a chip is wanted.

## Content an assistant could bring

- **Blind test track lists** — needs Deezer ids an assistant would invent;
  `search` and `playlist` already carry a theme.
- **Atlas places** — a point outside the France map cannot be placed, and naming
  needs four candidates. Reopen when someone asks.
- **Buzzer cards** — a quiz deck in `buzzer` mode is the same evening.
- **Inner clock, Shades, Matchsticks, Reflex** — their content is drawn or
  generated.

## The product

- **Public rooms with a directory** — a product with accounts, moderation and
  persistence, which this is not. **A lock on the room** went with it: joining
  mid-game is wanted.
- **Taverne**, a tavern look for every screen — built whole, then dropped by
  Adrien on 2026-10-10.
- **Matchsticks as one of Casse-tête's puzzles** — proposed to Adrien, never
  answered: ask before folding it in.

## The build

- **Server-side rendering, React Router's framework mode** — a room's data
  arrives over a WebSocket, so a loader has nothing to do. Pages are prerendered.
- **One stylesheet for every page** (`cssCodeSplit: false`) — a document carries
  its own page's styles, not the console's.
- **An always-on Node host** — it only fixes the sleep; a Durable Object per
  room also keeps the state across deploys, on the free plan.
- **Cloudflare's new module registry** — measured 2026-12-11: 439–580 ms of
  startup against 103–137 ms with `legacy_module_registry`, out of the second
  allowed (past it a deploy fails with code 10021). When Cloudflare retires the
  flag, move the question banks out of the bundle if the registry still costs
  that. `cf workers check` is not reliable, it measures this
  machine; the deploy log is.

<!-- cspell:locale en,en-GB,fr -->
<!-- cspell:words gouv Qulture quizz Belebele Zeuh manu Leclere Urologue Urologie FQuAD QFrCoRE Quizz Taverne -->
