import { z } from 'zod'

import {
  atlasDirectionSchema,
  atlasShownSchema,
  atlasTargetSchema,
  localizedNameSchema,
  placementSchema
} from './atlas'
import {
  BLACK_SQUARE_CELL_COUNT,
  BLACK_SQUARE_LINES_READ_BACK,
  blackSquareAnswerSchema,
  blackSquareBlackWordSchema,
  blackSquareCellSchema,
  blackSquareCellTiersSchema,
  blackSquareLabelsSchema,
  blackSquareSentLineSchema,
  dealtAnswersOf,
  revealedBlackSquareSchema
} from './black-square'
import {
  boardPositionSchema,
  boardSettingsSchema,
  DEFAULT_BOARD_SETTINGS
} from './board'
import { CHALLENGE_HAND_SIZE, challengeLabelsSchema } from './challenge'
import { chatSettingsSchema, DEFAULT_CHAT_SETTINGS } from './chat'
import {
  estimateGuessSchema,
  estimateQuestionSchema,
  sentEstimateSchema
} from './estimate'
import {
  clueIndexSchema,
  cluesStandingSchema,
  fiveCluesAnswerSchema,
  fiveCluesClueSchema,
  fiveCluesSubjectSchema,
  yourCluesStandingSchema
} from './five-clues'
import { gameSettingsSchema } from './game'
import {
  higherLowerPairSchema,
  higherLowerPicksSchema,
  sentHigherLowerSheetSchema,
  valuedHigherLowerPairSchema
} from './higher-lower'
import {
  nicknameSchema,
  playerIdSchema,
  roomCodeSchema,
  roundIdSchema,
  serverTimeSchema
} from './identifiers'
import { innerclockTargetSecondsSchema } from './innerclock'
import { lightsRoundContentSchema } from './lights'
import { localizedTextSchema } from './locale'
import {
  drawnLettersSchema,
  drawnWordSchema,
  longestWordLengthSchema,
  seatWordLengthSchema,
  seatWordSchema
} from './longest-word'
import {
  calculationSchema,
  makeNumberTargetSchema,
  numberTilesSchema,
  seatCalculationSchema,
  seatValueSchema
} from './make-number'
import {
  matchsticksPuzzleSchema,
  matchsticksSolutionSchema,
  sentMoveSchema,
  stickMoveSchema
} from './matchsticks'
import { mostLikelyCountSchema, mostLikelyLabelsSchema } from './most-likely'
import {
  colouredGridSchema,
  mysteryWordLengthSchema,
  spelledGridSchema,
  spelledTrySchema
} from './mystery-word'
import { pairsBrawlRoundContentSchema } from './pairs-brawl'
import {
  MAX_PETIT_BAC_CATEGORIES,
  MIN_PETIT_BAC_CATEGORIES,
  petitBacAnswerSchema,
  petitBacCategorySchema,
  petitBacCategoryStateSchema,
  petitBacLetterSchema,
  petitBacProgressSchema,
  petitBacRowSchema,
  petitBacSettledLineSchema
} from './petit-bac'
import { playedGameSchema } from './played-game'
import { puzzlesRoundContentSchema } from './puzzles'
import {
  hostQuestionSchema,
  questionLanguageSchema,
  answerPrecisionSchema,
  questionPromptSchema,
  revealedQuestionSchema
} from './question'
import { recentContentIdsSchema } from './recent-content'
import { rushRoundContentSchema } from './rush'
import { scaleRoundContentSchema } from './scale'
import { awardSchema, verdictSchema } from './scoring'
import {
  slateAnswerGroupSchema,
  slateItemCountSchema,
  slateItemIndexSchema,
  slateItemStateSchema,
  slateLineSchema,
  slateProgressSchema
} from './slate'
import {
  roomVolumeSchema,
  silentClipSchema,
  soundCheckReportSchema,
  wallScreenSchema
} from './sound'
import { colourHexSchema, sentColourSchema } from './swatch'
import {
  DEFAULT_TEAM_SCORING,
  DEFAULT_TEAMS_SETTINGS,
  pawnColourSchema,
  pawnHeadSchema,
  teamIdSchema,
  teamSchema,
  teamScoringSchema,
  teamsSettingsSchema
} from './team'
import {
  thinkAlikeAnswerSchema,
  thinkAlikeGroupSchema,
  thinkAlikePromptSchema
} from './think-alike'
import { datedTimelineEventSchema, timelineEventSchema } from './timeline'
import {
  clipSpanSchema,
  hostTrackSchema,
  previewUrlSchema,
  trackIdentitySchema
} from './track'

export const MAX_PLAYERS_PER_ROOM = 24

export const roomPhases = [
  'lobby',
  'countdown',
  'playing',
  'buzzed',
  'revealed',
  'finished'
] as const

export const roomPhaseSchema = z.enum(roomPhases)

export const answerModes = [
  'buzzer',
  'choice',
  'typed',
  'point',
  'order',
  'move',
  'spoken',
  'colour',
  'vote',
  'number',
  'pairs',
  'word',
  'letters',
  'calculation',
  'match',
  'tap',
  'solve',
  'size',
  'flip',
  'staked'
] as const

/**
 * How a round is answered. One game, not three: the pool, the audio, the
 * countdown, the reveal and the scoreboard are identical, and what differs is
 * who acts, who decides, and what scores.
 *
 * `buzzer` is one player, the first, judged by the host. `choice` and `typed`
 * are everyone at once, decided by the server — exactly, then fuzzily — and
 * scored by speed on top of being right.
 *
 * `staked` is everyone at once too, each seat choosing as the question is up
 * how much help it takes — two candidates, four or none — and paid less the
 * more it took (`STAKE_SHARES`).
 *
 * `spoken` is a black-square round played aloud: one team says its answers and a
 * seat of another team ticks what it hears, so nobody answers on a screen and
 * the clock pays nothing.
 *
 * It is the room's, not a game's: the shell reads it everywhere a round is
 * answered and scored, and what a game does is *narrow* it — see
 * `answerModesFor` in `@melee/core/room/game-capabilities`, and the server refuses a
 * frame that sets one the current game does not offer.
 */
export const answerModeSchema = z.enum(answerModes)

/**
 * How a round is answered, and the settings only that mode has — the room's
 * second axis, and the same shape as `gameSettingsSchema` for the same reason.
 * Which game is being played and how it is answered are independent choices,
 * and each owns settings the other cannot read.
 *
 * The buzzer arm is the only one with anything of its own so far, and that is
 * what the union buys before it has a second: `answerWindowMs` is unreachable
 * from a mode where nobody buzzes, so `registerBuzz`'s guard against a
 * hand-written buzz *is* the narrowing that produces the window.
 */
export const modeSettingsSchema = z.discriminatedUnion('kind', [
  z.object({
    /**
     * How long the floor is held after a buzz before the server takes it back,
     * or `null` when the host decides by hand and the screens count up instead.
     *
     * Buzzing costs nothing on its own, so without this a press that was fast
     * and a mouth that has nothing to say can hold a whole room. Running out is
     * the same outcome as answering wrong — no points, locked out, the round
     * resumes — because taking the floor and saying nothing is what it cost
     * everyone else, and because a pass with no lockout lets the same player
     * take it again immediately.
     */
    answerWindowMs: z.number().int().min(3_000).max(60_000).nullable(),
    kind: z.literal('buzzer')
  }),
  z.object({ kind: z.literal('choice') }),
  z.object({ kind: z.literal('typed') }),
  z.object({ kind: z.literal('point') }),
  z.object({ kind: z.literal('order') }),
  z.object({ kind: z.literal('move') }),
  z.object({ kind: z.literal('spoken') }),
  z.object({ kind: z.literal('colour') }),
  z.object({ kind: z.literal('vote') }),
  z.object({ kind: z.literal('number') }),
  z.object({ kind: z.literal('pairs') }),
  z.object({ kind: z.literal('word') }),
  z.object({ kind: z.literal('letters') }),
  z.object({ kind: z.literal('calculation') }),
  z.object({ kind: z.literal('match') }),
  z.object({ kind: z.literal('tap') }),
  z.object({ kind: z.literal('solve') }),
  z.object({ kind: z.literal('size') }),
  z.object({ kind: z.literal('flip') }),
  z.object({ kind: z.literal('staked') })
])

export const stakes = ['duo', 'square', 'cash'] as const

/**
 * How much help a seat takes in a `staked` round, once and for good: the two
 * candidates of the duo, the four of the square, or none — a line typed cash.
 */
