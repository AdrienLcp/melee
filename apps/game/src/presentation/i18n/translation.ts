import type { DotPath, PlainKey, Translator } from '@adrienlcp/i18n'

import type { AtlasDirection, AtlasPlaces } from '@melee/protocol/atlas'
import type { ProtocolErrorCode } from '@melee/protocol/error-code'
import type { GameKind, GameSettings, ShelvedGame } from '@melee/protocol/game'
import type { QuestionCategory } from '@melee/protocol/question'
import type { AnswerMode } from '@melee/protocol/room'
import type { PawnHead } from '@melee/protocol/team'

import type { ClipRefusal } from '@melee/core/blindtest/clip-audio'
import {
  type TrackAnswers,
  trackAnswersOf
} from '@melee/core/blindtest/track-answers'
import { guestNumberRead } from '@melee/core/room/guest-name'
import type { ShelfCard } from '@melee/core/room/shelf-cards'
import type { BuzzBlocker } from '@melee/core/round/buzz-eligibility'

import type { ApiError } from '@/infrastructure/api/melee-api'

import type { EN_DICTIONARY } from './dictionary-en'

export type TranslationKey = DotPath<typeof EN_DICTIONARY>

/**
 * A key whose message carries no placeholder, so it renders from nothing but
 * itself. It is what a lookup table or a piece of state may hold: a key needing
 * values cannot be translated by whoever ends up reading it back.
 */
export type PlainTranslationKey = PlainKey<typeof EN_DICTIONARY>

export type Translate = Translator<typeof EN_DICTIONARY>

/**
 * Narrows a builder to the handful of keys it can return while checking that
 * the dictionary has every one of them — widening the enum underneath fails to
 * compile here until both locales carry the new string.
 */
type BuiltKey<Key extends PlainTranslationKey> = Key

/**
 * The server writes `message` in English for a developer reading a log. What a
 * player sees comes from the code, which is a closed enum.
 */
export const protocolErrorKey = (
  code: ProtocolErrorCode
): BuiltKey<`error.${ProtocolErrorCode}`> => `error.${code}`

/**
 * What a refused name is told. A guest's wording is refused as taken whether
 * or not anybody sits under it, and *taken* would then be false.
 */
export const nicknameRefusalKey = ({
  code,
  nickname
}: {
  code: ProtocolErrorCode
  /** The name the refusal answers, or `null` where none was sent. */
  nickname: string | null
}): BuiltKey<`error.${ProtocolErrorCode}` | 'error.nickname_kept_for_guests'> =>
  code === 'nickname_taken' &&
  nickname !== null &&
  guestNumberRead(nickname) !== null
    ? 'error.nickname_kept_for_guests'
    : protocolErrorKey(code)

export const apiErrorKey = (
  error: ApiError
): BuiltKey<`error.api.${ApiError}`> => `error.api.${error}`

export const buzzBlockerKey = (
  blocker: BuzzBlocker
): BuiltKey<`buzz.blocked.${BuzzBlocker}`> => `buzz.blocked.${blocker}`

export const clipRefusalKey = (
  refusal: ClipRefusal
): BuiltKey<`blindtest.audio.refused.${ClipRefusal}`> =>
  `blindtest.audio.refused.${refusal}`

export const answerModeLabelKey = (
  mode: AnswerMode
): BuiltKey<`host.answerMode.${AnswerMode}`> => `host.answerMode.${mode}`

/** The modes a game answering against its own question offers. */
type ServedMode = Exclude<
  AnswerMode,
  | 'colour'
  | 'size'
  | 'move'
  | 'number'
  | 'order'
  | 'pairs'
  | 'point'
  | 'spoken'
  | 'vote'
  | 'word'
  | 'letters'
  | 'calculation'
  | 'match'
  | 'tap'
  | 'solve'
  | 'flip'
>

const ATLAS_SCORING_KEYS = {
  countries: 'atlas.scoring',
  frenchCities: 'atlas.scoringCities',
  portugueseCities: 'atlas.scoringPortugueseCities',
  worldCapitals: 'atlas.scoringCapitals'
} as const satisfies Record<AtlasPlaces, string>

