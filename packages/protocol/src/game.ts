import { z } from 'zod'

import { atlasDirectionSchema, atlasPlaceSetSchema } from './atlas'
import {
  BLACK_SQUARE_DEFAULT_ANSWER_COUNT,
  blackSquareAnswerCountSchema,
  blackSquareDomains,
  blackSquareDomainSetSchema
} from './black-square'
import { countryCodeSchema } from './country-code'
import { difficultySchema } from './difficulty'
import { QUANTITY_TOPICS, quantityTopicSetSchema } from './estimate'
import {
  DEFAULT_CLUE_DURATION_MS,
  FIVE_CLUES_CLUE_COUNT,
  fiveCluesSubjectSetSchema,
  fiveCluesSubjects,
  MAX_CLUE_DURATION_MS,
  MIN_CLUE_DURATION_MS
} from './five-clues'
import { homeContentChoiceSchema } from './home-content'
import {
  DEFAULT_LIGHTS_HAS_TRAPS,
  DEFAULT_LIGHTS_WINDOW_MS,
  lightsWindowMsSchema
} from './lights'
import { matchsticksGoalSchema } from './matchsticks'
import {
  DEFAULT_MYSTERY_WORD_LENGTHS,
  mysteryWordLengthSchema,
  mysteryWordLengthsSchema
} from './mystery-word'
import {
  MAX_PETIT_BAC_CATEGORIES,
  MIN_PETIT_BAC_CATEGORIES,
  MIN_PLAYABLE_PETIT_BAC_LETTERS,
  petitBacCategoryCountSchema,
  petitBacCategorySchema,
  petitBacLetterSchema,
  petitBacLetters,
  RARE_PETIT_BAC_LETTERS
} from './petit-bac'
import {
  DEFAULT_PUZZLES_ROUND_MS,
  puzzleKinds,
  puzzleSetSchema,
  puzzlesRoundMsSchema
} from './puzzles'
import { questionDrawSettingsSchema, questionLanguageSchema } from './question'
import { DEFAULT_SCALE_ROUND_MS, scaleRoundMsSchema } from './scale'
import { slateItemCountSchema, slateLabelsSchema } from './slate'
import { swatchShowMsSchema } from './swatch'
import {
  MAX_THINK_ALIKE_ROUND_MS,
  MIN_THINK_ALIKE_ROUND_MS
} from './think-alike'
import {
  timelineEras,
  timelineEraSetSchema,
  timelineThemes,
  timelineThemeSetSchema
} from './timeline'
import { EVERY_STRAND, trackDifficultySchema, trackSourceSchema } from './track'

export const gameKinds = [
  'blindtest',
  'buzzer',
  'challenge',
  'blacksquare',
  'innerclock',
  'matchsticks',
  'petitbac',
  'quiz',
  'reflex',
  'slate',
  'timeline',
  'atlas',
  'swatch',
  'mostlikely',
  'estimate',
  'higherlower',
  'mysteryword',
  'longestword',
  'makenumber',
  'thinkalike',
  'fiveclues',
  'lights',
  'rush',
  'puzzles',
  'scale',
  'pairsbrawl'
] as const

export const gameKindSchema = z.enum(gameKinds)

/**
 * The games a room may actually be opened for. It is not `gameKinds` and must
 * not collapse into it: a game is served in full before it has screens, and a
 * room opened on one of those would render another game's round. Refusing it at
 * the door beats opening a room whose first "start" cannot be looked at.
 *
 * `slate` spent a stage in exactly that window, as `reflex` did before it and
 * every game before that.
 *
 * **The order is the shelf's**, not the alphabet's: it is the order the lobby's
 * picker offers and the order the front door draws its cards in — the games a
 * host judges shelved after the rest there, each group keeping this order — so
 * the two games a table reaches for first come first. Sorting it is a product
 * change.
 */
export const shelvedGames = [
  'blindtest',
  'quiz',
  'slate',
  'reflex',
  'buzzer',
  'atlas',
  'challenge',
  'innerclock',
  'matchsticks',
  'timeline',
  'blacksquare',
  'petitbac',
  'swatch',
  'mostlikely',
  'estimate',
  'higherlower',
  'mysteryword',
  'longestword',
  'makenumber',
  'thinkalike',
  'fiveclues',
  'lights',
  'rush',
  'puzzles',
  'scale',
  'pairsbrawl'
] as const satisfies readonly GameKind[]

