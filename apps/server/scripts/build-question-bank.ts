import { mkdir, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { z } from 'zod'

import { countryCodeSchema } from '@melee/protocol/country-code'

import { gradeQuizGuess } from '@melee/core/quiz/question-answer'
import { normalizeAnswer } from '@melee/core/round/answer-matching'

import { meleeAttribution } from './authored-questions'
import { ingestCelebrities } from './celebrities-source'
import { orStop, readJsonFile } from './json-file'
import { ingestMintaka } from './mintaka-source'
import { ingestMmmlu } from './mmmlu-source'
import { ingestOpenQuizzDb } from './openquizzdb-source'
import { ingestOpenTdb } from './opentdb-source'
import { ingestPolyFact } from './polyfact-source'
import { ingestPortuguese } from './portuguese-source'
import type { BankedQuestion, IngestedQuestions } from './question-source'
import { ingestQuotes } from './quotes-source'
import { exitOnHelp } from './usage'
import { ingestVideoGames } from './videogames-source'
import { ingestVikidia } from './vikidia-source'

exitOnHelp(
  'Usage: pnpm --filter @melee/server questions:build\n\nRebuilds the question bank from every upstream source, downloads cached\nunder scripts/.cache/. Cold, it takes about half an hour.\nWrites apps/server/src/infrastructure/questions/question-bank.json.'
)

/**
 * Rebuilds the question bank from every source it is written in, each under the
 * licence its attribution names. Run it with `pnpm --filter @melee/server questions:build`; it
 * is a one-off rather than part of the build, because the upstream packs change
 * a few times a year and a deploy should not depend on somebody else's web
 * server being up.
 *
 * Downloads are cached under `.cache/`, so a re-run after a mapping change costs
 * nothing. Cold it is slow twice over: the English drain is rate-limited to one
 * request every five seconds and takes a quarter of an hour, and PolyFact's rule
 * asks Wikidata and French Wikipedia how well known a hundred thousand entities
 * are, which takes about as long again.
 */
/**
 * What the assembled bank is shared under. Every source allows it: CC BY-SA
 * 4.0 and 3.0 (which lets an adaptation take a later version), CC BY 4.0 and
 * MIT; the share-alike ones ask for it.
 */
const BANK_LICENCE = 'CC BY-SA 4.0'

const HERE = dirname(fileURLToPath(import.meta.url))
const BANK_PATH = join(
  HERE,
  '..',
  'src',
  'infrastructure',
  'questions',
  'question-bank.json'
)

/**
 * What a source got wrong and this repository puts back, by row id. Three
 * kinds, and every one of them a repair a rebuild can reapply blind:
 *
 * - an `answer` whose own row disagrees with itself — the prompt asks for the
 *   island and the note spells it right underneath, or the row's own `note`
 *   names a different answer than the one it banks. Where the right answer is
 *   sitting among the three `decoys`, the repair carries both and the pair is
 *   swapped, so the row keeps four distinct candidates;
 * - a `prompt` written for a pack read in order, where the subject was named by
 *   an earlier question and this one says only *elle*. A room is dealt one
 *   question at a time and never sees the pack, so "dans quelle comédie est-elle
 *   DRH" is a question about nobody. What the pronoun pointed at is the pack's
 *   own theme, which is why putting it back is a repair rather than an
 *   improvement;
 * - a `note`, set to `null` where the source's anecdote has aged past being
 *   true — it is read out to the room after the reveal, and *Barack Obama est
 *   l'actuel président* under a correct answer is the screen being wrong out
 *   loud. The question itself survives;
 * - an `isAdult`, which only ever goes on: a row the source did not rate and a
 *   room that did not ask for it;
 * - a `drop`, for the row that means nothing in any mode — an artist the world
 *   does not have, a sentence the source garbled past reading;
 * - an `accepted`, replacing the second spellings an entity link found when it
 *   landed on a homonym — a video game's jester linked to the Roman orator
 *   pays a room for *Tully*.
 *
 * - a `prompt` that does not say what it asks — _la durée d'un cycle solaire_
 *   reads as a year or a day to a table that never met the sunspot cycle. A
 *   question the room cannot read is a defect like a wrong answer, and it is
 *   rewritten rather than captioned: there is no field shown before answering.
 * - a `prompt` whose answer can move — a record, a ranking, sales, a post, an
 *   owner. It is dated, _Fin 2026, quel film…_, so it stays true whatever
 *   happens next, and by the exact day when the answer could still change
 *   before the year ends. A source that dates its own figures lends its year:
 *   _En 2025, d'après l'ONU…_. The `why` names the page it was checked on.
 *
 * It is not a place to make a good question better. Every row carries the `why` it
 * was repaired for, so a later reader can disagree with the judgement rather
 * than guess at it.
 */
const questionRepairSchema = z.object({
  accepted: z.array(z.string()).optional(),
  answer: z.string().optional(),
  decoys: z.tuple([z.string(), z.string(), z.string()]).optional(),
  drop: z.boolean().optional(),
  isAdult: z.boolean().optional(),
  note: z.string().nullable().optional(),
  prompt: z.string().optional(),
  why: z.string()
})

const REPAIRS_PATH = join(HERE, 'question-repairs.json')
const repairs = orStop(
  readJsonFile(REPAIRS_PATH, z.record(z.string(), questionRepairSchema)),
  REPAIRS_PATH
)

/**
 * Rows that are only a question because their own three decoys are under them,
 * where the source did not already say so of the whole rubric they come from.
 * *Which country drives on the left side of the road?* answers Japan, and so
 * does India, and seventy others: nothing in the wording is wrong, the answer is
 * simply picked out of a set the sentence never names. A room typing into a
 * field cannot win one.
 *
 * It is a column rather than a rule because no rule finds it *here*. The regex
 * that used to stand in for this caught the three quarters that say *which of
 * these* out loud and missed *what country is not a part of Scandinavia?*, which
 * is the same question with no marker at all — and it excluded 154 rows that are
 * perfectly answerable. Reading all 6 286 is what produced the list, and the
 * list is the artefact worth keeping.
 *
 * One rubric is the exception, and it is a rubric rather than a row: every
 * QUADRIQUIZZ question is the same riddle shape, so the source says so for all
 * of them at once. That is what `choiceOnly` on the ingested row carries, and
 * the two are read together — a rule where one exists, a reading everywhere
 * else.
 */
const censusIds = (path: string): ReadonlySet<string> =>
  new Set(
    orStop(readJsonFile(path, z.array(z.object({ id: z.string() }))), path).map(
      ({ id }) => id
    )
  )

const CHOICE_ONLY_PATH = join(HERE, 'choice-only-questions.json')
const choiceOnlyIds = censusIds(CHOICE_ONLY_PATH)

/**
 * Rows the notability rule calls well known and a reading does not. French
 * Wikipedia traffic measures whether the *answer* is famous, and Mintaka asks
 * hard questions about famous answers: the eighth president of the United
 * States, the third *Elder Scrolls*, the third of the Great Lakes by volume.
 * Read row by row, a quarter of its well-known French half was a question a
 * French table does not know, and no column of the source told them apart.
 * Same shape and same reason as the choice-only list: a reading, kept.
 */
const NOT_WELL_KNOWN_PATH = join(HERE, 'not-well-known-questions.json')
const notWellKnownIds = censusIds(NOT_WELL_KNOWN_PATH)

/**
 * Rows a table outside one country is not expected to know — a French TV
 * presenter, a Portuguese district, where an obscure French deputy died —
 * tagged with that country, so its own table chooses whether to hear them
 * and no other table is dealt them. Every row not listed is everyone's. No
 * column of any source says it: a reading, row by row, like the two above.
 */
const HOME_COUNTRY_PATH = join(HERE, 'home-country-questions.json')
const homeCountryById = new Map(
  orStop(
    readJsonFile(
      HOME_COUNTRY_PATH,
      z.array(z.object({ homeCountry: countryCodeSchema, id: z.string() }))
    ),
    HOME_COUNTRY_PATH
  ).map(({ homeCountry, id }) => [id, homeCountry])
)

/** The ingested row with this repository's own reading laid over the source's. */
const banked = (question: BankedQuestion) => ({
  ...question,
  homeCountry: homeCountryById.get(question.id) ?? null,
  choiceOnly: question.choiceOnly || choiceOnlyIds.has(question.id),
  isWellKnown: question.isWellKnown && !notWellKnownIds.has(question.id)
})

/**
 * A question typed mode cannot be won at. The decoys are the source saying what
 * it considers a different answer, so one the matcher would grade right is a
 * row where the two disagree — and an answer that folds away to nothing, `-`
 * among Ed Sheeran's albums, is one nobody can type at all.
 *
 * Both are dropped rather than carried, because a room is dealt whatever comes
 * up: a question that cannot be answered is worse than a bank three rows
 * shorter, and there are six thousand of them.
 */
const isWinnableTyped = (question: BankedQuestion): boolean =>
  gradeQuizGuess({ guess: question.answer, question }).isCorrect &&
  !question.decoys.some(
    (decoy) => gradeQuizGuess({ guess: decoy, question }).isCorrect
  )

/**
 * Upstream reissues a question under a new pack id — a crossword grid
 * republished, a Gainsbourg question in two packs about him — and the guard a
 * room already has against repeating itself is by id, so a game can ask the same
 * thing twice. The prompt is what a player recognises, so that is the key,
 * normalised the way a typed answer is.
 *
 * The first of a group survives, which is a coin toss wherever the copies
 * disagree on the answer. Those are the ones worth a repair, so they are named
 * rather than settled in silence.
 */
const withoutRepeatedPrompts = (
  questions: BankedQuestion[]
): BankedQuestion[] => {
  const seen = new Set<string>()

  return questions.filter((question) => {
    const key = `${question.language}::${normalizeAnswer(question.prompt)}`

    if (seen.has(key)) {
      return false
    }

    seen.add(key)

    return true
  })
}

const repaired = (question: BankedQuestion): BankedQuestion => {
  const repair = repairs[question.id]

  return repair === undefined
    ? question
    : {
        ...question,
        accepted: repair.accepted ?? question.accepted,
        answer: repair.answer ?? question.answer,
        decoys: repair.decoys ?? question.decoys,
        isAdult: repair.isAdult ?? question.isAdult,
        note: repair.note === undefined ? question.note : repair.note,
        prompt: repair.prompt ?? question.prompt
      }
}

const report = (ingested: IngestedQuestions): void => {
  const byCategory = new Map<string, number>()

  for (const question of ingested.questions) {
    byCategory.set(
      question.category,
      (byCategory.get(question.category) ?? 0) + 1
    )
  }

  const { language, source } = ingested.attribution

  console.info(
    `\n${ingested.questions.length} questions from ${source} (${language}):`
  )

  for (const [category, count] of [...byCategory].toSorted(
    ([, left], [, right]) => right - left
  )) {
    const share = count / ingested.questions.length

    console.info(
      `  ${category.padEnd(10)} ${String(count).padStart(5)}  ${Math.round(share * 100)}%`
    )
  }

  if (ingested.rejections.length > 0) {
    console.info(`  ${ingested.rejections.length} rejected`)
  }
}

const run = async (): Promise<void> => {
  await mkdir(dirname(BANK_PATH), { recursive: true })

  console.info('OpenQuizzDB (fr)')
  const french = await ingestOpenQuizzDb()

  console.info('\nPolyFact (fr)')
  const wikidata = await ingestPolyFact()

  console.info('\nMintaka (fr)')
  const mintaka = await ingestMintaka({
    handDecoys: new Map(
      Object.entries(repairs).flatMap(([id, { decoys }]) =>
        decoys === undefined ? [] : [[id, decoys]]
      )
    )
  })

  console.info('\nVikidia (fr)')
  const vikidia = await ingestVikidia()

  console.info('\nMMMLU (fr)')
  const mmmlu = await ingestMmmlu()

  console.info('\nOpen Trivia DB (en)')
  const english = await ingestOpenTdb()

  const frenchQuotes = ingestQuotes('fr')
  const englishQuotes = ingestQuotes('en')
  const frenchVideoGames = ingestVideoGames()
  const frenchCelebrities = ingestCelebrities('fr')
  const englishCelebrities = ingestCelebrities('en')
  const portuguese = ingestPortuguese({
    mintaka: mintaka.attribution,
    oqdb: french.attribution,
    otdb: english.attribution,
    vikidia: vikidia.attribution
  })

  const sourced = [
    ...french.questions,
    ...wikidata.questions,
    ...mintaka.questions,
    ...vikidia.questions,
    ...mmmlu.questions,
    ...english.questions,
    ...frenchQuotes.questions,
    ...englishQuotes.questions,
    ...frenchVideoGames.questions,
    ...frenchCelebrities.questions,
    ...englishCelebrities.questions,
    ...portuguese.questions
  ]
  const offered = sourced
    .filter((question) => repairs[question.id]?.drop !== true)
    .map(repaired)
  const winnable = offered.filter(isWinnableTyped)
  const questions = withoutRepeatedPrompts(winnable)

  const bank = {
    attributions: [
      french.attribution,
      wikidata.attribution,
      mintaka.attribution,
      vikidia.attribution,
      mmmlu.attribution,
      english.attribution,
      ...portuguese.attributions
    ],
    licence: BANK_LICENCE,
    questions: questions.map(banked)
  }

  await writeFile(BANK_PATH, `${JSON.stringify(bank, null, 2)}\n`, 'utf8')

  report(french)
  report(wikidata)
  report(mintaka)
  report(vikidia)
  report(mmmlu)
  report(english)
  report(frenchQuotes)
  report(englishQuotes)
  report(frenchVideoGames)
  report(frenchCelebrities)
  report(englishCelebrities)
  report({
    attribution: meleeAttribution('pt'),
    questions: portuguese.questions,
    rejections: []
  })

  console.info(`\n${bank.questions.length} questions → ${BANK_PATH}`)

  for (const question of offered.filter((one) => !isWinnableTyped(one))) {
    console.info(
      `  unwinnable ${question.id}: "${question.answer}" among ${question.decoys.join(', ')}`
    )
  }

  const kept = new Set(questions.map(({ id }) => id))

  for (const question of winnable.filter(({ id }) => !kept.has(id))) {
    console.info(`  repeated ${question.id}: "${question.prompt}"`)
  }

  for (const rejection of [
    ...french.rejections,
    ...wikidata.rejections,
    ...mintaka.rejections,
    ...vikidia.rejections,
    ...english.rejections
  ]) {
    console.info(`  rejected ${rejection}`)
  }

  const sourcedIds = new Set(sourced.map(({ id }) => id))

  for (const id of Object.keys(repairs)) {
    if (!sourcedIds.has(id)) {
      console.warn(`  stale repair ${id}: no row carries that id any more`)
    }
  }

  for (const id of choiceOnlyIds) {
    if (!sourcedIds.has(id)) {
      console.warn(`  stale choice-only ${id}: no row carries that id any more`)
    }
  }

  for (const id of homeCountryById.keys()) {
    if (!sourcedIds.has(id)) {
      console.warn(
        `  stale home country ${id}: no row carries that id any more`
      )
    }
  }

  for (const id of notWellKnownIds) {
    if (!sourcedIds.has(id)) {
      console.warn(
        `  stale not-well-known ${id}: no row carries that id any more`
      )
    }
  }
}

await run()
