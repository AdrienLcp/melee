import { z } from 'zod'

import {
  type CountryCode,
  countryCodeSchema
} from '@melee/protocol/country-code'
import type { Difficulty } from '@melee/protocol/difficulty'
import { type HomeContent, isDealtHome } from '@melee/protocol/home-content'
import {
  type HostQuestion,
  type QuestionCategory,
  type QuestionDrawSettings,
  type QuestionLanguage,
  questionCategorySchema,
  questionLanguageSchema,
  questionLanguages,
  writtenInOneLanguage
} from '@melee/protocol/question'

import { pickRandom } from '@melee/core/helpers/random'
import {
  type ContentTier,
  dealByDifficulty,
  drawByDifficulty,
  softensDecoys
} from '@melee/core/round/difficulty-draw'

import {
  asksACapitalTheRubricAsks,
  bankedCapitalQuestions
} from './capital-questions'
import { celebrityPhotoQuestionsOf } from './celebrity-photo-questions'
import { bankedFlagQuestions } from './flag-questions'
import { bankedKidsQuestions } from './kids-questions'
import { bankedLogicQuestions } from './logic-questions'
import bank from './question-bank.json' with { type: 'json' }
import { bankedRebusQuestions } from './rebus-questions'
import {
  bankedSilhouetteDrawingQuestions,
  bankedSilhouetteQuestions
} from './silhouette-questions'
import { wordFormsOf } from './word-forms'

/**
 * The one module that knows where the questions came from. Everything above it
 * speaks `HostQuestion`, so moving to another bank — a second language, a
 * curated file, an API somebody finally publishes — is a rewrite of this file
 * and of nothing else.
 *
 * The bank is a bundled asset rather than a network call, and that is a
 * property worth keeping: a quiz whose data weighs less than a photograph has
 * no business going down because somebody else's web server did, in the middle
 * of a party.
 */
const writtenRowSchema = z.object({
  accepted: z.array(z.string()),
  answer: z.string().min(1),
  category: questionCategorySchema,
  /**
   * Whether the prompt is only a question with its own three decoys under it.
   * *Which country drives on the left side of the road?* answers Japan, and so
   * does India: the sentence names no set, so only the four on screen do. Drawn
   * for a room that will show them and nowhere else — see `drawQuestion`.
   */
  choiceOnly: z.boolean(),
  decoys: z.tuple([z.string(), z.string(), z.string()]),
  /**
   * The country whose table alone is expected to know it — a French TV
   * presenter, a French county — and `null` for a question of every table's.
   * A reading, row by row: see `home-country-questions.json`.
   */
  homeCountry: countryCodeSchema.nullable(),
  id: z.string().min(1),
  /**
   * Drawn only for a room that is not `isFamilyFriendly`. A rating beside the
   * category rather than one more category: a question about a porn actress's
   * first album is a celebrities question that happens to be adult, and folding
   * the two axes into one row is what makes such a control read as a mistake.
   */
  isAdult: z.boolean(),
  /**
   * Whether the room can be expected to have heard of what this asks about.
   * The two halves reach it their own way — Open Trivia DB rates its own rows,
   * and a French row is read off the traffic its subject's Wikipedia article
   * takes — and the field says only what the room is promised.
   */
  isWellKnown: z.boolean(),
  language: questionLanguageSchema,
  note: z.string().nullable(),
  prompt: z.string().min(1),
  /** The upstream pack, so a question that turns out to be wrong is traceable. */
  theme: z.string()
})

/** A row of `question-bank.json` as it was written: one language's text. */
export type WrittenRow = z.infer<typeof writtenRowSchema>

/**
 * A row as the bank holds it, which is more than a round needs: the rating that
 * decides whether it may be drawn, and the pack it came from. Neither belongs
 * to the game, so `hostQuestionOf` names the fields that do rather than
 * spreading the row into a round.
 */
export type BankedQuestion = HostQuestion &
  Pick<
    WrittenRow,
    'choiceOnly' | 'homeCountry' | 'isAdult' | 'isWellKnown' | 'theme'
  > & {
    category: QuestionCategory
    /**
     * The decoys an `easy` room is shown instead, from other continents — a
     * child picks Japan's flag beside Brazil's, not beside Bangladesh's. Only a
     * country rubric carries them: a near miss is the game everywhere else.
     */
    easyDecoys: HostQuestion['decoys'] | null
    /**
     * The one language the row was written in, and `null` for a country
     * rubric's, which is written in all three and dealt to a room whatever it
     * speaks: each screen reads the flag's answer in its own.
     */
    language: QuestionLanguage | null
    /**
     * How hard the rubric that built the row ranks it. `null` on the bank's
     * own rows, which carry `isWellKnown` and nothing finer.
     */
    tier: ContentTier | null
  }

