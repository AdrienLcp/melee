import type { GameKind, GameSettings } from '@melee/protocol/game'
import {
  type AnswerMode,
  answerModes,
  type Soundtrack
} from '@melee/protocol/room'
import type { TeamsSettings } from '@melee/protocol/team'

/** What a game that serves its own question offers: a buzzer, four candidates or a typed field. */
const SERVED_MODES = [
  'buzzer',
  'choice',
  'typed'
] as const satisfies readonly AnswerMode[]

/**
 * The blind test, the quiz and the map's naming add a fourth: each seat takes two candidates,
 * four or none, and is paid less the more help it took. Five clues keeps the
 * three, because its ladder already pays the seat that dares early.
 */
const SERVED_OR_STAKED = [
  ...SERVED_MODES,
  'staked'
] as const satisfies readonly AnswerMode[]

const BUZZER_ONLY = ['buzzer'] as const satisfies readonly AnswerMode[]

/**
 * The slate is written, so it is `typed` — the mode says how a round is
 * answered, and a sheet is answered by typing. What the mode usually brings
 * with it, a server grade and a speed bonus, is the game's to refuse: the host
 * marks the sheets, which `isJudgedByHost` says rather than this.
 */
const TYPED_ONLY = ['typed'] as const satisfies readonly AnswerMode[]

/**
 * Black square is typed on every screen at once, or said aloud by one team while
 * a seat of another ticks what it hears — which needs teams with seats, and
 * `isPlayableWithTeams` says so.
 */
const TYPED_OR_SPOKEN = [
  'typed',
  'spoken'
] as const satisfies readonly AnswerMode[]

/**
 * The world map asks both ways. Placing what it names is answered by putting a
 * marker down, which is neither a pick among four nor a line typed: the answer
 * is a place, and the server measures it. Naming what it shows is a quiz
 * question, and opens on four candidates like one — or on the quiz's stakes.
 */
const POINT_ONLY = ['point'] as const satisfies readonly AnswerMode[]
const NAMED = [
  'choice',
  'typed',
  'staked'
] as const satisfies readonly AnswerMode[]
const POINT_OR_NAMED = [
  ...POINT_ONLY,
  ...NAMED
] as const satisfies readonly AnswerMode[]

/** The timeline is answered by sending the events in an order, which the server counts. */
const ORDER_ONLY = ['order'] as const satisfies readonly AnswerMode[]

/** A colour is answered by rebuilding it on a picker, which the server measures. */
const COLOUR_ONLY = ['colour'] as const satisfies readonly AnswerMode[]

/** Most likely is answered by voting for a seat, which the server counts. */
const VOTE_ONLY = ['vote'] as const satisfies readonly AnswerMode[]

/** An estimate is answered by typing a number, which the server measures against the truth. */
const NUMBER_ONLY = ['number'] as const satisfies readonly AnswerMode[]

/** Higher or lower is answered by one pick of the pair, which the server checks. */
const PAIRS_ONLY = ['pairs'] as const satisfies readonly AnswerMode[]

/** A mystery word is answered by typing tries, which the server colours letter by letter. */
const WORD_ONLY = ['word'] as const satisfies readonly AnswerMode[]

/** A longest word is answered by typing words from the draw, which the server checks and keeps the longest of. */
const LETTERS_ONLY = ['letters'] as const satisfies readonly AnswerMode[]

/** Lights is answered by tapping the lit cells, which the server counts. */
const TAP_ONLY = ['tap'] as const satisfies readonly AnswerMode[]

const SOLVE_ONLY = ['solve'] as const satisfies readonly AnswerMode[]

/** A figure is resized on a scale and sent once, measured against the truth by the server. */
const SIZE_ONLY = ['size'] as const satisfies readonly AnswerMode[]

/** A pairs board is played by pressing cards, the first press to arrive taking each. */
const FLIP_ONLY = ['flip'] as const satisfies readonly AnswerMode[]

/** Make the number is answered by calculations over the tiles, which the server checks and keeps the nearest of. */
const CALCULATION_ONLY = [
  'calculation'
] as const satisfies readonly AnswerMode[]

/** Think alike is answered by one line sent once, which the server groups with the room's at the close. */
const MATCH_ONLY = ['match'] as const satisfies readonly AnswerMode[]

/**
 * Matchsticks is answered by moving a stick on every screen at once, which the
 * server judges — first, so a room opens on it — or aloud on the buzzer, the
 * host judging the move whoever took the floor says.
 */