export const shelvedGameSchema = z.enum(shelvedGames)

/**
 * The games on trial: served and drawn on a deployment whose `TRIAL_GAMES`
 * switch is on — staging alone — and refused everywhere else. A trial game
 * has no card, no front door and no place in any ready-made line-up but the
 * one holding every trial game, so a table tries it before production does.
 *
 * Promoting one is one commit: out of here, into `shelvedGames`. One that did
 * not work is deleted. When this is empty the trial line-up stays hidden.
 */
export const trialGames = [] as const satisfies readonly GameKind[]

/**
 * What the create-room request may name: the shelf, and the games on trial,
 * which the server refuses again unless its switch is on.
 */
export const openableGames = [...shelvedGames, ...trialGames] as const

export const openableGameSchema = z.enum(openableGames)

/**
 * What a room is playing, and the settings only that game has. The room keeps
 * what every game needs — how a round is answered, how many rounds, the
 * countdown — and hands the rest here.
 *
 * This union exists because a second game exists. It is deliberately not a
 * registry, an engine interface or a payload of unknowns: two implementations
 * are enough to see the shape and not enough to abstract it, and
 * `docs/game-catalogue.md` holds the argument in full.
 */
const homeCountrySchema = countryCodeSchema.nullable().default(null)

/**
 * What a table does with its own country's content: deal it beside
 * everyone's, deal it alone, or leave it out. Defaulted beside, which is how
 * every table played before the host could say, so a setup remembered
 * before it existed still parses.
 */
const homeContentSchema = homeContentChoiceSchema.default('beside')

/** Below half a second a clip is a click, not a song. */
const MIN_CLIP_WINDOW_MS = 500
const MAX_CLIP_WINDOW_MS = 5_000