type ScoringKey = BuiltKey<
  | 'buzzer.scoring'
  | 'challenge.scoring'
  | 'blacksquare.scoring'
  | 'blacksquare.scoringLoneFinds'
  | 'blacksquare.scoringSpoken'
  | 'estimate.scoring'
  | 'fiveclues.scoring'
  | 'higherlower.scoring'
  | 'innerclock.scoring'
  | 'lights.scoring'
  | 'matchsticks.scoring'
  | 'matchsticks.scoringMove'
  | 'longestword.scoring'
  | 'makenumber.scoring'
  | 'mostlikely.scoring'
  | 'mysteryword.scoring'
  | 'petitbac.scoring'
  | 'puzzles.scoring'
  | 'reflex.scoring'
  | 'rush.scoring'
  | 'scale.scoring'
  | 'slate.scoring'
  | 'swatch.scoring'
  | 'thinkalike.scoring'
  | 'timeline.scoring'
  | 'pairsbrawl.scoring'
  | 'atlas.scoring'
  | 'atlas.scoringCapitals'
  | 'atlas.scoringCities'
  | 'atlas.scoringPortugueseCities'
  | 'atlas.scoringMixed'
  | `atlas.scoringName.${Exclude<ServedMode, 'buzzer'>}`
  | `blindtest.scoring.${ServedMode}`
  | `blindtest.scoringFilm.${Exclude<ServedMode, 'choice' | 'staked'>}`
  | `blindtest.scoringMixed.${Exclude<ServedMode, 'choice' | 'staked'>}`
  | `quiz.scoring.${ServedMode}`
>

/**
 * The sentences of a round the server pays the clock on top of — the ones
 * `round.speedRule` follows in a room that pays for speed. Kept beside the
 * sentences rather than derived from the verdict, because the price a sentence
 * names is what a screen can see, and the server's `isPaidForSpeed` is what it
 * must agree with.
 */
const CLOCK_PAID_SCORING: ReadonlySet<ScoringKey> = new Set<ScoringKey>([
  'atlas.scoring',
  'atlas.scoringCapitals',
  'atlas.scoringCities',
  'atlas.scoringPortugueseCities',
  'atlas.scoringMixed',
  'atlas.scoringName.choice',
  'atlas.scoringName.staked',
  'atlas.scoringName.typed',
  'blindtest.scoring.choice',
  'blindtest.scoring.staked',
  'blindtest.scoring.typed',
  'blindtest.scoringFilm.typed',
  'blindtest.scoringMixed.typed',
  'higherlower.scoring',
  'longestword.scoring',
  'makenumber.scoring',
  'matchsticks.scoringMove',
  'mysteryword.scoring',
  'quiz.scoring.choice',
  'quiz.scoring.staked',
  'quiz.scoring.typed',
  'timeline.scoring'
])

export const isClockPaid = (key: ScoringKey): boolean =>
  CLOCK_PAID_SCORING.has(key)

/**
 * How a game pays, in one sentence — its own, because the amounts differ and so
 * does what is being paid for: the blind test's buzzer sentence is about a title
 * and an artist judged separately, and neither other game has a half.
 *
 * A switch rather than a ternary, so a game added to the protocol stops
 * compiling here instead of quietly borrowing the blind test's prices.
 */