/** A row written in one language, standing in every locale a screen reads. */
const bankedFromWritten = (row: WrittenRow): BankedQuestion => ({
  ...row,
  ...writtenInOneLanguage(row),
  accepted: [...new Set([...row.accepted, ...wordFormsOf(row)])],
  easyDecoys: null,
  figure: null,
  flag: null,
  photo: null,
  rebus: null,
  silhouette: null,
  tier: null
})

/**
 * Parsed once, on the first draw rather than at boot. Every cold start of a
 * Durable Object evaluates this module, and most rooms are not a quiz: parsing
 * 5.6 MB of rows there held each first request for seconds. A bank that no
 * longer matches the schema is still caught before a deploy, by the corpus
 * sweep in `question-bank.test.ts`, which reads the rows through this same
 * parse.
 *
 * The parse rather than the JSON's own type: the type TypeScript infers from
 * the literal degraded the day the English half started carrying `accepted`
 * spellings, and a `decoys` silently widening to `any` takes the sweep's
 * guarantees with it.
 */
let parsedBank: BankedQuestion[] | undefined

export const bankedQuestions = (): BankedQuestion[] => {
  if (parsedBank === undefined) {
    const written = z
      .array(writtenRowSchema)
      .parse(bank.questions)
      .filter((row) => !asksACapitalTheRubricAsks(row))
      .map(bankedFromWritten)

    parsedBank = [
      ...written,
      ...celebrityPhotoQuestionsOf(written),
      ...bankedFlagQuestions(),
      ...bankedCapitalQuestions(),
      ...bankedRebusQuestions(),
      ...bankedKidsQuestions(),
      ...bankedSilhouetteQuestions(),
      ...bankedSilhouetteDrawingQuestions(),
      ...bankedLogicQuestions()
    ]
  }

  return parsedBank
}

/**
 * Split once, with the parse, because a room only ever draws from one language
 * and, at `mixed`, from one category: the two banks are separate downloads from
 * separate sources, and scanning every row on every draw to keep one category
 * of them cost a test of twelve hundred draws its timeout on a loaded machine.
 * A country rubric's row stands in every language's list, being written in
 * all three.
 */
let questionsByLanguage:
  | Map<string, Map<QuestionCategory, BankedQuestion[]>>
  | undefined

const categoriesIn = (
  language: QuestionLanguage
): Map<QuestionCategory, BankedQuestion[]> => {
  questionsByLanguage ??= new Map(
    questionLanguages.map((rowsLanguage) => [
      rowsLanguage,
      Map.groupBy(
        bankedQuestions().filter(
          (question) =>
            question.language === null || question.language === rowsLanguage
        ),
        (question) => question.category
      )
    ])
  )

  return questionsByLanguage.get(language) ?? new Map()
}

/** The round's question, with the softer decoys when its tier and the room's level call for them and the row has them. */
export const hostQuestionOf = ({
  difficulty,
  question
}: {
  difficulty: Difficulty
  question: BankedQuestion
}): HostQuestion => {
  const {
    accepted,
    answer,
    category,
    decoys,
    easyDecoys,
    figure,
    flag,
    id,
    note,
    photo,
    prompt,
    rebus,
    silhouette
  } = question

  return {
    accepted,
    answer,
    category,
    decoys:
      easyDecoys !== null &&
      softensDecoys({ difficulty, tier: tierOfQuestion(question) })
        ? easyDecoys
        : decoys,
    figure,
    flag,
    id,
    note,
    photo,
    prompt,
    rebus,
    silhouette
  }
}

/**
 * A rubric's row carries its tier. The bank's own carry a verdict, not a
 * ladder — heard of or not — so they hold no medium tier, and `mixed` deals
 * their two halves in equal shares.
 */
const tierOfQuestion = ({ isWellKnown, tier }: BankedQuestion): ContentTier =>
  tier ?? (isWellKnown ? 'easy' : 'hard')

let tierById: Map<string, ContentTier> | undefined

/** The tier of a banked question by its id, `null` for one the bank never held — a deck's line. */
export const tierOfBankedQuestion = (id: string): ContentTier | null => {
  tierById ??= new Map(
    bankedQuestions().map((question) => [question.id, tierOfQuestion(question)])
  )

  return tierById.get(id) ?? null
}

/**
 * The rubrics that hold several kinds of picture, one `theme` each, and deal
 * each kind an equal share: the silhouettes hold a hundred and seventy
 * countries beside a few dozen landmarks, characters and animals, and a draw
 * over rows made the drawings a round in five. Nowhere else, because a theme
 * is an upstream pack everywhere else, not something a table chose.
 */
const RUBRICS_DEALT_BY_THEME = new Set<QuestionCategory>(['silhouettes'])