const MOVE_OR_BUZZER = [
  'move',
  'buzzer'
] as const satisfies readonly AnswerMode[]

/**
 * What the shell may ask of a game without knowing anything else about it —
 * the questions an evening of several games puts to each one it draws.
 */
export type GameCapabilities = {
  /**
   * Which answer modes it offers. The mode is the room's because the shell
   * reads it everywhere a round is answered and scored; what a game does is
   * narrow it, and two of them narrow it to one — four candidates and a typed
   * field both need something to answer *against*, and neither the bare buzzer
   * nor the reflex race serves anything to answer.
   *
   * A game with one mode is a game whose host is never asked: the panel hides
   * the control rather than offering an option that would break the round.
   *
   * Every mode the game may take under some setting of its own —
   * `answerModesFor` narrows it to what its settings offer now.
   */
  answerModes: readonly AnswerMode[]
  /**
   * Whether a round of it can make the room's speaker sound: a clip, or the
   * honk when a buzz takes the floor. A screen that plays none owes nobody
   * an offer to unmute it.
   */
  makesSound: boolean
  /**
   * Whether a right answer of it can earn the clock's bonus on top, in some
   * mode it offers — what decides whether the room's `paysForSpeed` is worth
   * offering. Not a sheet, a colour, an estimate or a vote, which the server's
   * `isPaidForSpeed` keeps off the clock, nor a race the floor decides.
   */
  paysTheClock: boolean
  /**
   * Whether a table with no phone can play it, the wall showing the round and
   * the host tapping who had it. Not a game whose answer *is* a screen: a pawn
   * put down on a map, a press racing a colour, a sheet written in private.
   */
  playsAloud: boolean
  /**
   * Whether two seats can play a round of it head to head while the room
   * watches. A race cannot — the bare buzzer and the reflex race are decided
   * *between* players — and neither can a sheet the host marks across the
   * whole room.
   */
  playsDuels: boolean
  /**
   * Whether a round of it brings its own question. The bare buzzer, the slate
   * and the challenge play what the host brings, so an entry of one plays once
   * an evening — a second round would replay the same sheet or the same line —
   * and only the others fill the rounds left over.
   */
  servesItsOwnContent: boolean
  /**
   * Whether a seat that arrives while a round of it plays may still answer it:
   * the question is whole on its screen, and whoever was there first has seen
   * nothing it has not. Not a race, a count or a board worked at from the
   * start, nor a colour or a ladder that has already been shown.
   */
  takesLateAnswers: boolean
}

/**
 * A switch rather than a default, so that adding a game kind stops compiling
 * here instead of silently being offered a typed field it cannot grade.
 */