export const stakeSchema = z.enum(stakes)

export type Stake = z.infer<typeof stakeSchema>

/** The longest evening a room may be set to, in rounds. */
export const ROUND_COUNT_MAX = 50

/**
 * How many entries an evening may tick. Its own number, not the longest round
 * count: an evening with no count plays every entry and draws past them, and
 * the ready-made *grand mix* ticks every setting of every game nobody judges.
 * Bounded because the line-up arrives in a client frame and travels in every
 * snapshot. The console lists them a row each, so the count is not a layout's.
 */
export const LINE_UP_MAX_ENTRIES = 100

/** The longest name a line-up is kept, shared or shown on the wall under. */
export const LINE_UP_NAME_MAX_LENGTH = 40

/**
 * How many rows a running order holds at most: every entry twice over, the
 * rows of an evening with no count being counted from its first round.
 */
export const RUNNING_ORDER_MAX_ROWS = 2 * LINE_UP_MAX_ENTRIES

/**
 * How many passes of the running order one entry plays at most: the composer's
 * counter tops out here, and a pass is one round of that entry.
 */
export const LINE_UP_TOURS_MAX = 9

const lineUpAtSchema = z
  .number()
  .int()
  .min(0)
  .max(LINE_UP_MAX_ENTRIES - 1)
  .nullable()

/**
 * What a line-up entry is dealt to: a planned row of the running order
 * (`row`), the draw among the rounds past the last row (`chance`), or both.
 */
export const lineUpDealSchema = z.enum(['row', 'chance', 'both'])

/** The bands the soundtrack is generated in, one style each. */
export const soundtrackStyles = [
  'lounge',
  'lofi',
  'drift',
  'marimba',
  'arcade'
] as const

export type SoundtrackStyle = (typeof soundtrackStyles)[number]

export const soundtrackSchema = z.enum(['off', 'mix', ...soundtrackStyles])

export type Soundtrack = z.infer<typeof soundtrackSchema>

export type LineUpDeal = z.infer<typeof lineUpDealSchema>

/**
 * How long the reveal stays once every seat has said it is ready: long enough
 * for one of them to take it back, short enough that nobody waits on a press.
 */
export const READY_HOLD_MS = 5_000

export const roomSettingsSchema = z.object({
  /**
   * How long a reveal stays on screen before the next round starts itself, or
   * `null` when the host advances by hand. The wait is served by the server for
   * the same reason the countdown is: a background tab throttles its timers,
   * and the host's screen is exactly the tab most likely to lose focus.
   */
  autoAdvanceMs: z.number().int().min(2_000).max(30_000).nullable(),
  /**
   * Whether the table plays for points or races pawns on a track — one a
   * team, or one a seat in a room without teams — and never both. See
   * `board.ts`.
   */
  board: boardSettingsSchema,
  /**
   * What the seats may say to the table in bubbles over their pawns, and
   * when. Defaulted, so a stored setup from before it opens on the chat every
   * room opens on.
   */
  chat: chatSettingsSchema.default(DEFAULT_CHAT_SETTINGS),
  /** Milliseconds between "start" and the first note, so every device lands together. */
  countdownMs: z.number().int().min(0).max(10_000),
  /**
   * Whether every round is drawn as it comes rather than read off a planned
   * order: the table's random order. Each round is drawn among the
   * entries as the rounds past the rows are (`lineUpDeals` set aside), every
   * game played before any comes back and never the same one twice in a row;
   * an entry whose content the host brings keeps its planned row, being drawn
   * never.
   *
   * Off by default, and defaulted, so a stored setup from before it plays the
   * planned order, as every evening did.
   */
  drawsEveryRound: z.boolean().default(false),
  /**
   * Whether an evening on a track with no round count ends on the reveal a
   * pawn reaches the last case — *first home wins* — rather than when the
   * host says. A count, when there is one, is the only end: a pawn home before
   * it waits on the last case, ranked first. So the three ways an evening ends
   * are exclusive by construction, and a round count on screen never lies.
   *
   * Ignored on points. Defaulted, so a stored table or a snapshot
   * from before it plays a track to the finish, as it always did.
   */
  endsAtFinish: z.boolean().default(true),
  /**
   * Which game the room is playing, and the settings only that game has. The
   * room keeps what every game needs and hands the rest here — see `game.ts`.
   *
   * `null` until somebody chooses, because a room is opened before a game is
   * picked: the code goes up, the players arrive, and the table decides while
   * they do. That is the whole reason this is nullable rather than opening on a
   * default — a default would have the lobby and every player name a game
   * nobody chose, and there would be no way to say "still deciding" at all.
   *
   * It is also what makes the rest type-check: the guard on `host.startRound`
   * *is* the narrowing every downstream call needs, the same way
   * `registerBuzz`'s guard is what produces the answer window.
   */
  game: gameSettingsSchema.nullable(),
  /**
   * Whether the host's press alone opens the next round. On, a reveal asks no
   * seat whether it is back and every seat ready arms nothing: a table that
   * talks over each reveal goes on when its host says so. The setting's own
   * hold still runs, since the host chose it too.
   *
   * Off by default, and defaulted, so a stored setup from before it lets a
   * whole table ready arm the next round, as every room did.
   */
  hostOpensNextRound: z.boolean().default(false),
  /**
   * Whether every game keeps to content a child may be dealt — today the
   * quiz's adult-rated questions, the only rows any bank rates. A room setting
   * rather than the quiz's, because it describes who sits at the table, and two
   * quizzes in one line-up would otherwise each have to be told.
   *
   * On by default, and the host's alone to turn off: the room code is read aloud
   * and anyone present can scan the QR, so they are the only one who knows who
   * is in the room. Defaulted, so a stored setup from before it stays clean.
   */
  isFamilyFriendly: z.boolean().default(true),
  /**
   * The games ticked for the evening, each with its own settings: what the next
   * round may be drawn from. Two entries may share a game — a blind test on the
   * charts and one on film scores are two ticks — which is why an entry is the
   * game's whole arm rather than its kind. A room with no game yet has ticked
   * none; one entry is a room playing one game, which is every room opened from
   * a game's own front door.
   *
   * Kinds rather than shelved games, so a settings frame may still put a room
   * on a game that is served before it has a front door — the line-up only
   * ever has to hold what `game` may.
   */
  lineUp: z.array(gameSettingsSchema).max(LINE_UP_MAX_ENTRIES),
  /**
   * Which entry `game` was opened from, and `null` exactly when there is no
   * game. `game` is the copy the round is played on and the entry follows it:
   * the server writes every accepted frame's `game` back into this entry, so a
   * setting changed in the fold is the variant's from then on, and an entry
   * drawn again later opens on what it was last left at.
   */
  lineUpAt: lineUpAtSchema,
  /**
   * What each entry of `lineUp` is dealt to, by index and remapped with it on
   * every edit, as `runningOrder` is. An index past its end reads as its
   * entry's default (`dealOf`), so an old snapshot or a saved evening without
   * it plays as it always did.
   *
   * Not a field of the game's settings: the same settings may sit in the draw
   * and in a planned row, and the draw is the evening's, not the game's.
   */
  lineUpDeals: z.array(lineUpDealSchema).max(LINE_UP_MAX_ENTRIES).default([]),
  /**
   * How each entry of `lineUp` is answered, by index and remapped with it as
   * `lineUpDeals` is, so a round set far ahead keeps its mode until it is
   * played. `null`, or an index past its end, is an entry nobody set: it opens
   * on what the host last left its game on. The entry `lineUpAt` points at
   * follows `mode`, as it follows `game`.
   */
  lineUpModes: z
    .array(modeSettingsSchema.nullable())
    .max(LINE_UP_MAX_ENTRIES)
    .default([]),
  /**
   * The name its host kept this line-up under, for the wall's lobby to title
   * the partie with. `null` for one nobody named: a ready-made one is named
   * from its games on every screen (`readyMadeOfSettings`) and never by this.
   * The server drops it the moment the games of the line-up change, unless the
   * same frame names it again, so a name never outlives what it was given to.
   */
  lineUpName: z
    .string()
    .trim()
    .min(1)
    .max(LINE_UP_NAME_MAX_LENGTH)
    .nullable()
    .default(null),
  /**
   * How many rows of the running order each entry of `lineUp` is owed, by
   * index and remapped with it as `lineUpDeals` is: the composer's passes, so
   * a quiz on three spaces its rounds through the evening with no draw. An
   * index past its end reads as 1, which is every evening made in the lobby.
   * It is what tells the host's repeated rows from rounds drawn past the
   * order, which a replay and a loop must not play again.
   */
  lineUpTours: z
    .array(z.number().int().min(1).max(LINE_UP_TOURS_MAX))
    .max(LINE_UP_MAX_ENTRIES)
    .default([]),
  /** How a round is answered, and the settings only that mode has. */
  mode: modeSettingsSchema,
  /**
   * Whether the clock adds to a right answer in a round everyone answers at
   * once. Off for a table where the quickest hands are not the point — children
   * beside grandparents — and the round then pays being right alone.
   *
   * Stamped on the round as it opens, like the mode, so turning it mid-round
   * decides the next one. Defaulted, so a stored setup from before it pays the
   * clock, as every room did.
   */
  paysForSpeed: z.boolean().default(true),
  /**
   * Whether the rounds past the running order's last row play it again from
   * its top rather than being drawn: a table that liked the order it played
   * goes round it once more. Read only while every entry holds a row
   * (`repeatsTheOrder`), since an entry kept to the draw would otherwise never
   * come up again.
   *
   * Off by default, and defaulted, so a stored setup from before it draws past
   * the rows, as every evening did.
   */
  repeatsRunningOrder: z.boolean().default(false),
  /**
   * How many rounds the game runs for, or `null` for "until the host ends it".
   *
   * A fixed count is the blind test's shape — a playlist runs out — and it is
   * the wrong one for a host running a charade evening, who stops when they
   * stop. The final board already knows how to arrive on a press.
   */
  roundCount: z.number().int().min(1).max(ROUND_COUNT_MAX).nullable(),
  /**
   * The evening's rounds in the order they play, empty for a room of one game.
   * A row per round, from the first: the line-up entry it plays. The server
   * deals it as the evening is made and deals again every frame, so `null` is
   * a hole a frame leaves for it — an entry taken out, a round skipped —
   * never a row it sends. Rounds past its end are drawn as they come.
   *
   * Indices rather than entries, so an entry changed in the fold keeps its
   * place; an edit that takes an entry out rewrites the rows with it.
   */
  runningOrder: z.array(lineUpAtSchema).max(RUNNING_ORDER_MAX_ROWS),
  /**
   * What the room's speaker plays from the lobby to the final board, under
   * everything but a clip and Inner clock's count (`ambientMoodOf`): one of
   * the generated styles, `mix` for a style drawn at random with each piece —
   * never the one just played — or `off`. A room setting so a wall hears it
   * with the rest, and remembered with the host's setup.
   *
   * `mix` by default, and defaulted, so a stored setup from before it plays.
   */
  soundtrack: soundtrackSchema.default('mix'),
  /** Whether the room plays in teams, and how its seats get into them — see `team.ts`. */
  teams: teamsSettingsSchema,
  /**
   * Whether a team is paid the sum or the mean of its seats — see `team.ts`.
   * Ignored by a room without seated teams.
   */
  teamScoring: teamScoringSchema
})