export const gameSettingsSchema = z.discriminatedUnion('kind', [
  z.object({
    /**
     * How much of the clip the room hears, from the moment it starts — the
     * **flash**: a second of a song everyone knows, then silence for the rest
     * of the round's answer time, which `roundDurationMs` still sets. `null`
     * plays the clip for the whole round. Nothing replays it during the round:
     * the game is one hearing, and the reveal plays the track on. Defaulted so
     * a setup remembered before it existed still parses.
     */
    clipWindowMs: z
      .number()
      .int()
      .min(MIN_CLIP_WINDOW_MS)
      .max(MAX_CLIP_WINDOW_MS)
      .nullable()
      .default(null),
    difficulty: trackDifficultySchema,
    /** What the table does with its own country's content (`isDealtHome`). */
    homeContent: homeContentSchema,
    /**
     * The country whose table this is, seeded from the host's language as the
     * room opens: its own content is dealt beside everyone's, and `null` deals
     * everyone's alone. Defaulted so a setup remembered before it existed
     * still parses.
     */
    homeCountry: homeCountrySchema,
    kind: z.literal('blindtest'),
    /** A Deezer preview is 30 seconds, so this ceiling is a hard limit, not a taste call. */
    roundDurationMs: z.number().int().min(5_000).max(30_000),
    source: trackSourceSchema
  }),
  z.object({
    kind: z.literal('buzzer'),
    /**
     * Whether a wrong answer sits the player out for the rest of the round. The
     * blind test has no say in this — its round is a finite clip, and a table
     * that could buzz forever would burn it in seconds — but a host running a
     * charade does: one go each keeps a loud room honest, where an open field is
     * what a "name five" wants. `host.clearLockouts` reopens it either way.
     */
    locksOutOnMiss: z.boolean()
  }),
  /**
   * Nothing of its own: the line changes every round, so it rides the press
   * that opens one rather than sitting in the settings.
   */
  z.object({ kind: z.literal('challenge') }),
  z.object({
    /**
     * How many of the theme's answers a round deals, obvious and rare mixed.
     * Defaulted so a setup remembered before the count existed still parses.
     */
    answerCount: blackSquareAnswerCountSchema.default(
      BLACK_SQUARE_DEFAULT_ANSWER_COUNT
    ),
    /** Which themes are dealt. Defaulted so a setup remembered before the level existed still parses. */
    difficulty: difficultySchema.default('mixed'),
    /**
     * *Nobody else had it*: at the reveal, a cell one seat alone found pays
     * double. Typed rounds only — a spoken round has one team guessing, so
     * every find is that team's alone. Defaulted so a setup remembered before
     * the switch existed still parses.
     */
    doublesLoneFinds: z.boolean().default(false),
    /**
     * What a round's themes are about. Defaulted to every domain so a setup
     * remembered before they existed still parses.
     */
    domains: blackSquareDomainSetSchema.default([...blackSquareDomains]),
    /** What the table does with its own country's content (`isDealtHome`). */
    homeContent: homeContentSchema,
    /**
     * The country whose table this is, seeded from the host's language as the
     * room opens: its own content is dealt beside everyone's, and `null` deals
     * everyone's alone. Defaulted so a setup remembered before it existed
     * still parses.
     */
    homeCountry: homeCountrySchema,
    kind: z.literal('blacksquare'),
    /**
     * How long a sheet stays open. Longer than a question's, because a round
     * is several answers and a seat keeps sending until its black word or
     * this runs out.
     */
    roundDurationMs: z.number().int().min(30_000).max(180_000)
  }),
  /**
   * Nothing of its own, like a challenge: the count changes every round, so it
   * rides the press that opens one.
   */
  z.object({ kind: z.literal('innerclock') }),
  z.object({
    /**
     * The goals a round may be dealt, one drawn per round. A room ticking only
     * the equations plays the classic; the numbers are dealt by the server and
     * never run out.
     */
    goals: z.array(matchsticksGoalSchema).min(1),
    kind: z.literal('matchsticks'),
    /** How long a puzzle stays up before the room is shown the move. */
    roundDurationMs: z.number().int().min(10_000).max(180_000)
  }),
  z.object({
    /**
     * The host's own list, played every round, or `null` to draw
     * `categoryCount` from the bank for each round.
     */
    categories: z
      .array(petitBacCategorySchema)
      .min(MIN_PETIT_BAC_CATEGORIES)
      .max(MAX_PETIT_BAC_CATEGORIES)
      .nullable(),
    /** How many a drawn round deals; a fixed list is as long as it is. */
    categoryCount: petitBacCategoryCountSchema,
    /**
     * How hard the drawn lines are; a fixed list is played as written.
     * Defaulted so a setup remembered before the level existed still parses.
     */
    difficulty: difficultySchema.default('mixed'),
    /** Left out of the draw, so some letter always stays playable. */
    excludedLetters: z
      .array(petitBacLetterSchema)
      .max(petitBacLetters.length - MIN_PLAYABLE_PETIT_BAC_LETTERS),
    kind: z.literal('petitbac'),
    /** How long the sheets stay open, unless a full one calls stop first. */
    roundDurationMs: z.number().int().min(60_000).max(300_000),
    /** Whether a seat whose every line is filled may close everyone's sheet. */
    stopsWhenFull: z.boolean()
  }),
  questionDrawSettingsSchema.extend({
    /**
     * The table's country, whose own questions — its TV, its counties,
     * its politics — are dealt beside everyone's, and `null` for a table
     * dealt everyone's alone. Defaulted so a setup remembered before it
     * existed still parses.
     */
    homeContent: homeContentSchema,
    homeCountry: homeCountrySchema,
    kind: z.literal('quiz'),
    /** How long a question stays open before the round times out. */
    roundDurationMs: z.number().int().min(5_000).max(120_000)
  }),
  /**
   * Nothing of its own, and the first arm that is empty rather than minimal.
   * The wait before the screen flips is drawn per round rather than set — a
   * fixed one is a wait a room learns to count — and the floor that keeps the
   * race honest is not a taste call either.
   */
  z.object({ kind: z.literal('reflex') }),
  z.object({
    /**
     * How many numbered lines a sheet opens with. The round's own count starts
     * here and grows with `host.addItem`, so a host who goes one cup at a time
     * opens on one — this setting is where the next sheet starts, not a cap.
     */
    itemCount: slateItemCountSchema,
    kind: z.literal('slate'),
    labels: slateLabelsSchema
  }),
  z.object({
    /** Defaulted so a setup remembered before the level existed still parses. */
    difficulty: difficultySchema.default('mixed'),
    /**
     * The country whose table this is, seeded from the host's language as the
     * room opens: its own content is dealt beside everyone's, and `null` deals
     * everyone's alone. Defaulted so a setup remembered before it existed
     * still parses.
     */
    /**
     * The stretches of time a round is dealt from. Defaulted to every one so
     * a setup remembered before they existed still parses.
     */
    eras: timelineEraSetSchema.default([...timelineEras]),
    homeContent: homeContentSchema,
    homeCountry: homeCountrySchema,
    kind: z.literal('timeline'),
    /** How long the events stay up to be ordered before the round times out. */
    roundDurationMs: z.number().int().min(15_000).max(120_000),
    /** What a round's events are about, defaulted to every theme as the eras are. */
    themes: timelineThemeSetSchema.default([...timelineThemes])
  }),
  z.object({
    /** Defaulted so a setup remembered before the level existed still parses. */
    difficulty: difficultySchema.default('mixed'),
    /** Defaulted so a setup remembered before the map asked both ways still parses. */
    direction: atlasDirectionSchema.default('place'),
    kind: z.literal('atlas'),
    /**
     * Defaulted so a host's setup remembered before French cities existed
     * still parses, rather than forgetting the whole game.
     */
    places: atlasPlaceSetSchema.default(['countries']),
    /** How long the map stays open before the round times out. */
    roundDurationMs: z.number().int().min(5_000).max(120_000)
  }),
  z.object({
    kind: z.literal('swatch'),
    /** How long the colour is rebuilt for once it has hidden, the showing not counted. */
    roundDurationMs: z.number().int().min(10_000).max(60_000),
    /** How long the colour stays up before every screen hides it. */
    showMs: swatchShowMsSchema
  }),
  z.object({
    kind: z.literal('mostlikely'),
    /** How long the ballot box stays open before the votes are counted. */
    roundDurationMs: z.number().int().min(10_000).max(90_000)
  }),
  z.object({
    /** Defaulted so a setup remembered before the level existed still parses. */
    difficulty: difficultySchema.default('mixed'),
    /** What the table does with its own country's content (`isDealtHome`). */
    homeContent: homeContentSchema,
    /**
     * The country whose table this is, seeded from the host's language as the
     * room opens: its own content is dealt beside everyone's, and `null` deals
     * everyone's alone. Defaulted so a setup remembered before it existed
     * still parses.
     */
    homeCountry: homeCountrySchema,
    kind: z.literal('estimate'),
    /** How long the field stays open; it closes early once every seat has sent. */
    roundDurationMs: z.number().int().min(15_000).max(60_000),
    /** Defaulted to every topic, so a setup remembered before the choice existed still parses. */
    topics: quantityTopicSetSchema.default([...QUANTITY_TOPICS])
  }),
  z.object({
    /** Defaulted so a setup remembered before the level existed still parses. */
    difficulty: difficultySchema.default('mixed'),
    /** What the table does with its own country's content (`isDealtHome`). */
    homeContent: homeContentSchema,
    /**
     * The country whose table this is, seeded from the host's language as the
     * room opens: its own content is dealt beside everyone's, and `null` deals
     * everyone's alone. Defaulted so a setup remembered before it existed
     * still parses.
     */
    homeCountry: homeCountrySchema,
    kind: z.literal('higherlower'),
    /** How long the pair stays open; the round closes early once every seat has picked. */
    roundDurationMs: z.number().int().min(5_000).max(30_000)
  }),
  z
    .object({
      difficulty: difficultySchema,
      kind: z.literal('mysteryword'),
      /** The dictionary the word is drawn from and every try is checked against — the room's, like the quiz's. */
      language: questionLanguageSchema,
      /** How long the grids stay open; the round closes early once every seat has found the word or spent its tries. */
      roundDurationMs: z.number().int().min(60_000).max(240_000),
      /** The one length a setup held before a table could tick several, read as a set of one. */
      wordLength: mysteryWordLengthSchema.optional(),
      wordLengths: mysteryWordLengthsSchema.optional()
    })
    .transform(({ wordLength, wordLengths, ...settings }) => ({
      ...settings,
      wordLengths:
        wordLengths ??
        (wordLength === undefined ? DEFAULT_MYSTERY_WORD_LENGTHS : [wordLength])
    })),
  z.object({
    kind: z.literal('longestword'),
    /** The dictionary the draw is solved against and every word is checked against — the game's own, like the mystery word's. */
    language: questionLanguageSchema,
    /** How long the draw stays open; the round closes early once every seat holds a word as long as the draw's longest. */
    roundDurationMs: z.number().int().min(30_000).max(90_000)
  }),
  z.object({
    kind: z.literal('makenumber'),
    /** How long the tiles stay open; the round closes early once every seat holds an exact hit. */
    roundDurationMs: z.number().int().min(30_000).max(120_000)
  }),
  z.object({
    /** How hard the banked prompts are: `easy` deals the ones a child of eight answers. */
    difficulty: difficultySchema.default('mixed'),
    kind: z.literal('thinkalike'),
    /** The wording every prompt is dealt in: a table matches words, so every seat writes in one language whatever its screen speaks. */
    language: questionLanguageSchema,
    /** How long the field stays open; the round closes early once every seat has sent. */
    roundDurationMs: z
      .number()
      .int()
      .min(MIN_THINK_ALIKE_ROUND_MS)
      .max(MAX_THINK_ALIKE_ROUND_MS)
  }),
  z.object({
    /** How long each clue stays open before the next goes up, unless every seat still racing has answered on it first. */
    clueDurationMs: z
      .number()
      .int()
      .min(MIN_CLUE_DURATION_MS)
      .max(MAX_CLUE_DURATION_MS),
    /** The tiers of countries dealt, as the flags rubric deals them. */
    difficulty: difficultySchema,
    /** What the table does with its own country's content (`isDealtHome`). */
    homeContent: homeContentSchema,
    /**
     * The country whose table this is, seeded from the host's language as the
     * room opens: its own people, films and places are dealt beside
     * everyone's, and `null` deals everyone's alone. Every screen reads the
     * clues in its own language whatever it holds. A setup remembered while
     * this game dealt one language for the table still parses, its
     * `language` dropped like any key the schema no longer names.
     */
    homeCountry: homeCountrySchema,
    kind: z.literal('fiveclues'),
    /** What a round may hide, each round drawing one of them: a room set before there was more than countries takes them all. */
    subjects: fiveCluesSubjectSetSchema.default([...fiveCluesSubjects])
  }),
  z.object({
    /** Whether about one light in four comes up beside a trap that darkens the board for a second. */
    hasTraps: z.boolean(),
    kind: z.literal('lights'),
    /** How long the board stays lit, every seat chasing the same run. */
    windowMs: lightsWindowMsSchema
  }),
  /**
   * Nothing of its own, like the reflex race: the burst is drawn per round,
   * and a climb a host could slow would be a pot a table learns to read.
   */
  z.object({ kind: z.literal('rush') }),
  z.object({
    kind: z.literal('puzzles'),
    /** The puzzles dealt, one a round, taken in turn when several are ticked. */
    puzzles: puzzleSetSchema,
    /** How long the three boards stay open; the round closes early once every seat has cleared them all. */
    roundDurationMs: puzzlesRoundMsSchema
  }),
  z.object({
    kind: z.literal('scale'),
    /** How long the figure stays to be resized; the round closes early once every seat has sent. */
    roundDurationMs: scaleRoundMsSchema
  }),
  z.object({ kind: z.literal('pairsbrawl') })
])