export const capabilitiesOf = (game: GameKind): GameCapabilities => {
  switch (game) {
    case 'blindtest':
    case 'quiz':
      return {
        answerModes: SERVED_OR_STAKED,
        makesSound: true,
        paysTheClock: true,
        playsAloud: true,
        playsDuels: true,
        servesItsOwnContent: true,
        takesLateAnswers: true
      }
    case 'buzzer':
    case 'challenge':
      return {
        answerModes: BUZZER_ONLY,
        makesSound: true,
        paysTheClock: false,
        playsAloud: true,
        playsDuels: false,
        servesItsOwnContent: false,
        takesLateAnswers: false
      }
    case 'matchsticks':
      return {
        answerModes: MOVE_OR_BUZZER,
        makesSound: true,
        paysTheClock: true,
        playsAloud: true,
        playsDuels: false,
        servesItsOwnContent: true,
        takesLateAnswers: false
      }
    case 'blacksquare':
      return {
        answerModes: TYPED_OR_SPOKEN,
        makesSound: false,
        paysTheClock: false,
        playsAloud: false,
        playsDuels: true,
        servesItsOwnContent: true,
        takesLateAnswers: false
      }
    case 'innerclock':
    case 'reflex':
      return {
        answerModes: BUZZER_ONLY,
        makesSound: false,
        paysTheClock: false,
        playsAloud: false,
        playsDuels: false,
        servesItsOwnContent: true,
        takesLateAnswers: false
      }
    // A sheet paid by what nobody else wrote needs the whole room writing it,
    // so it never plays as a duel.
    case 'petitbac':
      return {
        answerModes: TYPED_ONLY,
        makesSound: false,
        paysTheClock: false,
        playsAloud: false,
        playsDuels: false,
        servesItsOwnContent: true,
        takesLateAnswers: false
      }
    case 'slate':
      return {
        answerModes: TYPED_ONLY,
        makesSound: false,
        paysTheClock: false,
        playsAloud: false,
        playsDuels: false,
        servesItsOwnContent: false,
        takesLateAnswers: false
      }
    case 'timeline':
      return {
        answerModes: ORDER_ONLY,
        makesSound: false,
        paysTheClock: true,
        playsAloud: false,
        playsDuels: true,
        servesItsOwnContent: true,
        takesLateAnswers: true
      }
    case 'atlas':
      return {
        answerModes: POINT_OR_NAMED,
        makesSound: false,
        paysTheClock: true,
        playsAloud: false,
        playsDuels: true,
        servesItsOwnContent: true,
        takesLateAnswers: true
      }
    case 'swatch':
      return {
        answerModes: COLOUR_ONLY,
        makesSound: false,
        paysTheClock: false,
        playsAloud: false,
        playsDuels: true,
        servesItsOwnContent: true,
        takesLateAnswers: false
      }
    // Two seats voting for one of themselves is not a round.
    case 'mostlikely':
      return {
        answerModes: VOTE_ONLY,
        makesSound: false,
        paysTheClock: false,
        playsAloud: false,
        playsDuels: false,
        servesItsOwnContent: true,
        takesLateAnswers: true
      }
    case 'estimate':
      return {
        answerModes: NUMBER_ONLY,
        makesSound: false,
        paysTheClock: false,
        playsAloud: false,
        playsDuels: true,
        servesItsOwnContent: true,
        takesLateAnswers: true
      }
    case 'higherlower':
      return {
        answerModes: PAIRS_ONLY,
        makesSound: false,
        paysTheClock: true,
        playsAloud: false,
        playsDuels: true,
        servesItsOwnContent: true,
        takesLateAnswers: true
      }
    // Two seats on one word is the cleanest race on the shelf.
    case 'mysteryword':
      return {
        answerModes: WORD_ONLY,
        makesSound: false,
        paysTheClock: true,
        playsAloud: false,
        playsDuels: true,
        servesItsOwnContent: true,
        takesLateAnswers: false
      }
    // Two seats on one draw is the race the game is on television.
    case 'longestword':
      return {
        answerModes: LETTERS_ONLY,
        makesSound: false,
        paysTheClock: true,
        playsAloud: false,
        playsDuels: true,
        servesItsOwnContent: true,
        takesLateAnswers: false
      }
    // The longest word's twin: two seats on one draw, as on television.
    case 'makenumber':
      return {
        answerModes: CALCULATION_ONLY,
        makesSound: false,
        paysTheClock: true,
        playsAloud: false,
        playsDuels: true,
        servesItsOwnContent: true,
        takesLateAnswers: false
      }
    // Two seats thinking alike is a coin with one side: both paid in full or
    // neither. The crowd's answer is no quicker than a lone one, so the clock
    // pays nothing.
    case 'thinkalike':
      return {
        answerModes: MATCH_ONLY,
        makesSound: false,
        paysTheClock: false,
        playsAloud: false,
        playsDuels: false,
        servesItsOwnContent: true,
        takesLateAnswers: true
      }
    // A country named on four candidates, typed or said aloud on the buzzer,
    // as the quiz asks one. The clock orders the seats who found on one clue,
    // so it pays; a duel is two seats climbing the same ladder, which the
    // shell plays as is.
    case 'fiveclues':
      return {
        answerModes: SERVED_MODES,
        makesSound: false,
        paysTheClock: true,
        playsAloud: false,
        playsDuels: true,
        servesItsOwnContent: true,
        takesLateAnswers: false
      }
    // A take is one press stamped on arrival and paid what the pot held, so
    // nobody judges it and the pot is the clock; two seats is the game at its
    // sharpest, the first to take leaving the other in.
    case 'rush':
      return {
        answerModes: BUZZER_ONLY,
        makesSound: false,
        paysTheClock: false,
        playsAloud: false,
        playsDuels: true,
        servesItsOwnContent: true,
        takesLateAnswers: false
      }
    // Hits are a count, not a race to one moment, so the clock settles no tie;
    // a duel is two bars climbing side by side, the game at its best.
    case 'lights':
      return {
        answerModes: TAP_ONLY,
        makesSound: false,
        paysTheClock: false,
        playsAloud: false,
        playsDuels: true,
        servesItsOwnContent: true,
        takesLateAnswers: false
      }
    // Every seat solves the same boards on its own screen, checked slide by
    // slide; the clock settles two seats clearing all three, and a duel puts
    // both boards in front of the room.
    case 'puzzles':
      return {
        answerModes: SOLVE_ONLY,
        makesSound: false,
        paysTheClock: true,
        playsAloud: false,
        playsDuels: true,
        servesItsOwnContent: true,
        takesLateAnswers: false
      }
    // Every seat resizes the same figure on its own screen; the clock settles
    // two seats within a few per cent of the truth, and a duel puts both
    // figures in front of the room.
    case 'scale':
      return {
        answerModes: SIZE_ONLY,
        makesSound: false,
        paysTheClock: true,
        playsAloud: false,
        playsDuels: true,
        servesItsOwnContent: true,
        takesLateAnswers: false
      }
    // Every seat turns cards on one board at once; a pair is the count, so the
    // clock pays nothing more, and a duel is two seats on the board.
    case 'pairsbrawl':
      return {
        answerModes: FLIP_ONLY,
        makesSound: false,
        paysTheClock: false,
        playsAloud: false,
        playsDuels: true,
        servesItsOwnContent: true,
        takesLateAnswers: false
      }
  }
}