export const scoringKey = ({
  answerMode,
  doublesLoneFinds,
  game,
  atlas,
  trackAnswers
}: {
  answerMode: AnswerMode
  /** What a blind test's two halves name: a song's, a score's, or either round by round. */
  trackAnswers: TrackAnswers
  /** Black square's *Nobody else had it*, which doubles a lone find. */
  doublesLoneFinds: boolean
  game: GameKind
  /** Which way a map room asks and what it draws from, each kind priced by its own tiers; `null` off the map. */
  atlas: {
    direction: AtlasDirection
    places: readonly AtlasPlaces[]
  } | null
}): ScoringKey => {
  // A marker is the map's alone, an order the timeline's, a move the
  // matchsticks', a colour the shades', a vote most likely's, a number the estimate's, a sheet of pairs higher or lower's, a word's tries the mystery word's, words from a draw the longest word's, calculations make the number's, a line matched against the room think alike's, taps on a board of lights lights' and a spoken round black square's, so the two games that serve
  // their own question are never in any of them; reading them as a pick keeps
  // the switch total.
  const served =
    answerMode === 'point' ||
    answerMode === 'order' ||
    answerMode === 'move' ||
    answerMode === 'spoken' ||
    answerMode === 'colour' ||
    answerMode === 'vote' ||
    answerMode === 'number' ||
    answerMode === 'pairs' ||
    answerMode === 'word' ||
    answerMode === 'letters' ||
    answerMode === 'calculation' ||
    answerMode === 'match' ||
    answerMode === 'tap' ||
    answerMode === 'solve' ||
    answerMode === 'size' ||
    answerMode === 'flip'
      ? 'choice'
      : answerMode

  switch (game) {
    case 'blindtest':
      // Choice mode names neither half — four candidates and one is right —
      // so it has one sentence whatever the round is asking for, and so do
      // the stakes, whose sentence is about the help taken.
      if (
        served === 'choice' ||
        served === 'staked' ||
        trackAnswers === 'songs'
      ) {
        return `blindtest.scoring.${served}`
      }

      return trackAnswers === 'films'
        ? `blindtest.scoringFilm.${served}`
        : `blindtest.scoringMixed.${served}`
    case 'buzzer':
      return 'buzzer.scoring'
    case 'challenge':
      return 'challenge.scoring'
    case 'blacksquare':
      if (answerMode === 'spoken') {
        return 'blacksquare.scoringSpoken'
      }

      return doublesLoneFinds
        ? 'blacksquare.scoringLoneFinds'
        : 'blacksquare.scoring'
    case 'innerclock':
      return 'innerclock.scoring'
    case 'lights':
      return 'lights.scoring'
    case 'matchsticks':
      return answerMode === 'move'
        ? 'matchsticks.scoringMove'
        : 'matchsticks.scoring'
    case 'mostlikely':
      return 'mostlikely.scoring'
    case 'estimate':
      return 'estimate.scoring'
    case 'fiveclues':
      return 'fiveclues.scoring'
    case 'higherlower':
      return 'higherlower.scoring'
    case 'mysteryword':
      return 'mysteryword.scoring'
    case 'longestword':
      return 'longestword.scoring'
    case 'makenumber':
      return 'makenumber.scoring'
    case 'thinkalike':
      return 'thinkalike.scoring'
    case 'petitbac':
      return 'petitbac.scoring'
    case 'quiz':
      return `quiz.scoring.${served}`
    case 'puzzles':
      return 'puzzles.scoring'
    case 'reflex':
      return 'reflex.scoring'
    case 'rush':
      return 'rush.scoring'
    case 'scale':
      return 'scale.scoring'
    case 'pairsbrawl':
      return 'pairsbrawl.scoring'
    case 'slate':
      return 'slate.scoring'
    case 'swatch':
      return 'swatch.scoring'
    case 'timeline':
      return 'timeline.scoring'
    case 'atlas':
      if (atlas?.direction === 'name') {
        return `atlas.scoringName.${served === 'buzzer' ? 'choice' : served}`
      }

      return atlas !== null && atlas.places.length > 1
        ? 'atlas.scoringMixed'
        : ATLAS_SCORING_KEYS[atlas?.places[0] ?? 'countries']
  }
}

type ToldByMode = 'atlas' | 'blindtest' | 'matchsticks' | 'quiz'

type HowToKey = BuiltKey<
  | `${Exclude<GameKind, ToldByMode>}.howTo`
  | 'atlas.howTo.name'
  | 'atlas.howTo.place'
  | 'blindtest.howTo.typedFilm'
  | 'blindtest.howTo.typedMixed'
  | 'matchsticks.howTo.buzzer'
  | 'matchsticks.howTo.move'
  | `blindtest.howTo.${'buzzer' | 'choice' | 'staked' | 'typed'}`
  | `quiz.howTo.${'buzzer' | 'choice' | 'staked' | 'typed'}`
>

const servedHowTo = (
  answerMode: AnswerMode
): 'buzzer' | 'choice' | 'staked' | 'typed' =>
  answerMode === 'buzzer' || answerMode === 'staked' || answerMode === 'typed'
    ? answerMode
    : 'choice'

/**
 * What a seat does in a round, in the one sentence its countdown leaves time
 * to read. It names the answer, never a finger: a seat may be on a laptop.
 */
export const howToKey = ({
  answerMode,
  game
}: {
  answerMode: AnswerMode
  game: GameSettings
}): HowToKey => {
  switch (game.kind) {
    case 'atlas':
      return `atlas.howTo.${game.direction}`
    case 'blindtest': {
      const served = servedHowTo(answerMode)
      const answers = trackAnswersOf(game.source)

      if (served !== 'typed' || answers === 'songs') {
        return `blindtest.howTo.${served}`
      }

      return answers === 'films'
        ? 'blindtest.howTo.typedFilm'
        : 'blindtest.howTo.typedMixed'
    }
    case 'matchsticks':
      return answerMode === 'buzzer'
        ? 'matchsticks.howTo.buzzer'
        : 'matchsticks.howTo.move'
    case 'quiz':
      return `quiz.howTo.${servedHowTo(answerMode)}`
    default:
      return `${game.kind}.howTo`
  }
}