export type GameKind = z.infer<typeof gameKindSchema>
export type ShelvedGame = z.infer<typeof shelvedGameSchema>
export type TrialGame = (typeof trialGames)[number]
export type OpenableGame = z.infer<typeof openableGameSchema>
export type GameSettings = z.infer<typeof gameSettingsSchema>
export type BlindtestSettings = Extract<GameSettings, { kind: 'blindtest' }>
export type BuzzerSettings = Extract<GameSettings, { kind: 'buzzer' }>
export type ChallengeSettings = Extract<GameSettings, { kind: 'challenge' }>
export type BlackSquareSettings = Extract<GameSettings, { kind: 'blacksquare' }>
export type InnerclockSettings = Extract<GameSettings, { kind: 'innerclock' }>
export type MatchsticksSettings = Extract<GameSettings, { kind: 'matchsticks' }>
export type PetitBacSettings = Extract<GameSettings, { kind: 'petitbac' }>
export type QuizSettings = Extract<GameSettings, { kind: 'quiz' }>
export type ReflexSettings = Extract<GameSettings, { kind: 'reflex' }>
export type SlateSettings = Extract<GameSettings, { kind: 'slate' }>
export type TimelineSettings = Extract<GameSettings, { kind: 'timeline' }>
export type AtlasSettings = Extract<GameSettings, { kind: 'atlas' }>
export type SwatchSettings = Extract<GameSettings, { kind: 'swatch' }>
export type MostLikelySettings = Extract<GameSettings, { kind: 'mostlikely' }>
export type EstimateSettings = Extract<GameSettings, { kind: 'estimate' }>
export type HigherLowerSettings = Extract<GameSettings, { kind: 'higherlower' }>
export type MysteryWordSettings = Extract<GameSettings, { kind: 'mysteryword' }>
export type LongestWordSettings = Extract<GameSettings, { kind: 'longestword' }>
export type MakeNumberSettings = Extract<GameSettings, { kind: 'makenumber' }>
export type ThinkAlikeSettings = Extract<GameSettings, { kind: 'thinkalike' }>
export type FiveCluesSettings = Extract<GameSettings, { kind: 'fiveclues' }>
export type LightsSettings = Extract<GameSettings, { kind: 'lights' }>
export type RushSettings = Extract<GameSettings, { kind: 'rush' }>
export type PairsBrawlSettings = Extract<GameSettings, { kind: 'pairsbrawl' }>
export type PuzzlesSettings = Extract<GameSettings, { kind: 'puzzles' }>
export type ScaleSettings = Extract<GameSettings, { kind: 'scale' }>