export type AnswerMode = z.infer<typeof answerModeSchema>
export type ModeSettings = z.infer<typeof modeSettingsSchema>
export type BuzzerModeSettings = Extract<ModeSettings, { kind: 'buzzer' }>
export type RoomSettings = z.infer<typeof roomSettingsSchema>

export const DEFAULT_BUZZER_MODE_SETTINGS: BuzzerModeSettings = {
  answerWindowMs: 10_000,
  kind: 'buzzer'
}

/** A record rather than a switch, so a new mode without a default cannot compile. */
export const DEFAULT_MODE_SETTINGS: Record<AnswerMode, ModeSettings> = {
  buzzer: DEFAULT_BUZZER_MODE_SETTINGS,
  calculation: { kind: 'calculation' },
  choice: { kind: 'choice' },
  colour: { kind: 'colour' },
  flip: { kind: 'flip' },
  letters: { kind: 'letters' },
  match: { kind: 'match' },
  move: { kind: 'move' },
  number: { kind: 'number' },
  order: { kind: 'order' },
  pairs: { kind: 'pairs' },
  point: { kind: 'point' },
  size: { kind: 'size' },
  solve: { kind: 'solve' },
  spoken: { kind: 'spoken' },
  staked: { kind: 'staked' },
  tap: { kind: 'tap' },
  typed: { kind: 'typed' },
  vote: { kind: 'vote' },
  word: { kind: 'word' }
}

export const DEFAULT_ROOM_SETTINGS: RoomSettings = {
  autoAdvanceMs: null,
  board: DEFAULT_BOARD_SETTINGS,
  chat: DEFAULT_CHAT_SETTINGS,
  countdownMs: 5_000,
  drawsEveryRound: false,
  endsAtFinish: true,
  /** A freshly opened room is a code on a screen; the game is the table's first decision. */
  game: null,
  hostOpensNextRound: false,
  isFamilyFriendly: true,
  lineUp: [],
  lineUpAt: null,
  lineUpDeals: [],
  lineUpModes: [],
  lineUpName: null,
  lineUpTours: [],
  /**
   * Everyone plays every round, which is what a party wants: the buzzer gives
   * the floor to whoever is quickest and leaves the rest of the room watching.
   */
  mode: DEFAULT_MODE_SETTINGS.typed,
  paysForSpeed: true,
  repeatsRunningOrder: false,
  roundCount: 10,
  runningOrder: [],
  soundtrack: 'mix',
  teams: DEFAULT_TEAMS_SETTINGS,
  teamScoring: DEFAULT_TEAM_SCORING
}

export const publicPlayerSchema = z.object({
  /**
   * The seat's own pawn on the track, and `null` on points or when the
   * room plays in teams — the team's pawn is the one that walks then.
   */
  board: boardPositionSchema.nullable(),
  /**
   * The seat's own pawn colour, picked by the seat and kept by the device.
   * A seat in a team stands in the team's colour instead — `pawnPieceOf`.
   */
  colour: pawnColourSchema,
  /**
   * The number the table dealt a seat that was asked no name, never dealt
   * twice at one table, and absent once the seat is named. Each screen writes
   * the guest's name from it in its own language (`useGuestsNamed`); `nickname`
   * then holds the server's own wording, which no screen prints.
   */
  guestNumber: z.number().int().positive().optional(),
  /**
   * The head worn with `colour`: the pair is the seat's piece, held by no other
   * seat. A seat in a team wears the round head of the team's pawn instead.
   */
  head: pawnHeadSchema,
  id: playerIdSchema,
  /**
   * `false` once the seat's screen has been gone `RECONNECT_GRACE_MS`, never
   * sooner: a phone switched to another app closes its socket at once, and a
   * seat greyed for a glance at a message is a false alarm at the table.
   */
  isConnected: z.boolean(),
  /**
   * Back at the table between two rounds — said by the seat itself, shown on
   * the wall, and cleared when the next round opens. Never a gate: the host
   * starts whenever they like, ready or not.
   */
  isReady: z.boolean(),
  nickname: nicknameSchema,
  score: z.number().int().nonnegative()
})

export const activeBuzzSchema = z.object({
  /** Stamped by the server on frame arrival — the only ordering anyone can trust. */
  atServerTime: serverTimeSchema,
  /**
   * When the server takes the floor back, or `null` when the host decides by
   * hand — and the screens then count up from `atServerTime` instead of down.
   *
   * A server time rather than a duration, because the window is paused and
   * restarted along with the round: a host who drops off Wi-Fi must not spend
   * somebody's five seconds while nobody can hear them answer.
   */
  expiresAt: serverTimeSchema.nullable(),
  playerId: playerIdSchema
})

/**
 * Who is in, and when they got there — never what they said. The room watching
 * a screen fill up with names is the tension of a simultaneous round, and it
 * costs nothing that could be worked backwards into the answer.
 */
export const roundAnswerSchema = z.object({
  atServerTime: serverTimeSchema,
  playerId: playerIdSchema
})

/**
 * What each player actually answered, published at the reveal and not a moment
 * before. `isCorrect` is the server's grade, which is only a leak once the
 * answer is already public.
 */
export const revealedAnswerSchema = roundAnswerSchema.extend({
  isCorrect: z.boolean(),
  /** The choice they picked, or the two fields they typed. */
  said: z.string()
})

/**
 * The clip under a blind test's reveal, as the host last left it. A pause or a
 * replay has to reach whichever screen is the speaker — the wall when there is
 * one — so it travels as state: `restarts` counts the replays, and a speaker
 * seeing it move plays the clip again from the top.
 */
