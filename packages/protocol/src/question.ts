// cspell:words heures jours
import { z } from 'zod'

import { difficultySchema } from './difficulty'
import { localizedTextSchema, sameInEveryLocale } from './locale'

/**
 * The subjects a host ticks. The fold from a source's own rubrics onto these is
 * coarse on purpose: a handful of chips fit a phone, and a room choosing between
 * twenty-eight is a room reading a menu instead of playing.
 *
 * The list is also the draw's odds dial, because a category is drawn before a
 * question is — so splitting one in two doubles what it is drawn for. `cinema`
 * left `arts` for exactly that reason: it was the only chip whose name did not
 * say what ticking it would give, holding films, television, animation and
 * video games beside music, books and painting, and half the bank with them.
 * `videogames` left on the same argument and took the single biggest block in
 * the bank with it.
 *
 * `quotes` is the one chip that names a way of asking rather than a subject — a
 * line from a film, a series, a video game, an ad or a real person, and the
 * room names where it comes from. It is not folded into `cinema` because a
 * table asks for it by name, and a room that ticks it alone is playing a
 * different game from one that ticks cinema. `flags` is another: a flag on
 * every screen, and the room names whose it is. `rebus` the third: a title
 * written in emojis. `capitals` the fourth: the room names a country's capital.
 * `silhouettes` the fifth: a country's outline alone, or a landmark, a
 * character or an animal drawn as one, and the room names it.
 * `celebrities` left `arts` and `cinema` like them: people appeared there only
 * askance, as a film's director or a book's author, and a table asking for
 * people — who sang it, who plays them, what their real name is — got none.
 * Written in each language on its own rows, since a country's stars are its own.
 * `kids` names who it is for rather than a subject: questions a ten-year-old
 * answers beside the adults, because the bank's `easy` is a subject the room
 * has heard of, not a question a child can answer. Written in each language
 * on its own row, so it is not one of `everyLanguageCategories`.
 * `logic` is answered by thinking rather than by knowing — a sequence to
 * finish, gears to follow, a figure to read — and belongs to no country, so
 * each row is written in all three languages.
 */
export const questionCategories = [
  'history',
  'geography',
  'flags',
  'capitals',
  'silhouettes',
  'logic',
  'science',
  'arts',
  'cinema',
  'celebrities',
  'quotes',
  'rebus',
  'kids',
  'videogames',
  'sport',
  'everyday'
] as const

export const questionCategorySchema = z.enum(questionCategories)

/** The subjects each screen reads in its own language: a country named in each, or a row written in all three. */
export const everyLanguageCategories = [
  'flags',
  'capitals',
  'silhouettes',
  'logic'
] as const satisfies readonly QuestionCategory[]

const EVERY_LANGUAGE_CATEGORIES = new Set<QuestionCategory>(
  everyLanguageCategories
)

/** Whether a quiz asking `categories` deals nothing its `language` decides. */
export const isAskedInEveryLanguage = (
  categories: readonly QuestionCategory[]
): boolean =>
  categories.length > 0 &&
  categories.every((category) => EVERY_LANGUAGE_CATEGORIES.has(category))

/**
 * What the room is trying to answer. Only ever on the wire inside a host-only
 * message, or inside the round's reveal — the same rule the track identity
 * lives under, and enforced the same way.
 *
 * The decoys are authored per question rather than drawn from the pool. A blind
 * test can borrow three other tracks and they are all plausible; "1789" is not
 * a plausible wrong answer to which river runs through Paris, and a quiz whose
 * odd one out gives the answer away is not a quiz.
 */
export const questionSchema = z.object({
  /**
   * Other spellings a typed answer may take, in every language the question
   * is read in. The matcher folds case and accents already.
   */
  accepted: z.array(z.string()),
  answer: localizedTextSchema,
  /** `null` for a question an evening brought with no subject of the bank's. */
  category: questionCategorySchema.nullable(),
  decoys: z.tuple([
    localizedTextSchema,
    localizedTextSchema,
    localizedTextSchema
  ]),
  id: z.string().min(1),
  /**
   * What the room is told once the answer is public — where the beach in the
   * film actually is, why the record stood for forty years. It travels with the
   * answer and never before it, which is why it lives here rather than on the
   * prompt. In each screen's language, like the answer.
   */
  note: localizedTextSchema.nullable()
})

/**
 * A flag the app serves under `/flags/`, named after its own content so the
 * name a player is sent says nothing of the country. The shape is a file name
 * and nothing else, so a frame can never point a screen at another address.
 */
export const flagFileSchema = z.string().regex(/^[0-9a-f]{12}\.svg$/)

/**
 * An outline the app serves under `/silhouettes/` — a country's, or a
 * hand-drawn landmark, character or animal — named after its own content for
 * the flag's reason.
 */
export const silhouetteFileSchema = z.string().regex(/^[0-9a-f]{12}\.svg$/)

/**
 * A figure the logic rubric asks to read, served under `/figures/` and named
 * after its own content for the flag's reason.
 */
export const figureFileSchema = z.string().regex(/^[0-9a-f]{12}\.svg$/)

/**
 * A photograph the app serves under `/pictures/`, named after its own content
 * like a flag, so a frame can never point a screen at another address.
 */
export const pictureFileSchema = z.string().regex(/^[0-9a-f]{12}\.webp$/)

/** The longest side a bundled photograph is resized to. */
export const PICTURE_LONG_SIDE = 640