/**
 * How long a round stays open unanswered, or `null` for a game whose *settings*
 * have no such clock. The bare buzzer is the first `null`: nothing is being
 * played or displayed, so there is nothing for the room to run out of — the
 * round ends when someone is right or when the host says so. A room with no
 * game yet is the same answer for a different reason: there is no round to run
 * out.
 *
 * The reflex race is the third, and the only one that answers `null` while
 * still having a clock: its wait is drawn per round, so the round knows how
 * long it runs and the settings never could. `openPhaseDurationMs` is where the
 * two are reconciled, and it is why this reads *the settings'* clock rather
 * than *the round's*. The inner clock is the fourth of that kind: its cap is
 * the round's target, and a bar draining towards it would be the answer. The
 * rush is the fifth, for the same reason: its round ends at the burst.
 */
export const roundDurationMsOf = (game: GameSettings | null): number | null =>
  game === null ||
  game.kind === 'buzzer' ||
  game.kind === 'challenge' ||
  game.kind === 'innerclock' ||
  game.kind === 'pairsbrawl' ||
  game.kind === 'reflex' ||
  game.kind === 'rush' ||
  game.kind === 'slate'
    ? null
    : game.kind === 'swatch'
      ? game.showMs + game.roundDurationMs
      : game.kind === 'fiveclues'
        ? FIVE_CLUES_CLUE_COUNT * game.clueDurationMs
        : game.kind === 'lights'
          ? game.windowMs
          : game.roundDurationMs