export const clipPlaybackSchema = z.object({
  /**
   * The speaker played the clip to its end under the reveal: there is nothing
   * left to pause or resume, only to replay. Cleared by a replay.
   */
  hasEnded: z.boolean(),
  isPaused: z.boolean(),
  restarts: z.number().int().nonnegative()
})

/**
 * What the round is asking, in the vocabulary of the game asking it. Everything
 * around it — who buzzed, who is locked out, what was awarded — is the shell's
 * and is the same in every game.
 *
 * Every arm is safe for a player to hold: one of the choices is the answer,
 * which is the game rather than a leak. **Which** one lives only in the
 * server's `Round` and reaches no frame — see `codec.test.ts`.
 */
export const roundContentSchema = z.discriminatedUnion('kind', [
  z.object({
    /**
     * Whether the round asks for the film in the title's place. A question
     * rather than an answer — every screen has to know which half it is
     * typing — and a fact about the track, not the source, because a room
     * playing every catalogue deals a score cue beside a chart single.
     */
    asksForAFilm: z.boolean(),
    /**
     * Choice mode, and shuffled per round. In a `staked` round, only what the
     * reader's stake took — the duo's two, the square's four, none for cash or
     * no stake — until the reveal hands every screen the four.
     */
    choices: z.array(trackIdentitySchema),
    /**
     * What of the clip sounds, public because it is the rule of the round
     * rather than its answer: a player's screen says a flash is one hearing.
     */
    clip: clipSpanSchema,
    /**
     * Names the clip to the room's own clip route, for a screen its player
     * switched the sound on for. Drawn at random and never the catalogue's
     * address, which carries the track's id. A clip replaced before its round
     * starts takes a new one, so no screen keeps the file it replaced.
     */
    clipId: z.string(),
    kind: z.literal('blindtest'),
    playback: clipPlaybackSchema,
    revealedTrack: trackIdentitySchema.nullable()
  }),
  /**
   * Nothing but its kind, because the room owns the question and the server
   * never learns it. The arm still exists rather than the field going `null`:
   * absent content and a round that has none are different facts, and only one
   * of them means there is no round.
   */
  z.object({ kind: z.literal('buzzer') }),
  z.object({
    kind: z.literal('challenge'),
    /**
     * What the table is asked to do, in every locale so each screen reads its
     * own; public from the first frame, because it is the question and the
     * answer happens at the table where no screen sees it. A line the host
     * typed is the same text under every locale. `null` when the host chose to
     * say it aloud, or once the bank is spent and nothing was typed.
     */
    labels: challengeLabelsSchema.nullable()
  }),
  z.object({
    /** The tier of every answer the round dealt, so a sheet draws and prices its cells before anything is revealed. */
    cellTiers: blackSquareCellTiersSchema,
    /**
     * How many of the cells at least one seat has found — a count, so the
     * room feels the grid filling without a seat learning which cell to stop
     * looking for. The reader's own cells are `yourVerdict`.
     */
    foundCellCount: z.number().int().min(0).max(BLACK_SQUARE_CELL_COUNT),
    kind: z.literal('blacksquare'),
    /** The whole grid and the black word, and `null` until the reveal. */
    revealed: revealedBlackSquareSchema.nullable(),
    /**
     * Who guesses aloud this round and who keeps the list, in a `spoken`
     * round, and `null` in a typed one.
     */
    spoken: z
      .object({
        guessingTeamId: teamIdSchema,
        keeperId: playerIdSchema,
        /**
         * The list, to the keeper alone — the one place a seat is sent an
         * answer, and safe only because the keeper's team is not playing the
         * round. `null` on every other screen, and on the keeper's too the
         * moment it sits in the guessing team.
         */
        list: z
          .object({
            answers: dealtAnswersOf(blackSquareAnswerSchema),
            blackWord: blackSquareBlackWordSchema
          })
          .nullable(),
        /**
         * The cells the keeper has ticked, to everyone: the guessing team said
         * them aloud, and the room heard. Indices, never text, because a
         * mistaken tick is undone before anyone reads it.
         */
        tickedCells: z.array(blackSquareCellSchema).max(BLACK_SQUARE_CELL_COUNT)
      })
      .nullable(),
    theme: blackSquareLabelsSchema,
    /**
     * The reader's own lines, in the order sent — every one that found
     * something, then the latest if it found nothing — and `null` for a reader
     * holding no seat. Never another seat's: a line is the text of a cell.
     */
    yourLines: z
      .array(blackSquareSentLineSchema)
      .max(BLACK_SQUARE_LINES_READ_BACK)
      .nullable()
  }),
  z.object({
    /**
     * Whether the reader's own press has landed, and `false` for a reader
     * with no seat. Not when: a player who knew they stopped at 74 s could say
     * so aloud to the ones still counting.
     */
    hasPressed: z.boolean(),
    kind: z.literal('innerclock'),
    /**
     * Every press, and `null` until the reveal — another seat's press seen
     * mid-count is a cue. A count is `atServerTime` minus `round.startsAt`,
     * worked out where it is shown, as a reflex reaction is.
     */
    revealedPresses: z.array(roundAnswerSchema).nullable(),
    targetSeconds: innerclockTargetSecondsSchema
  }),
  z.object({
    kind: z.literal('matchsticks'),
    puzzle: matchsticksPuzzleSchema,
    /**
     * Every move a seat sent in a `move` round, in the order they landed, and
     * `null` until the reveal: a move seen mid-round is the answer handed over.
     * Empty in a round played on the buzzer, where nobody sends one.
     */
    revealedMoves: z.array(sentMoveSchema).nullable(),
    /**
     * The move, shown on every screen once the round is revealed. One of
     * possibly several: the host judges against all of them, and the room is
     * shown the first.
     */
    revealedSolution: matchsticksSolutionSchema.nullable(),
    /**
     * The move the reader sent this round, and `null` before they have, for a
     * reader holding no seat, or in a round answered aloud. Their own and no
     * one else's, so a screen that reloaded mid-round still shows it — and
     * never whether it was right, which waits for the reveal.
     */
    yourMove: stickMoveSchema.nullable()
  }),
  z.object({
    /** The seats whose stop the console took back this round; none of them may call another. */
    barredStopperIds: z.array(playerIdSchema),
    categories: z
      .array(petitBacCategorySchema)
      .min(MIN_PETIT_BAC_CATEGORIES)
      .max(MAX_PETIT_BAC_CATEGORIES),
    /** One per category. Every one is `open` until the sheets close, then the room votes them in order. */
    categoryStates: z.array(petitBacCategoryStateSchema),
    kind: z.literal('petitbac'),
    letter: petitBacLetterSchema,
    /**
     * Per category, every seat's line and what it paid, and `null` until the
     * category settles — nobody reads another seat's word before the vote.
     */
    lines: z.array(z.array(petitBacSettledLineSchema).nullable()),
    /** The rows of the category being voted, and `null` while none is. Blank and off-the-letter lines are never a row. */
    rows: z.array(petitBacRowSchema).nullable(),
    /** Whether every sheet has closed: written by the clock, or by a stop and its grace. */
    sheetsClosed: z.boolean(),
    /**
     * When the sheets close after a stop, as round time — `round.durationMs`
     * measured the same way — and `null` until a seat calls one.
     */
    stopClosesAtElapsedMs: z.number().int().nonnegative().nullable(),
    stoppedBy: playerIdSchema.nullable(),
    /** Whether a full sheet may call stop this round, stamped as it opened. */
    stopsWhenFull: z.boolean(),
    /** Who has said they are done voting the category in play; the room moves on once every seat has. */
    votesDone: z.array(playerIdSchema),
    /** The rows of the category in play the reader refused, by key. */
    yourRefusals: z.array(z.string()),
    /**
     * The reader's own lines, one per category with `''` for a blank, and
     * `null` for a reader with no seat in the round. What a reload comes back to.
     */
    yourSheet: z.array(petitBacAnswerSchema).nullable()
  }),
  z.object({
    /** What a typed number has to come with, `null` on nearly every question. */
    answerPrecision: answerPrecisionSchema.nullable().default(null),
    /**
     * Choice mode, and shuffled per round; each candidate in every screen's
     * language. In a `staked` round, only what the reader's stake took, as the
     * blind test's.
     */
    choices: z.array(localizedTextSchema),
    kind: z.literal('quiz'),
    prompt: questionPromptSchema,
    revealedQuestion: revealedQuestionSchema.nullable()
  }),
  z.object({
    /**
     * When the screen flips, and `null` until the round's clock has a start.
     * Every device flips against its own estimated offset rather than on a
     * frame landing, so what the race measures is reaction and not the room's
     * Wi-Fi — which is the whole reason this is handed out in advance. What
     * makes that safe is `FALSE_START_FLOOR_MS`, not hiding the number.
     */
    flipsAt: serverTimeSchema.nullable(),
    kind: z.literal('reflex'),
    /**
     * Every press that landed, in arrival order — the first one takes the
     * round. A reaction is `atServerTime` minus `flipsAt`, worked out where it
     * is shown rather than carried: both halves of the subtraction are already
     * here, and a third field could disagree with them.
     *
     * A false start is not one of these. It is refused, and puts the player in
     * `lockedOutPlayerIds` — which in this game has no other cause.
     */
    presses: z.array(roundAnswerSchema)
  }),
  z.object({
    /**
     * The item on the wall — always a closed one — and `null` until the host
     * closes the first. 0-based, like every index this game sends; what a
     * screen draws for it is `settings.game.labels`, or its number.
     */
    currentItemIndex: slateItemIndexSchema.nullable(),
    /** The round's own count, which `host.addItem` grows until the reveal. */
    itemCount: slateItemCountSchema,
    /** One per item: whether it can still be written, and how far its marking has gone. */
    itemStates: z.array(slateItemStateSchema),
    kind: z.literal('slate'),
    /**
     * One per item: the host's key once they revealed it on a closed item, and
     * `null` everywhere else — an open item, or a key still held back. Every
     * other game hands its answer to the players at the reveal, and a closed
     * item is revealed for the same reason: nobody can still write to it.
     */
    revealedKeys: z.array(z.string().nullable()),
    /**
     * The reader's own sheet, one line per item, and nobody else's — not even
     * the host screen holds another player's answer to an item still open,
     * because the host screen is the wall. `null` for a reader with no seat.
     *
     * It is what a reload comes back to: a locked screen loses nothing, since
     * every line was saved on its own as it was written.
     */
    yourSheet: z.array(slateLineSchema).nullable()
  }),
  z.object({
    /**
     * The round's events in the order they were dealt, which is shuffled and
     * says nothing about the answer. No year rides here: a date is the answer.
     */
    events: z.array(timelineEventSchema),
    kind: z.literal('timeline'),
    /** The same events earliest first, each with its year, and `null` until the reveal. */
    revealedEvents: z.array(datedTimelineEventSchema).nullable()
  }),
  z.object({
    /**
     * A `name` round's four names, shuffled, and empty in every other round —
     * neighbours of the answer, because a decoy across the world gives it away.
     */
    choices: z.array(localizedNameSchema),
    /** Which way the round asks, stamped on it as it opens. */
    direction: atlasDirectionSchema,
    kind: z.literal('atlas'),
    /**
     * Every marker that landed, and `null` until the reveal: one seen on
     * another screen is an answer to copy. A reader's own marker is the
     * screen's to remember until then.
     */
    revealedPlacements: z.array(placementSchema).nullable(),
    /** What a `name` round shows to be named, and `null` in a `place` round. */
    shown: atlasShownSchema.nullable(),
    /**
     * What a `place` round asks to place, as each screen may hold it. A `name`
     * round's target is its answer, so it is `null` until the reveal.
     */
    target: atlasTargetSchema.nullable()
  }),
  z.object({
    /**
     * The colour to rebuild, from the round's start until `hidesAt` and again
     * once it is revealed, and `null` in between and during the countdown: a
     * screen arriving or reloading after it hid never sees it.
     */
    colour: colourHexSchema.nullable(),
    /**
     * When every screen hides the colour, and `null` until the round's clock
     * has a start. Each screen hides it on its own clock offset, the reflex
     * race's `flipsAt` argument; a colour sent before it is refused.
     */
    hidesAt: serverTimeSchema.nullable(),
    kind: z.literal('swatch'),
    /** Every seat's colour, and `null` until the reveal. */
    revealedColours: z.array(sentColourSchema).nullable(),
    /** The reader's own colour once sent, and `null` before or without a seat. What a reload comes back to. */
    yourColour: colourHexSchema.nullable()
  }),
  z.object({
    kind: z.literal('mostlikely'),
    /** The line, in every locale so each screen reads its own. */
    labels: mostLikelyLabelsSchema,
    /**
     * Who voted for each seat, most voted first, and `null` until the
     * reveal: a count seen while the box is open is a vote to follow.
     */
    tally: z.array(mostLikelyCountSchema).nullable(),
    /** The seat the reader voted for, and `null` before or without a seat. What a reload comes back to. */
    yourBallot: playerIdSchema.nullable()
  }),
  z.object({
    kind: z.literal('estimate'),
    /** What is asked, the unit derived from its family. */
    question: estimateQuestionSchema,
    /** Every seat's guess, and `null` until the reveal: a number seen on another screen is an anchor to copy. */
    revealedGuesses: z.array(sentEstimateSchema).nullable(),
    /** The true value, and `null` until the reveal. */
    value: z.number().positive().nullable(),
    /** The reader's own guess once sent, and `null` before or without a seat. What a reload comes back to. */
    yourGuess: estimateGuessSchema.nullable()
  }),
  z.object({
    kind: z.literal('higherlower'),
    /** The pairs in the order they are played, without a value: which side is higher is the answer. */
    pairs: z.array(higherLowerPairSchema),
    /** The same pairs with both values, and `null` until the reveal. */
    revealedPairs: z.array(valuedHigherLowerPairSchema).nullable(),
    /** Every seat's sheet, and `null` until the reveal. */
    revealedSheets: z.array(sentHigherLowerSheetSchema).nullable(),
    /** The reader's own sheet once sent, and `null` before or without a seat. What a reload comes back to. */
    yourPicks: higherLowerPicksSchema.nullable()
  }),
  z.object({
    /** The hidden word's first letter, folded to `A`–`Z`. Given, not the answer: every try starts with it. */
    firstLetter: z.string().length(1),
    /**
     * Every seat's grid that holds a try, as colours alone: who is one letter
     * away is public, what they typed is not.
     */
    grids: z.array(colouredGridSchema),
    kind: z.literal('mysteryword'),
    /** The dictionary every try is checked against. */
    language: questionLanguageSchema,
    length: mysteryWordLengthSchema,
    /** Every seat's grid with its letters, and `null` until the reveal. */
    revealedGrids: z.array(spelledGridSchema).nullable(),
    /** The hidden word, folded to `A`–`Z`, and `null` until the reveal — to a seated console too. */
    revealedWord: z.string().nullable(),
    /** The reader's own tries with their letters, and `null` without a seat. What a reload comes back to. */
    yourTries: z.array(spelledTrySchema).nullable()
  }),
  z.object({
    /** How long the draw's longest word is, and `null` until the reveal. */
    bestLength: longestWordLengthSchema.nullable(),
    /**
     * The draw's longest words, familiar ones first and three at most, and
     * `null` until the reveal — to a seated console too.
     */
    bestWords: z.array(drawnWordSchema).nullable(),
    kind: z.literal('longestword'),
    /** The dictionary every word is checked against. */
    language: questionLanguageSchema,
    /**
     * Each seat holding a word, with how long its longest is and never the
     * word: a length is pressure, a word would be a copy.
     */
    lengths: z.array(seatWordLengthSchema),
    /** The nine drawn letters, folded to `A`–`Z`, in the order drawn. Not the answer: every screen shows them. */
    letters: drawnLettersSchema,
    /** Every seat's longest word, and `null` until the reveal. */
    revealedWords: z.array(seatWordSchema).nullable(),
    /**
     * The reader's own accepted words, first sent first, and `null` without a
     * seat. Its longest — the first of the greatest length — is the one paid.
     */
    yourWords: z.array(drawnWordSchema).nullable()
  }),
  z.object({
    kind: z.literal('makenumber'),
    /** Every seat's nearest calculation, and `null` until the reveal. */
    revealedCalculations: z.array(seatCalculationSchema).nullable(),
    /**
     * One exact calculation using the fewest tiles, and `null` until the
     * reveal — to a seated console too.
     */
    solution: calculationSchema.nullable(),
    /** The number to make, 101 to 999. Not the answer: every screen shows it. */
    target: makeNumberTargetSchema,
    /** The six dealt tiles, in the order dealt. Not the answer: every screen shows them. */
    tiles: numberTilesSchema,
    /**
     * Each seat holding a calculation, with the value of its nearest and never
     * the steps: _812_ is pressure, the steps would be a copy.
     */
    values: z.array(seatValueSchema),
    /**
     * The reader's own accepted calculations, first sent first, and `null`
     * without a seat. Its nearest — the first of the smallest distance — is
     * the one paid.
     */
    yourCalculations: z.array(calculationSchema).nullable()
  }),
  z.object({
    /**
     * Every answer the room wrote, grouped, smallest first, and `null` until
     * the reveal — to the console and the wall too: a word seen while the
     * field is open is a crowd to follow.
     */
    groups: z.array(thinkAlikeGroupSchema).nullable(),
    kind: z.literal('thinkalike'),
    /** The line to complete. Not the answer: every screen shows it. */
    prompt: thinkAlikePromptSchema,
    /** The reader's own answer once sent, and `null` before or without a seat. What a reload comes back to. */
    yourAnswer: thinkAlikeAnswerSchema.nullable()
  }),
  z.object({
    /** What the round hid, named in every language, and `null` until the reveal — to the console and the wall too. */
    answer: fiveCluesAnswerSchema.nullable(),
    /** Four names, each in every language, in a `choice` round, shuffled, from the first frame; empty in a `typed` one. */
    choices: z.array(localizedTextSchema),
    /** How long each clue stays open, stamped as the round opened. */
    clueDurationMs: z.number().int().positive(),
    /**
     * The clues open so far, vaguest first, and none before the round's clock
     * starts: a clue still to come — its numbers, its outline or flag file —
     * is on no screen. The whole ladder once the round is revealed.
     */
    clues: z.array(fiveCluesClueSchema),
    kind: z.literal('fiveclues'),
    /**
     * When the open clue's window ends, in server time: the next clue opens
     * then, or the round closes on the last. `null` while the clock is
     * stopped — the countdown, a pause, the console away, the reveal. It
     * comes early when every seat still racing has answered on the open clue.
     */
    nextClueAt: serverTimeSchema.nullable(),
    /** The clue open now, or the one the race ended on once revealed. */
    openClueIndex: clueIndexSchema,
    /** Every seat the round opened on, found on which clue or out; empty before the clock starts. */
    standings: z.array(cluesStandingSchema),
    /** What kind of thing the round hides — a country — public from the first frame, as the prompt names it. */
    subject: fiveCluesSubjectSchema,
    /** The reader's own standing, and `null` without a seat in the race. */
    yourStanding: yourCluesStandingSchema.nullable()
  }),
  lightsRoundContentSchema,
  rushRoundContentSchema,
  puzzlesRoundContentSchema,
  scaleRoundContentSchema,
  pairsBrawlRoundContentSchema
])