export const questionCategoryKey = (
  category: QuestionCategory
): BuiltKey<`quiz.category.${QuestionCategory}`> => `quiz.category.${category}`

/**
 * What a game is called, owed by every game the *server* serves rather than
 * only the ones with a front door: a room's tab names the game it is playing,
 * and a game reachable by a settings frame alone is still a game a room can be
 * in. Adding one to `gameKinds` stops compiling until both locales name it.
 */
export const gameNameKey = (game: GameKind): BuiltKey<`${GameKind}.name`> =>
  `${game}.name`

/**
 * The two the shelf and a game's own front door read, and those only the
 * shelved games owe — nothing pitches a game a room cannot be opened for.
 */
export const gameTaglineKey = (
  game: ShelvedGame
): BuiltKey<`${ShelvedGame}.tagline`> => `${game}.tagline`

export const gameDescriptionKey = (
  game: ShelvedGame
): BuiltKey<`${ShelvedGame}.home.description`> => `${game}.home.description`

/** The steps of a round a game's own page lists, in their order. */
export const roundSteps = ['first', 'second', 'third'] as const

type RoundStep = (typeof roundSteps)[number]

/**
 * A game's rules, owed by every card and by no format: a format is played
 * from its card's page, whose rules name it.
 */
export const roundStepKey = ({
  game,
  step
}: {
  game: ShelfCard
  step: RoundStep
}): BuiltKey<`${ShelfCard}.home.rules.${RoundStep}`> =>
  `${game}.home.rules.${step}`

export const roundPointsKey = (
  game: ShelfCard
): BuiltKey<`${ShelfCard}.home.rules.points`> => `${game}.home.rules.points`

/**
 * The home press with one game ticked. A whole sentence per game rather than
 * *Play {name}*, because French elides and contracts the article into the verb
 * — *au*, *à l’*, *aux*, one per game.
 */
export const gamePlayKey = (
  game: ShelvedGame
): BuiltKey<`${ShelvedGame}.play`> => `${game}.play`

const TEAM_COLOUR_KEYS = [
  'team.colour.pawn1',
  'team.colour.pawn2',
  'team.colour.pawn3',
  'team.colour.pawn4',
  'team.colour.pawn5',
  'team.colour.pawn6',
  'team.colour.pawn7',
  'team.colour.pawn8',
  'team.colour.pawn9',
  'team.colour.pawn10',
  'team.colour.pawn11',
  'team.colour.pawn12'
] as const satisfies readonly PlainTranslationKey[]

const PAWN_COLOUR_KEYS = [
  'pawn.colour.pawn1',
  'pawn.colour.pawn2',
  'pawn.colour.pawn3',
  'pawn.colour.pawn4',
  'pawn.colour.pawn5',
  'pawn.colour.pawn6',
  'pawn.colour.pawn7',
  'pawn.colour.pawn8',
  'pawn.colour.pawn9',
  'pawn.colour.pawn10',
  'pawn.colour.pawn11',
  'pawn.colour.pawn12'
] as const satisfies readonly PlainTranslationKey[]

/** A pawn's colour named on its own, from its 1-based number — one pawn, never a team. */
export const pawnColourKey = (
  colour: number
): (typeof PAWN_COLOUR_KEYS)[number] =>
  PAWN_COLOUR_KEYS[(colour - 1) % PAWN_COLOUR_KEYS.length] ??
  'pawn.colour.pawn1'

/** The head a seat's piece wears, named as the second half of the piece's name. */
export const pawnHeadKey = (
  head: PawnHead
): BuiltKey<`pawn.head.${PawnHead}`> => `pawn.head.${head}`

/** What a team is called before the host names it, from its 1-based pawn number. */
export const teamColourKey = (
  colour: number
): (typeof TEAM_COLOUR_KEYS)[number] =>
  TEAM_COLOUR_KEYS[(colour - 1) % TEAM_COLOUR_KEYS.length] ??
  'team.colour.pawn1'