/**
 * Whether a wrong answer sits the player out for the rest of the round. Only the
 * bare buzzer gets a say: every other game's round is a clip or a question that
 * runs out on its own, so a table that could buzz forever would spend it in
 * seconds.
 */
export const locksOutOnMissIn = (game: GameSettings | null): boolean =>
  game?.kind === 'buzzer' ? game.locksOutOnMiss : true

/**
 * `easy` where every other game opens on `mixed`: a track level is a
 * popularity floor rather than a tier draw, and `easy`'s is the charts and
 * classics a fresh room has always been dealt.
 */
export const DEFAULT_BLINDTEST_SETTINGS: BlindtestSettings = {
  clipWindowMs: null,
  difficulty: 'easy',
  homeContent: 'beside',
  homeCountry: null,
  kind: 'blindtest',
  roundDurationMs: 20_000,
  source: EVERY_STRAND
}

export const DEFAULT_BUZZER_SETTINGS: BuzzerSettings = {
  kind: 'buzzer',
  locksOutOnMiss: true
}

export const DEFAULT_CHALLENGE_SETTINGS: ChallengeSettings = {
  kind: 'challenge'
}

export const DEFAULT_BLACK_SQUARE_SETTINGS: BlackSquareSettings = {
  answerCount: BLACK_SQUARE_DEFAULT_ANSWER_COUNT,
  difficulty: 'mixed',
  doublesLoneFinds: false,
  domains: [...blackSquareDomains],
  homeContent: 'beside',
  homeCountry: null,
  kind: 'blacksquare',
  roundDurationMs: 60_000
}