/**
 * A round two seats of two teams play head to head while the rest of the room
 * watches, asked for by the host one round at a time.
 */
export const roundDuelSchema = z.object({
  /** The two seats drawn, in `teamIds` order. */
  seatIds: z.tuple([playerIdSchema, playerIdSchema]),
  teamIds: z.tuple([teamIdSchema, teamIdSchema])
})

export const roundViewSchema = z.object({
  activeBuzz: activeBuzzSchema.nullable(),
  /**
   * Server time the reveal gives way to the next round, or `null` when nothing
   * is counting — the host advances by hand, or their screen is away and the
   * server has the room frozen. A server time rather than what is left of the
   * hold, for the reason `activeBuzz.expiresAt` is one: the wait is cancelled
   * and restarted along with the round, and a duration would have to be
   * re-sent on every snapshot to stay true.
   */
  advancesAt: serverTimeSchema.nullable(),
  /**
   * The answer mode this round was opened on. The room's setting can move while
   * the round runs and land on the next one, so a screen drawing *this* round
   * reads it here and never from `settings.mode`.
   */
  answerMode: answerModeSchema,
  /** Buzzer mode leaves this empty; the other two fill it as frames arrive. */
  answers: z.array(roundAnswerSchema),
  /** Points already granted this round, in the order the host granted them. */
  awards: z.array(awardSchema),
  content: roundContentSchema,
  /** The count this round opens on, the room's own. */
  countdownMs: z.number().int().min(0),
  /**
   * The two seats this round is a duel between, and `null` when everyone plays
   * it. Only those seats are stamped on the round.
   */
  duel: roundDuelSchema.nullable(),
  /**
   * How long the open phase runs, as it stood when the round opened, and `null`
   * for a game with no round clock. Read here for the reason `answerMode` is.
   */
  durationMs: z.number().int().positive().nullable(),
  id: roundIdSchema,
  /** 1-based, so it reads as "round 3 of 10" without arithmetic at the call site. */
  index: z.number().int().positive(),
  /**
   * Whether this reveal is the game's last, the final board coming next rather
   * than a round — on `endsTheEvening`'s rule, which a seat cannot run because
   * what the line-up still owes is the host's alone. `false` before the reveal,
   * so a round in play says nothing about the line-up.
   */
  isFinal: z.boolean(),
  /**
   * Whether the reader's screen flagged this revealed question to look at
   * again (`round.flag`), so its button shows it and can take it back. Always
   * `false` on the wall, which flags nothing.
   */
  isFlaggedForReview: z.boolean(),
  /**
   * Whether `advancesAt` is the hold every seat being ready armed, which runs
   * `READY_HOLD_MS` rather than the setting's length.
   */
  isReadyHold: z.boolean(),
  /**
   * Whether the reader took their seat too late for this round. They are in
   * from the next one, and until then the screen owes them the round to watch
   * rather than an answer form: the server refuses everything they could send.
   * `false` for a late seat the round still takes an answer from.
   *
   * Scoped to the reader, the way `yourVerdict` is — `false` for a host holding
   * no seat, because a console is never a latecomer to its own room.
   */
  joinedAfterStart: z.boolean(),
  /**
   * The line-up entry this round was opened from, stamped as it opens. Two
   * variants of one game share `content.kind`, so this is the only way a
   * screen arriving at a reveal can tell the next round was already drawn
   * (`settings.lineUpAt` moved off it) from a draw still owed.
   */
  lineUpAt: lineUpAtSchema,
  /**
   * Answered wrong this round — cannot buzz again until the next one, or until
   * the host reopens the field with `host.clearLockouts`.
   */
  lockedOutPlayerIds: z.array(playerIdSchema),
  /**
   * The seats this round opened on, stamped when its clip starts: the only
   * players it owes an answer to and waits for. `null` until then — the
   * countdown — when nobody who sits down is late yet.
   */
  openedWithPlayerIds: z.array(playerIdSchema).nullable(),
  /** Empty until the reveal, then what everyone said and whether it was right. */
  revealedAnswers: z.array(revealedAnswerSchema),
  /**
   * What each seat of a `staked` round took, in the order they took it, and
   * empty in every other mode. Public as it is taken: it names no candidate,
   * and a table seeing who dared cash is half the fun.
   */
  stakes: z.array(z.object({ playerId: playerIdSchema, stake: stakeSchema })),
  /**
   * Server time the round opens on — the first note, or the question appearing.
   * Every client schedules against its own clock offset, which is what lands the
   * countdown on every device together.
   */
  startsAt: serverTimeSchema.nullable(),
  /**
   * The candidate the reader picked, as its place among the `choices` they
   * hold, and `null` before a pick, on a screen with no seat and in a round
   * answered another way. It may be changed until the round closes, or
   * the clue in a five-clues one, so the
   * screen reads here which one the server holds.
   */
  yourPick: z.number().int().min(0).nullable()
})