/**
 * A photograph of what a question measures, with the size it is stored at so
 * a screen lays its frame out before the file arrives.
 */
export const estimatePhotoSchema = z.object({
  file: pictureFileSchema,
  height: z.number().int().positive().max(PICTURE_LONG_SIDE),
  width: z.number().int().positive().max(PICTURE_LONG_SIDE)
})

/**
 * The half a player may see: the question without any of its answers. Without
 * its id either, which the banks name after the answer (`rebus-en-titanic`).
 */
export const questionPromptSchema = z.object({
  /** `null` for a question an evening brought with no subject of the bank's: the screen shows no chip. */
  category: questionCategorySchema.nullable(),
  /**
   * The figure a logic question asks to read — shapes, gears, a stack of
   * cubes — drawn larger than an outline and kept on the reveal beside the
   * note; `null` on every other question.
   */
  figure: figureFileSchema.nullable(),
  /** The flag the question is about, drawn beside the prompt; `null` on every other question. */
  flag: flagFileSchema.nullable(),
  /** The face a "who is this?" question asks to name, beside the prompt; `null` on every other question. */
  photo: estimatePhotoSchema.nullable(),
  /**
   * In each screen's language. A country rubric writes it three times; every
   * other question was written in one, which stands in all three.
   */
  prompt: localizedTextSchema,
  /**
   * The title written in emojis, drawn large above the prompt; `null` on every
   * other question. Its own field rather than part of the prompt, because the
   * prompt is the sentence asking what to name and this is the thing to read.
   */
  rebus: z.string().min(1).max(64).nullable(),
  /** The outline the question is about — a country's or a drawing's — beside the prompt; `null` on every other question. */
  silhouette: silhouetteFileSchema.nullable()
})

/**
 * What a number typed alone would lack: its unit, _2_ for _Deux heures_ beside
 * _Deux jours_, or its magnitude, _3_ for _3 millions_. Said under the field
 * while the round is open, and it names neither.
 */
export const answerPrecisionSchema = z.enum(['magnitude', 'unit'])

/**
 * What becomes public at the reveal, and not a moment before — the mirror of
 * the blind test's `revealedTrack`. The note travels with the answer rather
 * than beside it, because it gives the answer away.
 */
export const revealedQuestionSchema = z.object({
  answer: localizedTextSchema,
  note: localizedTextSchema.nullable()
})

export const hostQuestionSchema = questionPromptSchema.extend(
  questionSchema.shape
)

/**
 * The text of a question written in one language — a bank row, a line a host
 * typed — standing in every locale, so each screen reads its own and finds
 * the same words. An empty note is no note.
 */
export const writtenInOneLanguage = ({
  answer,
  decoys,
  note,
  prompt
}: {
  answer: string
  decoys: readonly [string, string, string]
  note: string | null
  prompt: string
}): Pick<HostQuestion, 'answer' | 'decoys' | 'note' | 'prompt'> => ({
  answer: sameInEveryLocale(answer),
  decoys: [
    sameInEveryLocale(decoys[0]),
    sameInEveryLocale(decoys[1]),
    sameInEveryLocale(decoys[2])
  ],
  note: note === null || note === '' ? null : sameInEveryLocale(note),
  prompt: sameInEveryLocale(prompt)
})

/**
 * The language the questions are drawn in — a property of the room, never of
 * the reader. The interface locale is stored per device, so two players in one
 * room can hold different ones, and dealing each of them a question from their
 * own would not be one game.
 */
export const questionLanguages = ['en', 'fr', 'pt'] as const

export const questionLanguageSchema = z.enum(questionLanguages)

/**
 * What any game drawing from the bank has to choose — the three things the bank
 * is asked, not a shape a game's settings are expected to share. The quiz keeps
 * its own duration beside these, and a game that wants the bank on different
 * terms takes what it needs rather than widening this.
 */
export const questionDrawSettingsSchema = z.object({
  /** Empty means every category, the same way an empty genre list means every genre. */
  categories: z.array(questionCategorySchema),
  /**
   * Which tiers of the bank are dealt. Defaulted so a setup stored before the
   * level replaced the `wellKnownOnly` switch still parses; a switch that was
   * on is read as `easy` by the storage that kept it.
   *
   * The tier is drawn *before* the category, so `easy` deals an easy question
   * whenever one is left in any ticked subject, rather than falling through
   * inside whichever subject the draw happened to land on.
   */
  difficulty: difficultySchema.default('mixed'),
  language: questionLanguageSchema
})

export type QuestionDrawSettings = z.infer<typeof questionDrawSettingsSchema>

export type QuestionCategory = z.infer<typeof questionCategorySchema>
export type Question = z.infer<typeof questionSchema>
export type FlagFile = z.infer<typeof flagFileSchema>
export type EstimatePhoto = z.infer<typeof estimatePhotoSchema>
export type FigureFile = z.infer<typeof figureFileSchema>
export type SilhouetteFile = z.infer<typeof silhouetteFileSchema>
export type AnswerPrecision = z.infer<typeof answerPrecisionSchema>
export type QuestionPrompt = z.infer<typeof questionPromptSchema>
export type RevealedQuestion = z.infer<typeof revealedQuestionSchema>
export type HostQuestion = z.infer<typeof hostQuestionSchema>
export type QuestionLanguage = z.infer<typeof questionLanguageSchema>