/**
 * One question the room has not had yet. `playedIds` is the room's memory
 * rather than this module's: two rooms playing at once must be able to draw the
 * same question, and a bank that remembered would leak one party into another.
 *
 * An empty `categories` means every category, the same way an empty genre list
 * does for the blind test.
 *
 * **The category is drawn first, then a question inside it**, which is what
 * makes "every subject" a mix rather than a reflection of how lopsided a bank
 * happens to be. Drawing uniformly over questions gave an English room a video
 * game once every five rounds and a history question once every twenty, because
 * `arts` is 55% of that bank and `history` 10%. It self-corrects as an evening
 * runs: a category whose questions have all been played holds nothing eligible
 * any more, so it stops being offered.
 *
 * `isUsable` is how a game asks for a shape of question rather than a subject.
 * A `choiceOnly` row wants its own decoys on screen, which is true of a quiz in
 * `choice` mode and of nothing else: typed mode has a text field.
 *
 * **At `easy` and `hard` the level's tier is drawn before the category**
 * (`dealByDifficulty`), so `easy` deals a question a room has heard of
 * whenever any ticked subject still holds one. **At `mixed` the category comes
 * first and the tier inside it**: only the country rubrics and the rebus hold
 * a `medium` tier, and a tier drawn first sent a third of every evening to
 * those four subjects of thirteen.
 *
 * `previousCategory` is the round just played, and is not drawn again while
 * another category is left: an independent draw dealt two flags in a row one
 * round in three over three rubrics, and a table reads that as a broken mix.
 */
export const drawQuestion = ({
  homeContent = 'beside',
  homeCountry = null,
  isUsable,
  ...draw
}: {
  homeContent?: HomeContent
  /** The table's country: its own rows are dealt as `homeContent` says, and a table with none is dealt everyone's alone. */
  homeCountry?: CountryCode | null
  /** The room's own setting: no adult-rated row is drawn while it holds. */
  isFamilyFriendly: boolean
  isUsable: (question: BankedQuestion) => boolean
  playedIds: ReadonlySet<string>
  previousCategory?: QuestionCategory | null
  settings: QuestionDrawSettings
}): BankedQuestion | null => {
  const dealtAs = (dealt: HomeContent) =>
    drawDealt({
      ...draw,
      isUsable: (question) =>
        isUsable(question) &&
        isDealtHome({
          homeContent: dealt,
          homeCountry,
          rowCountry: question.homeCountry
        })
    })

  // A table's own questions alone run out first, and the evening then goes
  // on beside everyone's rather than stopping.
  return homeContent === 'only'
    ? (dealtAs('only') ?? dealtAs('beside'))
    : dealtAs(homeContent)
}

const drawDealt = ({
  isFamilyFriendly,
  isUsable,
  playedIds,
  previousCategory = null,
  settings
}: {
  isFamilyFriendly: boolean
  isUsable: (question: BankedQuestion) => boolean
  playedIds: ReadonlySet<string>
  previousCategory?: QuestionCategory | null
  settings: QuestionDrawSettings
}): BankedQuestion | null => {
  const isEligible = (question: BankedQuestion): boolean =>
    !playedIds.has(question.id) &&
    !(isFamilyFriendly && question.isAdult) &&
    isUsable(question)
  const ticked = [...categoriesIn(settings.language)].filter(
    ([category]) =>
      settings.categories.length === 0 || settings.categories.includes(category)
  )

  const categoryToDeal = (
    canBeDealt: (question: BankedQuestion) => boolean
  ): BankedQuestion[] => {
    const stocked = ticked.filter(([, rows]) => rows.some(canBeDealt))
    const fresh =
      previousCategory !== null && stocked.length > 1
        ? stocked.filter(([category]) => category !== previousCategory)
        : stocked
    const [category, rows] = pickRandom(fresh) ?? [null, []]
    const eligibleRows = rows.filter(canBeDealt)

    return category !== null && RUBRICS_DEALT_BY_THEME.has(category)
      ? (pickRandom([
          ...Map.groupBy(eligibleRows, ({ theme }) => theme).values()
        ]) ?? [])
      : eligibleRows
  }

  if (settings.difficulty === 'mixed') {
    return drawByDifficulty({
      difficulty: 'mixed',
      pool: categoryToDeal(isEligible),
      tierOf: tierOfQuestion
    })
  }

  return dealByDifficulty({
    deal: (share) => {
      const inShare = new Set(share)

      return pickRandom(categoryToDeal((question) => inShare.has(question)))
    },
    difficulty: settings.difficulty,
    pool: ticked.flatMap(([, rows]) => rows.filter(isEligible)),
    tierOf: tierOfQuestion
  })
}