/** The refusals a round the room was waiting for can meet as it opens. */
export const openingRefusalSchema = z.enum([
  'music_source_unavailable',
  'no_content_available',
  'spoken_needs_two_teams'
])

export type OpeningRefusal = z.infer<typeof openingRefusalSchema>

const baseRoomViewSchema = z.object({
  code: roomCodeSchema,
  /**
   * The host's browser is the room's speaker and its only judge, so its absence
   * is a fact the whole room needs rather than a detail of the connection. The
   * server freezes the round while this is `false`.
   */
  isHostConnected: z.boolean(),
  /**
   * The host is holding the room on pause with `host.pause`: the round's clock,
   * its clip and its floor are stopped, and every screen hides the round until
   * it is let go. Only ever `true` while a round is on screen.
   */
  isPaused: z.boolean(),
  /**
   * Whether a wall is showing the room — what tells a player's screen to draw
   * the whole board when nobody else does. Which screen sounds is the host's
   * `walls` and the wall's `isSpeaker`, not this.
   */
  isWallConnected: z.boolean(),
  /**
   * Why the round the room was about to open did not: nothing new left to deal
   * on these settings, a spoken round short of a second team — every ready let
   * go with either — or a music catalogue that did not answer, tried again
   * under a countdown restarted. Said on every screen, because a table that
   * pressed ready and saw nothing open would wait on a countdown that already
   * ran out. Clears once a round opens, the settings change or a seat presses
   * ready again; `null` the rest of the time.
   */
  openingRefusedFor: openingRefusalSchema.nullable(),
  phase: roomPhaseSchema,
  /**
   * Every line-up entry this game has opened a round on, in the order each was
   * first played, with what each seat earned on it. Grows as each round is
   * left behind — the final board reads it whole — and empties with the scores.
   */
  playedGames: z.array(playedGameSchema),
  players: z.array(publicPlayerSchema),
  /**
   * When the table, every seat ready, opens the game from the lobby or plays
   * it again from the final board: the first note of its first round, as
   * `advancesAt` is between two rounds, so its countdown takes the last
   * `countdownMs`. `null` whenever nothing is counting, which a seat taking
   * its ready back returns it to — and in every other phase, where the round's
   * own `advancesAt` says it.
   */
  readyStartsAt: serverTimeSchema.nullable(),
  round: roundViewSchema.nullable(),
  /**
   * Round time already consumed, buzz pauses excluded. It is what lets a host
   * who reloaded mid-round seek back to where the room actually is, rather than
   * restarting the track under everyone — and what every screen arms the round
   * clock from, so a device that locked itself comes back to the bar where the
   * room is rather than to a full one.
   */
  roundElapsedMs: z.number().int().nonnegative(),
  settings: roomSettingsSchema,
  /**
   * Whether the host has every screen play the sound: what a screen does until
   * its owner turns the sound on or off there, which the server is never told.
   */
  soundsEverywhere: z.boolean(),
  /** Empty unless the room is drawn or chosen into teams. */
  teams: z.array(teamSchema),
  /**
   * What the reader has banked this round, and `null` before their first guess
   * or when they hold no seat. Typed mode takes as many guesses as the round
   * allows, so a player has to be told what they already hold — otherwise
   * "guess again" means guessing at what to guess at.
   *
   * Scoped to the reader on purpose. Everyone else's progress stays secret
   * until the reveal, the same way `revealedAnswers` does.
   *
   * The whole union rather than the blind test's halves, which is where the
   * second game corrected the first: a claim judged by the server in silence
   * needs this exactly as much as a pair of halves does. A player who has
   * already answered the question right and is not told so keeps typing, and
   * the refusal they eventually get says "you have had your go" — which reads
   * as a lockout rather than as a win.
   */
  yourVerdict: verdictSchema.nullable()
})