export const DEFAULT_INNERCLOCK_SETTINGS: InnerclockSettings = {
  kind: 'innerclock'
}

export const DEFAULT_MATCHSTICKS_SETTINGS: MatchsticksSettings = {
  goals: ['equation', 'biggest', 'smallest'],
  kind: 'matchsticks',
  roundDurationMs: 60_000
}

export const DEFAULT_PETIT_BAC_SETTINGS: PetitBacSettings = {
  categories: null,
  categoryCount: 6,
  difficulty: 'mixed',
  excludedLetters: [...RARE_PETIT_BAC_LETTERS],
  kind: 'petitbac',
  roundDurationMs: 120_000,
  stopsWhenFull: true
}

export const DEFAULT_QUIZ_SETTINGS: QuizSettings = {
  categories: [],
  difficulty: 'mixed',
  homeContent: 'beside',
  homeCountry: null,
  kind: 'quiz',
  language: 'fr',
  roundDurationMs: 30_000
}

export const DEFAULT_REFLEX_SETTINGS: ReflexSettings = { kind: 'reflex' }

export const DEFAULT_SLATE_SETTINGS: SlateSettings = {
  itemCount: 10,
  kind: 'slate',
  labels: []
}

/** Forty-five seconds, because five rows are dragged into place before anything is sent. */
export const DEFAULT_TIMELINE_SETTINGS: TimelineSettings = {
  difficulty: 'mixed',
  eras: [...timelineEras],
  homeContent: 'beside',
  homeCountry: null,
  kind: 'timeline',
  roundDurationMs: 45_000,
  themes: [...timelineThemes]
}

export const DEFAULT_ATLAS_SETTINGS: AtlasSettings = {
  difficulty: 'mixed',
  direction: 'place',
  kind: 'atlas',
  places: ['countries'],
  roundDurationMs: 30_000
}

/** Five seconds shown, a glance a table calls fair, and twenty to rebuild it. */
export const DEFAULT_SWATCH_SETTINGS: SwatchSettings = {
  kind: 'swatch',
  roundDurationMs: 20_000,
  showMs: 5_000
}

/** Thirty seconds: long enough to look round the table, short enough not to wait on it. */
export const DEFAULT_MOST_LIKELY_SETTINGS: MostLikelySettings = {
  kind: 'mostlikely',
  roundDurationMs: 30_000
}

/** Thirty seconds: long enough to weigh a number, short enough that nobody looks it up. */
export const DEFAULT_ESTIMATE_SETTINGS: EstimateSettings = {
  difficulty: 'mixed',
  homeContent: 'beside',
  homeCountry: null,
  kind: 'estimate',
  roundDurationMs: 30_000,
  topics: [...QUANTITY_TOPICS]
}

/** Ten seconds: enough to weigh two names, too short to look one up. */
export const DEFAULT_HIGHER_LOWER_SETTINGS: HigherLowerSettings = {
  difficulty: 'mixed',
  homeContent: 'beside',
  homeCountry: null,
  kind: 'higherlower',
  roundDurationMs: 10_000
}

/** Two minutes and five to seven letters: time for six tries, with a word a table finds by the fourth. */
export const DEFAULT_MYSTERY_WORD_SETTINGS: MysteryWordSettings = {
  difficulty: 'mixed',
  kind: 'mysteryword',
  language: 'fr',
  roundDurationMs: 120_000,
  wordLengths: DEFAULT_MYSTERY_WORD_LENGTHS
}