/** Whether `game` may be ticked in a room whose teams answer aloud. */
export const isPlayableAloud = ({
  game,
  teams
}: {
  game: GameKind
  teams: TeamsSettings
}): boolean => teams.kind !== 'aloud' || capabilitiesOf(game).playsAloud

/**
 * A room with no game yet narrows nothing, which is what lets the settings
 * frame carrying a mode be accepted before the table has decided. The panel
 * still shows no strip — "how to answer" cannot be explained without a game —
 * and `movedToGame` narrows whatever was held the moment one is picked.
 */
export const answerModesFor = (
  game: GameSettings | null
): readonly AnswerMode[] => {
  if (game === null) {
    return answerModes
  }

  if (game.kind === 'atlas') {
    return game.direction === 'name' ? NAMED : POINT_ONLY
  }

  return capabilitiesOf(game.kind).answerModes
}

/**
 * Whether a room's teams can play `mode`: a spoken round needs a team to guess
 * and a seat of another to keep the list, so it asks for teams that hold seats
 * — never none, never a table answering aloud with no screen in hand.
 */
export const isPlayableWithTeams = ({
  mode,
  teams
}: {
  mode: AnswerMode
  teams: TeamsSettings
}): boolean =>
  mode !== 'spoken' || teams.kind === 'drawn' || teams.kind === 'chosen'

/**
 * Whether nothing the evening plays makes a sound — no soundtrack, and every
 * game ticked and the one on now silent. An evening whose game is not picked
 * yet is not silent: what the table settles on may be a blind test.
 */
export const isEveningSilent = ({
  game,
  lineUp,
  soundtrack
}: {
  game: GameSettings | null
  lineUp: readonly GameSettings[]
  soundtrack: Soundtrack
}): boolean => {
  const games = game === null ? lineUp : [...lineUp, game]

  return (
    soundtrack === 'off' &&
    games.length > 0 &&
    games.every(({ kind }) => !capabilitiesOf(kind).makesSound)
  )
}

/**
 * Whether anything the evening plays pays the clock — every game ticked and
 * the one on now. An evening whose game is not picked yet may: what the table
 * settles on may be a quiz.
 */
export const isEveningPaidForSpeed = ({
  game,
  lineUp
}: {
  game: GameSettings | null
  lineUp: readonly GameSettings[]
}): boolean => {
  const games = game === null ? lineUp : [...lineUp, game]

  return (
    games.length === 0 ||
    games.some(({ kind }) => capabilitiesOf(kind).paysTheClock)
  )
}

/**
 * The games whose round deals no bank row: a moment, a lit cell, a climbing
 * pot, or a board, letters and colours drawn on the spot. A flag there would
 * name nothing anybody could find again, or clear.
 */
const DEALS_NO_BANK_ROW: ReadonlySet<GameKind> = new Set<GameKind>([
  'innerclock',
  'lights',
  'longestword',
  'makenumber',
  'pairsbrawl',
  'petitbac',
  'puzzles',
  'reflex',
  'rush',
  'swatch'
])

/**
 * Whether a revealed round of it can be flagged as a question to look at
 * again: it serves its own content, from a bank that can hold it badly.
 */
export const hasAQuestionToReview = (game: GameKind): boolean =>
  capabilitiesOf(game).servesItsOwnContent && !DEALS_NO_BANK_ROW.has(game)