/**
 * The round as the one screen judging it sees it — the half no player may hold.
 * The answer goes `null` while the host holds a seat: that screen is a player's
 * then, and a payload it could read in a console is not a guarantee.
 *
 * The bare buzzer is the arm with nothing to withhold, which is the whole point
 * of it: no catalogue, no network call, and no licence to answer for.
 */
export const hostRoundContentSchema = z.discriminatedUnion('kind', [
  z.object({
    /**
     * What the speaker needs, which is not what the judge needs. A seated host
     * keeps this and loses `track`, so their own screen cannot hand them the
     * answer while it still plays the clip.
     *
     * The URL carries the catalogue's track id, which a console could resolve —
     * the same residual trade a remote mode would make, and the reason the seat
     * is offered rather than assumed.
     */
    audioUrl: previewUrlSchema.nullable(),
    kind: z.literal('blindtest'),
    track: hostTrackSchema.nullable()
  }),
  z.object({ kind: z.literal('buzzer') }),
  /** Nothing to withhold: the server never learns who won until the host says. */
  z.object({ kind: z.literal('challenge') }),
  z.object({
    /**
     * The nine, most read first, and the black word — `null` while the
     * console holds a seat, which is sent them at the reveal like everyone.
     */
    grid: z
      .object({
        answers: dealtAnswersOf(blackSquareAnswerSchema),
        blackWord: blackSquareBlackWordSchema
      })
      .nullable(),
    kind: z.literal('blacksquare')
  }),
  /**
   * Nothing at all, and on purpose: the console is a screen the room reads, so
   * who has pressed stays off it until the reveal like everywhere else.
   */
  z.object({ kind: z.literal('innerclock') }),
  z.object({
    kind: z.literal('matchsticks'),
    /**
     * Every move that answers the puzzle — a second one is not a wrong answer
     * — and `null` while the console holds a seat.
     */
    solutions: z.array(matchsticksSolutionSchema).nullable()
  }),
  /**
   * Each seat's count of filled lines, and never a word: the console is a
   * screen the room reads, judge or not. The words arrive with the vote, on
   * `round.content.rows`, for every screen at once.
   */
  z.object({
    /** Whether `host.cancelStop` would be taken: a stop was called and the vote has not moved past its first category. */
    canCancelStop: z.boolean(),
    kind: z.literal('petitbac'),
    progress: z.array(petitBacProgressSchema)
  }),
  z.object({
    kind: z.literal('quiz'),
    question: hostQuestionSchema.nullable()
  }),
  /**
   * The second arm with nothing, and the only one where nothing is not a
   * withholding: there is no answer anywhere in this game. The console reads
   * `flipsAt` off the round like every player does, because it is flipping the
   * same screen at the same moment.
   */
  z.object({ kind: z.literal('reflex') }),
  z.object({
    /**
     * The item on the wall, grouped, and `null` until the host closes one. It
     * only ever holds a closed item, which is the whole of the wall's privacy:
     * of an item still open this arm holds counts and the host's memo and not
     * one answer.
     *
     * One item rather than the whole pile because the wall shows one, and the
     * cursor is what moves: the next snapshot carries the next item.
     */
    correction: z
      .object({
        /** Who left this item empty. Shown, and never a group — a blank cannot be validated. */
        blankPlayerIds: z.array(playerIdSchema),
        groups: z.array(slateAnswerGroupSchema)
      })
      .nullable(),
    /**
     * Per item, how many sheets have something on it. A count, like
     * `progress`: it says an item is ready to close, never what it holds.
     */
    filledCounts: z.array(z.number().int().nonnegative()),
    /**
     * The host's memo per item, `null` where none was noted. Host-only until
     * the host reveals it on a closed item, which is when it joins
     * `round.content.revealedKeys` for every screen.
     */
    keys: z.array(z.string().nullable()),
    kind: z.literal('slate'),
    /** Every seated player's count of filled lines — *Julie 12/26*. */
    progress: z.array(slateProgressSchema)
  }),
  z.object({
    /** The events earliest first with their years, and `null` while the console holds a seat. */
    datedEvents: z.array(datedTimelineEventSchema).nullable(),
    kind: z.literal('timeline')
  }),
  /**
   * A `place` round withholds nothing here: the place is the question, and the
   * markers stay off every screen alike until the reveal. A `name` round's
   * target is the answer, held for the console to read out and `null` while
   * the console holds a seat — or in a `place` round.
   */
  z.object({
    answer: atlasTargetSchema.nullable(),
    kind: z.literal('atlas')
  }),
  /** Nothing withheld: the colour is on every screen until it hides. */
  z.object({ kind: z.literal('swatch') }),
  /** Nothing withheld: no answer exists before the votes do. */
  z.object({ kind: z.literal('mostlikely') }),
  /** The true value, for the console to say how close the room is getting, and `null` while the console holds a seat. */
  z.object({
    kind: z.literal('estimate'),
    value: z.number().positive().nullable()
  }),
  /** The pairs with their values, for the console to follow the sheets, and `null` while the console holds a seat. */
  z.object({
    kind: z.literal('higherlower'),
    valuedPairs: z.array(valuedHigherLowerPairSchema).nullable()
  }),
  /** The hidden word, for the console to follow the grids, and `null` while the console holds a seat. */
  z.object({
    kind: z.literal('mysteryword'),
    word: z.string().nullable()
  }),
  /** The draw's longest words and their length, for the console to follow the race, and `null` while the console holds a seat. */
  z.object({
    bestLength: longestWordLengthSchema.nullable(),
    bestWords: z.array(drawnWordSchema).nullable(),
    kind: z.literal('longestword')
  }),
  /** One exact solution, for the console to follow the race, and `null` while the console holds a seat. */
  z.object({
    kind: z.literal('makenumber'),
    solution: calculationSchema.nullable()
  }),
  /** Nothing withheld, and nothing more: no answer exists before the room writes one. */
  z.object({ kind: z.literal('thinkalike') }),
  /**
   * What the round hid, named in the room's language, in a `buzzer`
   * round alone, where the console judges what is said aloud and sits the
   * round out if seated. `null` in `typed` and `choice`: the server judges
   * every answer, and a console at the table is somebody's eyes, so it climbs
   * blind with the rest of the room.
   */
  z.object({
    answer: fiveCluesAnswerSchema.nullable(),
    kind: z.literal('fiveclues')
  }),
  /** Nothing withheld, and nothing more: the run is public and every count is on every screen. */
  z.object({ kind: z.literal('lights') }),
  /**
   * Nothing, and a withholding: the burst is the round's answer, and the
   * console is a screen the room reads, seated or not.
   */
  z.object({ kind: z.literal('rush') }),
  /**
   * Nothing more: a board's shortest way is its solution, and the console is
   * a screen the room reads, seated or not.
   */
  z.object({ kind: z.literal('puzzles') }),
  /** The true ratio, for the console to say how close the room is getting, and `null` while the console holds a seat. */
  z.object({
    kind: z.literal('scale'),
    ratio: z.number().positive().nullable()
  }),
  /** Nothing: the faces down are withheld from every screen alike, the console's included. */
  z.object({ kind: z.literal('pairsbrawl') })
])