/** Forty-five seconds: long enough to find a seven and try for an eight, short enough that nine letters stay a race. */
export const DEFAULT_LONGEST_WORD_SETTINGS: LongestWordSettings = {
  kind: 'longestword',
  language: 'fr',
  roundDurationMs: 45_000
}

/** A minute: building on a phone, tile by tile, takes longer than typing a word. */
export const DEFAULT_MAKE_NUMBER_SETTINGS: MakeNumberSettings = {
  kind: 'makenumber',
  roundDurationMs: 60_000
}

/** Twenty seconds: the first word that comes to mind is the game, and a long clock lets a table out-think itself. */
export const DEFAULT_THINK_ALIKE_SETTINGS: ThinkAlikeSettings = {
  difficulty: 'mixed',
  kind: 'thinkalike',
  language: 'fr',
  roundDurationMs: 20_000
}

/** Ten seconds a clue: long enough to weigh a number, short enough that daring on it is a gamble. */
export const DEFAULT_FIVE_CLUES_SETTINGS: FiveCluesSettings = {
  clueDurationMs: DEFAULT_CLUE_DURATION_MS,
  difficulty: 'mixed',
  homeContent: 'beside',
  homeCountry: null,
  kind: 'fiveclues',
  subjects: [...fiveCluesSubjects]
}

export const DEFAULT_LIGHTS_SETTINGS: LightsSettings = {
  hasTraps: DEFAULT_LIGHTS_HAS_TRAPS,
  kind: 'lights',
  windowMs: DEFAULT_LIGHTS_WINDOW_MS
}

export const DEFAULT_RUSH_SETTINGS: RushSettings = { kind: 'rush' }

export const DEFAULT_PAIRS_BRAWL_SETTINGS: PairsBrawlSettings = {
  kind: 'pairsbrawl'
}

export const DEFAULT_PUZZLES_SETTINGS: PuzzlesSettings = {
  kind: 'puzzles',
  puzzles: [...puzzleKinds],
  roundDurationMs: DEFAULT_PUZZLES_ROUND_MS
}

export const DEFAULT_SCALE_SETTINGS: ScaleSettings = {
  kind: 'scale',
  roundDurationMs: DEFAULT_SCALE_ROUND_MS
}

/** A record rather than a switch, so a new kind without a default cannot compile. */
export const DEFAULT_GAME_SETTINGS: Record<GameKind, GameSettings> = {
  atlas: DEFAULT_ATLAS_SETTINGS,
  blacksquare: DEFAULT_BLACK_SQUARE_SETTINGS,
  blindtest: DEFAULT_BLINDTEST_SETTINGS,
  buzzer: DEFAULT_BUZZER_SETTINGS,
  challenge: DEFAULT_CHALLENGE_SETTINGS,
  estimate: DEFAULT_ESTIMATE_SETTINGS,
  fiveclues: DEFAULT_FIVE_CLUES_SETTINGS,
  higherlower: DEFAULT_HIGHER_LOWER_SETTINGS,
  innerclock: DEFAULT_INNERCLOCK_SETTINGS,
  lights: DEFAULT_LIGHTS_SETTINGS,
  longestword: DEFAULT_LONGEST_WORD_SETTINGS,
  makenumber: DEFAULT_MAKE_NUMBER_SETTINGS,
  matchsticks: DEFAULT_MATCHSTICKS_SETTINGS,
  mostlikely: DEFAULT_MOST_LIKELY_SETTINGS,
  mysteryword: DEFAULT_MYSTERY_WORD_SETTINGS,
  pairsbrawl: DEFAULT_PAIRS_BRAWL_SETTINGS,
  petitbac: DEFAULT_PETIT_BAC_SETTINGS,
  puzzles: DEFAULT_PUZZLES_SETTINGS,
  quiz: DEFAULT_QUIZ_SETTINGS,
  reflex: DEFAULT_REFLEX_SETTINGS,
  rush: DEFAULT_RUSH_SETTINGS,
  scale: DEFAULT_SCALE_SETTINGS,
  slate: DEFAULT_SLATE_SETTINGS,
  swatch: DEFAULT_SWATCH_SETTINGS,
  thinkalike: DEFAULT_THINK_ALIKE_SETTINGS,
  timeline: DEFAULT_TIMELINE_SETTINGS
}