/**
 * Adds everything a player must not see: the answer to the round in play, and
 * how much of the catalogue is left.
 */
/** What the console is told of a deck: never an item, because a seated host is a player too. */
export const deckSummarySchema = z.object({
  played: z.number().int().nonnegative(),
  size: z.number().int().positive()
})

export type DeckSummary = z.infer<typeof deckSummarySchema>

export const hostRoomViewSchema = baseRoomViewSchema.extend({
  /**
   * The ready-made lines the next challenge round may open on, dealt ahead so
   * the console can pick one: the first is what it opens on when the host
   * picks nothing. The host's alone — on the wall or a seat they would spoil
   * the round — one line to a seated console, and empty once the bank is
   * spent.
   */
  challengeHand: z.array(challengeLabelsSchema).max(CHALLENGE_HAND_SIZE),
  currentContent: hostRoundContentSchema.nullable(),
  /**
   * What each line-up entry's deck holds, by index, `null` where it holds
   * none: a count and never an item, because a seated host is a player too.
   * A spent deck (`played === size`) hands its entry over to the game's bank.
   */
  deckSummaries: z.array(deckSummarySchema.nullable()).max(LINE_UP_MAX_ENTRIES),
  /**
   * The case the leading pawn stands on, walked unseen while the room plays
   * for points: a track laid or shortened mid-game must reach past it, so the
   * console offers no length at or under it. A room still on the release
   * before this field reads as nobody having moved.
   */
  furthestCase: z.number().int().nonnegative().default(0),
  /**
   * How many rounds of this game each line-up entry has opened, by index —
   * what the console's draw deals the evening from. The host's alone: it says
   * which games are still owed, which is the next round's surprise.
   */
  lineUpPlayed: z
    .array(z.number().int().nonnegative())
    .max(LINE_UP_MAX_ENTRIES),
  /**
   * What this table has dealt from the banks, newest last, for the console to
   * remember across tables. Empty from a round's countdown to its reveal's
   * end: a seated host would read the id of the round on screen.
   */
  playedContentIds: recentContentIdsSchema,
  remainingPoolSize: z.number().int().nonnegative(),
  /**
   * The round on screen's clip, reported silent by the screen meant to sound
   * it, and `null` while it plays or there is none — see `silentClipSchema`.
   */
  silentClip: silentClipSchema.nullable(),
  /**
   * How the wall that is the speaker reported the last sound check, and
   * `null` until one has — see `host.testSound`. Answered by its id, so a
   * console tells a fresh outcome from the one it already said.
   */
  soundCheck: soundCheckReportSchema.nullable(),
  /**
   * How loud the speaker plays, set from the console, and `null` until the
   * console says — the speaker then keeps its own level.
   */
  volume: roomVolumeSchema.nullable(),
  /** How many walls are showing the room — `isWallConnected` is this above zero. */
  wallCount: z.number().int().nonnegative(),
  /**
   * Every wall showing the room, by number. None of them `isSpeaker` means the
   * console is the one sounding.
   */
  walls: z.array(wallScreenSchema),
  /**
   * The seat this console took, and `null` while it is only running the room.
   * A player always has one, which is why theirs is not nullable — this is the
   * same fact for the screen that may or may not be playing too, and without it
   * a seated host cannot recognise itself in `answers` or `awards`.
   */
  youId: playerIdSchema.nullable()
})

export const playerRoomViewSchema = baseRoomViewSchema.extend({
  youId: playerIdSchema
})

/**
 * The room's own screen, and what it adds to a seatless player's view is only
 * what a wall has to show or play: the clip, and the slate's pile as it is
 * marked in front of everyone. Its own arm per game rather than the host's with
 * fields nulled, so an answer reaching it is a schema the encoder strips rather
 * than a projection somebody has to remember — `track`, `question` and the
 * slate's `keys` have no field here to land in.
 */
export const wallRoundContentSchema = z.discriminatedUnion('kind', [
  z.object({
    audioUrl: previewUrlSchema.nullable(),
    kind: z.literal('blindtest')
  }),
  z.object({ kind: z.literal('buzzer') }),
  z.object({ kind: z.literal('challenge') }),
  z.object({ kind: z.literal('blacksquare') }),
  z.object({ kind: z.literal('innerclock') }),
  z.object({ kind: z.literal('matchsticks') }),
  z.object({
    kind: z.literal('petitbac'),
    progress: z.array(petitBacProgressSchema)
  }),
  z.object({ kind: z.literal('quiz') }),
  z.object({ kind: z.literal('reflex') }),
  z.object({
    correction: z
      .object({
        blankPlayerIds: z.array(playerIdSchema),
        groups: z.array(slateAnswerGroupSchema)
      })
      .nullable(),
    filledCounts: z.array(z.number().int().nonnegative()),
    kind: z.literal('slate'),
    progress: z.array(slateProgressSchema)
  }),
  z.object({ kind: z.literal('timeline') }),
  z.object({ kind: z.literal('atlas') }),
  z.object({ kind: z.literal('swatch') }),
  z.object({ kind: z.literal('mostlikely') }),
  z.object({ kind: z.literal('estimate') }),
  z.object({ kind: z.literal('higherlower') }),
  z.object({ kind: z.literal('mysteryword') }),
  z.object({ kind: z.literal('longestword') }),
  z.object({ kind: z.literal('makenumber') }),
  z.object({ kind: z.literal('thinkalike') }),
  z.object({ kind: z.literal('fiveclues') }),
  z.object({ kind: z.literal('lights') }),
  z.object({ kind: z.literal('rush') }),
  z.object({ kind: z.literal('puzzles') }),
  z.object({ kind: z.literal('scale') }),
  z.object({ kind: z.literal('pairsbrawl') })
])

export const wallRoomViewSchema = baseRoomViewSchema.extend({
  currentContent: wallRoundContentSchema.nullable(),
  /**
   * Whether this wall is the room's speaker. One screen plays the clip and the
   * cues, the rest stay silent — two speakers a few metres apart are an echo,
   * never in time. The host picks it; until they do, the first wall to arrive
   * holds it until it leaves.
   */
  isSpeaker: z.boolean(),
  /** The level the speaker plays at — see the host view's `volume`. */
  volume: roomVolumeSchema.nullable(),
  /** How many walls are showing the room, this one included. */
  wallCount: z.number().int().positive(),
  /** What the console calls this wall — see `WallScreen.number`. */
  wallNumber: z.number().int().positive()
})

export type RoomPhase = z.infer<typeof roomPhaseSchema>
export type PublicPlayer = z.infer<typeof publicPlayerSchema>
export type ActiveBuzz = z.infer<typeof activeBuzzSchema>
export type RoundContent = z.infer<typeof roundContentSchema>
export type HostRoundContent = z.infer<typeof hostRoundContentSchema>
export type ClipPlayback = z.infer<typeof clipPlaybackSchema>
export type RoundDuel = z.infer<typeof roundDuelSchema>
export type RoundView = z.infer<typeof roundViewSchema>
export type HostRoomView = z.infer<typeof hostRoomViewSchema>
export type PlayerRoomView = z.infer<typeof playerRoomViewSchema>
export type WallRoundContent = z.infer<typeof wallRoundContentSchema>
export type WallRoomView = z.infer<typeof wallRoomViewSchema>
