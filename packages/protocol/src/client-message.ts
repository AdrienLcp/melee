import { z } from 'zod'

import { geoPointSchema } from './atlas'
import { blackSquareCellSchema } from './black-square'
import { MAX_BOARD_LENGTH } from './board'
import {
  challengeFinisherSchema,
  challengeHandSlotSchema,
  challengeTextSchema
} from './challenge'
import { chatContentSchema } from './chat'
import { decksSchema, ownLinesSchema } from './deck'
import { estimateGuessSchema } from './estimate'
import { higherLowerPicksSchema } from './higher-lower'
import {
  hostTokenSchema,
  nicknameSchema,
  playerIdSchema,
  roundIdSchema,
  sessionIdSchema,
  wallKeySchema
} from './identifiers'
import { innerclockTargetSecondsSchema } from './innerclock'
import { lightsCellSchema, lightsStepSchema } from './lights'
import { longestWordGuessSchema } from './longest-word'
import { calculationSchema } from './make-number'
import { stickMoveSchema } from './matchsticks'
import { wordGuessSchema } from './mystery-word'
import { pairsCardIndexSchema } from './pairs-brawl'
import { petitBacAnswerSchema, petitBacCategoryIndexSchema } from './petit-bac'
import { pipesMoveSchema } from './pipes'
import { puzzleBoardIndexSchema, puzzleStepSchema } from './puzzles'
import { MAX_PLAYERS_PER_ROOM, roomSettingsSchema, stakeSchema } from './room'
import { sizeRatioSchema } from './scale'
import {
  MOST_AN_ADJUSTMENT_MOVES,
  singleVerdictSchema,
  verdictSchema
} from './scoring'
import {
  MAX_SLATE_ITEMS,
  slateAnswerSchema,
  slateItemIndexSchema,
  slateKeySchema
} from './slate'
import { slidingMoveSchema } from './sliding-blocks'
import { slidingTilesMoveSchema } from './sliding-tiles'
import {
  clipFaultSchema,
  roomVolumeSchema,
  soundCheckOutcomeSchema,
  soundCheckUrlSchema,
  WALL_ASPECT_RANGE,
  speakerSchema
} from './sound'
import { colourHexSchema } from './swatch'
import {
  MAX_TEAMS,
  MIN_TEAMS,
  pawnColourSchema,
  pawnHeadSchema,
  scoreTargetSchema,
  teamIdSchema,
  teamNameSchema,
  teamVerdictSchema
} from './team'
import { thinkAlikeAnswerSchema } from './think-alike'
import { tilingMoveSchema } from './tiling'
import { timelineOrderSchema } from './timeline'

/**
 * `wall` is the room's own screen: it shows the game to everyone and holds no
 * secret, no control and no seat. A role of its own rather than a flag on the
 * host, so every check written for *the* host — who is present, who may send a
 * `host.*` frame, who a token claim displaces — already leaves it out.
 */
export const connectionRoles = ['host', 'player', 'wall'] as const
export const connectionRoleSchema = z.enum(connectionRoles)

/**
 * The first frame on every socket. `sessionId` is replayed from storage so a
 * reconnect reclaims the same seat and score; its absence means a new arrival.
 * A `nickname` asks a seat under that name. A player saying none is seated as
 * the table's next guest; a host saying none takes no seat, unless it asks a
 * guest's with `takesGuestSeat` or its session already holds one.
 *
 * `hostToken` is the room's own secret, replayed the same way and read by the
 * server on a host claim — it is what takes the room back from a screen that
 * took it over. A wall is admitted by its `wallKey` instead, or by the token
 * when the device hosting the room opens a wall itself, and refused with
 * neither because it carries the clip. A player frame carrying either is
 * answering a question nobody asked.
 */
export const helloMessageSchema = z.object({
  hostToken: hostTokenSchema.optional(),
  nickname: nicknameSchema.optional(),
  /**
   * The pawn colour this device last played in, asked for a new seat. A seat
   * that comes back keeps the piece it holds, as it keeps its name.
   */
  pawnColour: pawnColourSchema.optional(),
  /** The head worn with `pawnColour`, asked for with it; `round` when absent. */
  pawnHead: pawnHeadSchema.optional(),
  protocolVersion: z.number().int().positive(),
  role: connectionRoleSchema,
  sessionId: sessionIdSchema.optional(),
  /**
   * A player's, asked once the room answered `nickname_of_away_seat` and the
   * screen said it is that seat: the seat holding `nickname`, away, is handed to this session
   * with its score, team and ready. A seat whose screen is there is never taken
   * this way, so the name alone is identity enough at one table.
   */
  takesBackAwaySeat: z.literal(true).optional(),
  /**
   * A host's, taking a seat with no name of its own: the room seats it as its
   * next guest, as it does a player who says no `nickname`.
   */
  takesGuestSeat: z.literal(true).optional(),
  type: z.literal('hello'),
  /** Handed to this screen when the host's device paired it — see `wallKeySchema`. */
  wallKey: wallKeySchema.optional()
})

/**
 * Half of the clock handshake. The client echoes its own send time back so it
 * can measure the round trip without the server having to remember anything —
 * see `@melee/core/time/clock-sync` for the estimator that consumes it.
 */
export const timePingMessageSchema = z.object({
  clientSentAt: z.number().int().nonnegative(),
  type: z.literal('time.ping')
})

/**
 * Carries no timestamp on purpose. Ordering is decided by when the frame
 * reaches the server, because anything the client says about "when" is both
 * clock-skewed and trivially forged.
 */
export const buzzMessageSchema = z.object({
  roundId: roundIdSchema,
  type: z.literal('player.buzz')
})

/**
 * Giving the seat up on purpose, which a closed socket cannot say on its own: a
 * device that locks its screen closes one too, and that seat has to survive.
 * Leaving is therefore something a player *says*, and it is what makes the
 * roster on the console true rather than eventually true.
 */
export const leaveMessageSchema = z.object({
  type: z.literal('player.leave')
})

/**
 * Changing the name a seat is already held under. The `hello` renames a
 * returning session on its own, but reaching it means reopening the socket —
 * so a screen would drop the round it is in the middle of to edit a label.
 *
 * Named for the seat rather than the role, like `player.leave`: the console
 * that took one renames itself with the same frame.
 */
export const renameMessageSchema = z.object({
  nickname: nicknameSchema,
  type: z.literal('player.rename')
})

const pointAnswerSchema = z.object({
  kind: z.literal('point'),
  /** Where the marker was confirmed. One shot. */
  point: geoPointSchema
})

const orderAnswerSchema = z.object({
  /** Every event of the round, earliest first. One shot. */
  eventIds: timelineOrderSchema,
  kind: z.literal('order')
})

const colourAnswerSchema = z.object({
  /** The colour rebuilt on the picker. One shot. */
  colour: colourHexSchema,
  kind: z.literal('colour')
})

const sizeAnswerSchema = z.object({
  kind: z.literal('size'),
  /** The figure's drawn height over the reference's, as the seat set it. One shot. */
  ratio: sizeRatioSchema
})

const lettersAnswerSchema = z.object({
  /**
   * One word made from the draw, sent as often as a seat likes. A line the
   * server refuses — not a word, a letter the draw lacks — costs nothing.
   */
  guess: longestWordGuessSchema,
  kind: z.literal('letters')
})

const calculationAnswerSchema = z.object({
  kind: z.literal('calculation'),
  /**
   * One calculation over the tiles, sent as often as a seat likes. One the
   * server refuses — a value used twice, a remainder, nothing left above
   * zero — costs nothing.
   */
  steps: calculationSchema
})

const matchAnswerSchema = z.object({
  /**
   * The first thing that came to mind, sent once: a second try would be
   * thinking, which is the opposite game.
   */
  answer: thinkAlikeAnswerSchema,
  kind: z.literal('match')
})

/** The longest typed line a seat may send, or leave in its field as the clock runs out. */
export const TYPED_GUESS_MAX_LENGTH = 120

/**
 * The longest key a console may name a group or a row by. Each is a typed
 * answer folded by `normalizeAnswer`, which never runs past twice the answer —
 * a ligature unfolds into two letters — and no game takes a line longer than
 * `TYPED_GUESS_MAX_LENGTH`.
 */
export const ANSWER_KEY_MAX_LENGTH = 2 * TYPED_GUESS_MAX_LENGTH

const answerKeySchema = z.string().min(1).max(ANSWER_KEY_MAX_LENGTH)

const typedAnswerSchema = z.object({
  /**
   * One claim, graded against the title and the artist independently —
   * whichever it matches is banked. Two fields asked a player to know which
   * half they were holding before they could say it, and a typed round is
   * won by firing the moment something surfaces.
   */
  guess: z.string().min(1).max(TYPED_GUESS_MAX_LENGTH),
  kind: z.literal('typed')
})

const moveAnswerSchema = z.object({
  kind: z.literal('move'),
  /**
   * One stick of the puzzle picked up and put down. One shot;
   * a move the sticks cannot make is refused and spends nothing.
   */
  move: stickMoveSchema
})

const numberAnswerSchema = z.object({
  /** The estimate, in the question's unit. One shot. */
  guess: estimateGuessSchema,
  kind: z.literal('number')
})

const pairsAnswerSchema = z.object({
  kind: z.literal('pairs'),
  /** One pick per pair, the whole sheet at once. One shot. */
  picks: higherLowerPicksSchema
})

const wordAnswerSchema = z.object({
  /**
   * One try at the hidden word, sent once per try. A line the server
   * refuses — not a word, the wrong length or first letter — costs no try.
   */
  guess: wordGuessSchema,
  kind: z.literal('word')
})

/**
 * The other two modes' answer, and it carries no timestamp for the same reason
 * `player.buzz` does not: the server stamps arrival, because the speed bonus is
 * decided by exactly that field and a client-supplied "when" is both
 * clock-skewed and trivially edited in a console.
 */
export const answerMessageSchema = z.object({
  answer: z.discriminatedUnion('kind', [
    z.object({
      /**
       * An index into `round.choices`, which the server shuffled — a duo
       * seat's into the two it holds.
       */
      choiceIndex: z.number().int().nonnegative(),
      kind: z.literal('choice')
    }),
    typedAnswerSchema,
    pointAnswerSchema,
    orderAnswerSchema,
    moveAnswerSchema,
    colourAnswerSchema,
    z.object({
      kind: z.literal('seat'),
      /**
       * The seat voted for, any the round opened on, the voter's own
       * included. One shot: a vote that can move waits to see
       * the others.
       */
      playerId: playerIdSchema
    }),
    numberAnswerSchema,
    pairsAnswerSchema,
    wordAnswerSchema,
    lettersAnswerSchema,
    calculationAnswerSchema,
    matchAnswerSchema,
    sizeAnswerSchema,
    z.object({
      /**
       * A five-clues seat letting go of the name it picked, while the clue it
       * picked it on is still open. Refused in every other game.
       */
      kind: z.literal('takenBack')
    })
  ]),
  roundId: roundIdSchema,
  type: z.literal('player.answer')
})

/**
 * How much help a seat takes in a `staked` round, once: the duo's two
 * candidates, the square's four, or none. Refused outside such a round, and a
 * second time — a seat that read four candidates never moves to cash.
 */
export const stakeMessageSchema = z.object({
  roundId: roundIdSchema,
  stake: stakeSchema,
  type: z.literal('player.stake')
})

/**
 * What a seat's screen holds and has not sent yet — the colour on the picker,
 * the pawn on the map, the cards in their current order, the stick laid in a
 * new place, the number in the field, the line typed — saved as it moves.
 * It is not an answer: it ends nobody's round and the reveal never draws it
 * unless the round runs out first. Then a seat that never sent is paid on
 * its last lean, with no speed bonus, because it did not answer, it ran out.
 * A pick left untouched is never sent, so it is never a guess.
 *
 * Every answer a seat edits before sending leans, so what the screen holds
 * as the clock runs out is the seat's answer: a player one second short of
 * the press loses nothing. A choice, a vote or a higher-or-lower pick is one
 * press, and has no draft.
 * A typed line still in its field is graded as one last guess, after every
 * try the seat sent, and so is a full-length row of a mystery word: a blank
 * field is no answer. A longest word's row of tiles is built up too: the
 * word left on it is judged like a sent one, and paid only if it beats what
 * the seat already sent. The longest word the row has spelled is the one
 * kept, whatever is laid after it or erased, and a row that is not a word is
 * refused nothing, since nothing was sent. So is a make-the-number rack: the
 * nearest number it has made counts at the close like a sent one, undone or
 * not, and replaces what the seat sent only when nearer. A mystery-word row
 * keeps the last full word written on it. A five-clues line still in
 * its field is one last guess on the clue whose window runs out.
 */
export const leanAnswerSchema = z.discriminatedUnion('kind', [
  calculationAnswerSchema,
  colourAnswerSchema,
  lettersAnswerSchema,
  matchAnswerSchema,
  moveAnswerSchema,
  numberAnswerSchema,
  orderAnswerSchema,
  pointAnswerSchema,
  sizeAnswerSchema,
  typedAnswerSchema,
  wordAnswerSchema
])

export const leanMessageSchema = z.object({
  /**
   * `null` takes the lean back: a pawn lifted off the map is no longer a guess.
   * A word spelled or a number made is kept through it.
   */
  answer: leanAnswerSchema.nullable(),
  roundId: roundIdSchema,
  type: z.literal('player.lean')
})

/**
 * A seat joining a team, or switching to another — in the lobby of a room whose
 * teams are `chosen`, which is the one place a seat decides its own team. A
 * seat that arrived after the start and holds none yet may pick once.
 */
export const chooseTeamMessageSchema = z.object({
  teamId: teamIdSchema,
  type: z.literal('player.chooseTeam')
})

/**
 * A seat repainting its own team's pawn, the colour every screen draws the team
 * in. Open to any of the team's seats, in the lobby and between two rounds —
 * never while one plays, when a pawn changing colour loses the track for the
 * round. Refused for a colour another team holds, so of two presses racing for
 * one colour the second loses.
 */
export const recolourOwnTeamMessageSchema = z.object({
  colour: pawnColourSchema,
  type: z.literal('player.recolourTeam')
})

/**
 * The head a repaint asks for, `round` when absent: a tab still on the build
 * before heads sends the colour alone, and means the piece it draws.
 */
const askedHeadSchema = pawnHeadSchema.default('round')

/**
 * A seat changing its own piece, under `player.recolourTeam`'s phases. Refused
 * `colour_taken` for a piece another seat holds: no two seats share one.
 */
export const recolourOwnSeatMessageSchema = z.object({
  colour: pawnColourSchema,
  head: askedHeadSchema,
  type: z.literal('player.recolourSeat')
})

/**
 * A seat saying it is back at the table, or taking that back, between two
 * rounds. A press on its own screen rather than anything the server infers,
 * because a phone that is connected is not a guest who has sat down again.
 */
export const readyMessageSchema = z.object({
  isReady: z.boolean(),
  type: z.literal('player.ready')
})

/**
 * A seat saying something to the table, drawn for a few seconds over its pawn
 * on every screen and kept nowhere. The host's settings and the phase decide
 * whether it goes through (`isChatAccepted`).
 */
export const chatMessageSchema = z.object({
  content: chatContentSchema,
  type: z.literal('player.chat')
})

/**
 * A screen saying the revealed question needs another look — wrong, unclear,
 * badly translated — or taking that back. One per screen and per round,
 * counted on the round's row in `rounds` and nowhere else: the server keeps
 * no note, no seat and no session with it. The wall sends none.
 */
export const flagRoundMessageSchema = z.object({
  isFlagged: z.boolean(),
  roundId: roundIdSchema,
  type: z.literal('round.flag')
})

/**
 * One line of the slate, saved on its own as it is written — an upsert, and an
 * empty `answer` takes the line back. One line per frame rather than the whole
 * sheet, so two screens of one player cannot overwrite each other's other
 * lines, and a frame lost to a blink costs one answer rather than all of them.
 *
 * In the game's namespace rather than `player.*`, because nothing else on the
 * shelf writes a sheet: every `player.*` frame names something the shell does.
 */
export const writeSlateLineMessageSchema = z.object({
  answer: slateAnswerSchema,
  itemIndex: slateItemIndexSchema,
  roundId: roundIdSchema,
  type: z.literal('slate.write')
})

/**
 * The keeper of a spoken black-square round ticking what the guessing team said,
 * or taking back a mistaken tick. The black word is ticked once and for good:
 * it cuts the round and voids it, so the screen asks twice before sending it.
 *
 * In the game's namespace, like `slate.write`: nothing else on the shelf has a
 * seat keeping somebody else's list.
 */
export const tickBlackSquareMessageSchema = z.object({
  cell: z.union([blackSquareCellSchema, z.literal('blackWord')]),
  isTicked: z.boolean(),
  roundId: roundIdSchema,
  type: z.literal('blacksquare.tick')
})

/**
 * One line of a Petit Bac sheet, saved as it is written — the slate's upsert,
 * an empty `answer` taking the line back.
 */
export const writePetitBacLineMessageSchema = z.object({
  answer: petitBacAnswerSchema,
  categoryIndex: petitBacCategoryIndexSchema,
  roundId: roundIdSchema,
  type: z.literal('petitbac.write')
})

/** A full sheet closing everyone's, `PETIT_BAC_STOP_GRACE_MS` later. */
export const stopPetitBacMessageSchema = z.object({
  roundId: roundIdSchema,
  type: z.literal('petitbac.stop')
})

/**
 * A seat refusing a row of the category in play, or taking a refusal back.
 * `categoryIndex` guards against a tap landing after the room moved on.
 */
export const votePetitBacMessageSchema = z.object({
  categoryIndex: petitBacCategoryIndexSchema,
  refuses: z.boolean(),
  roundId: roundIdSchema,
  rowKey: answerKeySchema,
  type: z.literal('petitbac.vote')
})

/** A seat saying it has read the category in play; once every seat has, the room moves on. */
export const finishPetitBacVoteMessageSchema = z.object({
  categoryIndex: petitBacCategoryIndexSchema,
  roundId: roundIdSchema,
  type: z.literal('petitbac.doneVoting')
})

/**
 * A lit cell or a trap hit on a lights board, never a miss: a miss costs the
 * screen its own freeze and tells the server nothing. No timestamp — the
 * server stamps arrival and counts the hit only inside the round's window and
 * above the floor (`@melee/core/lights/counted-tap`). `step` names which light
 * the screen was chasing, so a frame repeated by a reconnect cannot count
 * twice.
 *
 * In the game's namespace, like `slate.write`: nothing else on the shelf
 * streams several presses a second.
 */
export const tapLightsMessageSchema = z.object({
  cell: lightsCellSchema,
  roundId: roundIdSchema,
  step: lightsStepSchema,
  type: z.literal('lights.tap')
})

/**
 * One slide on a puzzles board: which of the round's boards the screen was
 * on, and the move. The seat's screen applies it at once; the server checks it
 * against the seat's own board, applies it, and moves the seat to the next
 * board once the marked block reaches the door. In the game's namespace: a
 * slide is no answer, and a seat sends dozens a round.
 */
export const slidePuzzleMessageSchema = z.object({
  board: puzzleBoardIndexSchema,
  move: slidingMoveSchema,
  roundId: roundIdSchema,
  step: puzzleStepSchema,
  type: z.literal('puzzles.slide')
})

/**
 * One press on a pipes board: which of the round's boards the screen was on,
 * and the tile it turned a quarter clockwise. Checked and applied as a slide
 * is; a press is always allowed on the board in hand.
 */
export const turnPuzzleMessageSchema = z.object({
  board: puzzleBoardIndexSchema,
  move: pipesMoveSchema,
  roundId: roundIdSchema,
  step: puzzleStepSchema,
  type: z.literal('puzzles.turn')
})

/**
 * One move on a tiling board: which of the round's boards the screen was on,
 * and a piece laid in the frame or sent back to the tray. Checked and applied
 * as a slide is; a piece laid over others sends them back to the tray.
 */
export const placePuzzleMessageSchema = z.object({
  board: puzzleBoardIndexSchema,
  move: tilingMoveSchema,
  roundId: roundIdSchema,
  step: puzzleStepSchema,
  type: z.literal('puzzles.place')
})

/**
 * One move on a taquin: which of the round's boards the screen was on, and
 * the cell whose piece slides into the hole. Checked and applied as a slide
 * is.
 */
export const shiftPuzzleMessageSchema = z.object({
  board: puzzleBoardIndexSchema,
  move: slidingTilesMoveSchema,
  roundId: roundIdSchema,
  step: puzzleStepSchema,
  type: z.literal('puzzles.shift')
})

/**
 * A press on a card of a pairs board: which card, and nothing else — no
 * timestamp. The first press to arrive on a free card shows it; a card
 * another seat shows, or already won, takes none.
 */
export const flipPairsMessageSchema = z.object({
  card: pairsCardIndexSchema,
  roundId: roundIdSchema,
  type: z.literal('pairsbrawl.flip')
})

export const updateSettingsMessageSchema = z.object({
  settings: roomSettingsSchema,
  type: z.literal('host.updateSettings')
})

/**
 * The content the evening brings, one deck per line-up entry by index. Lobby
 * only, beside the settings frame a console sends as it opens: a deck is
 * written for the line-up it came with, and refused when it does not fit it.
 * Never echoed back — the console is told counts (`deckSummaries`), since a
 * seated host plays the very questions it sent.
 */
export const setDecksMessageSchema = z.object({
  decks: decksSchema,
  type: z.literal('host.setDecks')
})

/**
 * Every line this console's host wrote ahead, sent whole on the first view
 * and again after each edit, in any phase: a line written mid-evening is
 * dealt from the next round. Never echoed back, like a deck.
 */
export const setOwnLinesMessageSchema = z.object({
  ownLines: ownLinesSchema,
  type: z.literal('host.setOwnLines')
})

/**
 * `slateKeys` is the answer key a host typed before the evening, kept on their
 * own machine because the settings reach every player. It rides the press that
 * opens the sheet, so the round never exists without it and a console that
 * reloads mid-game has nothing to send again. Ignored by every other game.
 *
 * `challengeText` is what a challenge round asks the table to do, typed on the
 * console as it is launched; absent or empty, the round opens on the line of
 * the hand at `challengeAt` (`challengeHand`, the first by default), or on
 * none at all when `isChallengeSaidAloud` — the host announces it and the
 * wall shows the game alone. Ignored by every other game.
 *
 * `innerclockTargetSeconds` is how long an inner clock round asks the table to
 * count; absent, the server draws one. Ignored by every other game.
 */
export const startRoundMessageSchema = z.object({
  challengeAt: challengeHandSlotSchema.optional(),
  challengeText: challengeTextSchema.optional(),
  innerclockTargetSeconds: innerclockTargetSecondsSchema.optional(),
  isChallengeSaidAloud: z.boolean().optional(),
  slateKeys: z.array(slateKeySchema.nullable()).max(MAX_SLATE_ITEMS).optional(),
  type: z.literal('host.startRound')
})

/** Settles the Petit Bac category in play and puts up the next, or the reveal after the last. */
export const nextCategoryMessageSchema = z.object({
  categoryIndex: petitBacCategoryIndexSchema,
  roundId: roundIdSchema,
  type: z.literal('host.nextCategory')
})

/**
 * The console striking a word out of a Petit Bac category, or putting it
 * back, over whatever the room voted. It holds on the category being voted, on
 * one already settled and on the reveal, because a word nobody refused is
 * usually noticed once the grid is up.
 */
export const strikePetitBacRowMessageSchema = z.object({
  categoryIndex: petitBacCategoryIndexSchema,
  isStruck: z.boolean(),
  roundId: roundIdSchema,
  rowKey: answerKeySchema,
  type: z.literal('host.strikeRow')
})

/**
 * The console putting one think-alike group into another at the reveal —
 * _fridge_ into _refrigerator_ — by their crowd keys, and the round is paid
 * again on the spot. Refused into a group that is itself merged, so taking a
 * merge back out is always one press.
 */
export const mergeThinkAlikeGroupsMessageSchema = z.object({
  from: answerKeySchema,
  into: answerKeySchema,
  roundId: roundIdSchema,
  type: z.literal('host.mergeGroups')
})

/** The console taking a merged think-alike group back out, by its own crowd key, and the round paid again. */
export const splitThinkAlikeGroupMessageSchema = z.object({
  key: answerKeySchema,
  roundId: roundIdSchema,
  type: z.literal('host.splitGroup')
})

/**
 * Takes a stop back and reopens every sheet on the time it left, the caller
 * barred from stopping again that round — until the vote has moved past its
 * first category.
 */
export const cancelStopMessageSchema = z.object({
  roundId: roundIdSchema,
  type: z.literal('host.cancelStop')
})

/** Judging is the host's call; `roundId` guards against a late click on a round that already moved on. */
export const judgeMessageSchema = z.object({
  playerId: playerIdSchema,
  roundId: roundIdSchema,
  type: z.literal('host.judge'),
  verdict: verdictSchema
})

export const revealMessageSchema = z.object({
  roundId: roundIdSchema,
  type: z.literal('host.reveal')
})

/**
 * Everyone who was sat out is back in, mid-round. A blind test round is a clip
 * that runs out, so a lockout there expires on its own; a host running a charade
 * has no such clock, and a table where the three quickest players have already
 * missed is a round nobody can win.
 */
export const clearLockoutsMessageSchema = z.object({
  roundId: roundIdSchema,
  type: z.literal('host.clearLockouts')
})

/**
 * The clip under a blind test's reveal: paused, picked up again, or played
 * again from the top, so the room can argue over it. Refused outside a reveal —
 * the round's own clip is the server's clock, not the host's.
 */
export const controlClipMessageSchema = z.object({
  action: z.enum(['pause', 'resume', 'restart']),
  roundId: roundIdSchema,
  type: z.literal('host.controlClip')
})

/**
 * The whole room held where it is, or let go again — somebody left the table
 * mid-round. Every clock stops, the clip with it, the floor is refused and
 * every screen hides the round until the host lets it go. Not
 * `host.controlClip`, which steers the clip under a reveal and nothing else.
 */
export const pauseMessageSchema = z.object({
  isPaused: z.boolean(),
  roundId: roundIdSchema,
  type: z.literal('host.pause')
})

/**
 * The reveal on screen stays until the host starts the next round: the hold
 * the setting armed and the one every seat being ready arms are both let go,
 * for this reveal alone. Not `host.pause`, which hides the round the table is
 * still reading behind a paused card.
 */
export const holdRevealMessageSchema = z.object({
  roundId: roundIdSchema,
  type: z.literal('host.holdReveal')
})

/**
 * One more thing to guess on the slate, while the sheets are open. A host who
 * brings the cups one at a time opens on one item and adds as they go.
 */
export const addItemMessageSchema = z.object({
  roundId: roundIdSchema,
  type: z.literal('host.addItem')
})

/** The host's memo for one item; empty clears it. It reaches no player frame, ever. */
export const setItemKeyMessageSchema = z.object({
  itemIndex: slateItemIndexSchema,
  key: slateKeySchema,
  roundId: roundIdSchema,
  type: z.literal('host.setItemKey')
})

/**
 * The host's key for one closed item goes up big on the wall and onto every
 * sheet. Only a closed item: nobody can still write an answer it would give
 * away.
 */
export const revealItemKeyMessageSchema = z.object({
  itemIndex: slateItemIndexSchema,
  roundId: roundIdSchema,
  type: z.literal('host.revealItemKey')
})

/**
 * One item of the slate goes read-only on every sheet and onto the wall, while
 * every other item stays open for writing — the host marks what the room has
 * finished with, not the whole sheet at once.
 */
export const closeItemMessageSchema = z.object({
  itemIndex: slateItemIndexSchema,
  roundId: roundIdSchema,
  type: z.literal('host.closeItem')
})

/** Every item still open closes at once, and the wall moves to the first of them. */
export const collectSheetsMessageSchema = z.object({
  roundId: roundIdSchema,
  type: z.literal('host.collectSheets')
})

/** Moves the wall to one closed item — forward, or back to change a verdict already given. */
export const showItemMessageSchema = z.object({
  itemIndex: slateItemIndexSchema,
  roundId: roundIdSchema,
  type: z.literal('host.showItem')
})

/**
 * A verdict over every player who wrote the same thing on the item on the wall.
 * Its own frame rather than `host.judge`, which names one player on the floor
 * and ends in a lockout or a reveal: this names a group, pays or unpays it on
 * the spot, and can be taken back. `itemIndex` guards a late tap the way
 * `roundId` does — it must be the item on the wall.
 */
export const judgeGroupMessageSchema = z.object({
  groupKey: answerKeySchema,
  itemIndex: slateItemIndexSchema,
  roundId: roundIdSchema,
  type: z.literal('host.judgeGroup'),
  verdict: singleVerdictSchema
})

/**
 * The whole deal, one list of seats per team in team order. The console
 * shuffles and the server checks — a partition of the seats into teams whose
 * sizes differ by one at most — so re-drawing is sending another. Lobby only.
 */
export const drawTeamsMessageSchema = z.object({
  assignment: z
    .array(z.array(playerIdSchema).max(MAX_PLAYERS_PER_ROOM))
    .min(MIN_TEAMS)
    .max(MAX_TEAMS),
  type: z.literal('host.drawTeams')
})

/** The host repainting any team, under `player.recolourTeam`'s rules. */
export const recolourTeamMessageSchema = z.object({
  colour: pawnColourSchema,
  teamId: teamIdSchema,
  type: z.literal('host.recolourTeam')
})

/** The host changing any seat's piece, under `player.recolourSeat`'s rules. */
export const recolourSeatMessageSchema = z.object({
  colour: pawnColourSchema,
  head: askedHeadSchema,
  playerId: playerIdSchema,
  type: z.literal('host.recolourSeat')
})

export const renameTeamMessageSchema = z.object({
  name: teamNameSchema,
  teamId: teamIdSchema,
  type: z.literal('host.renameTeam')
})

/** One seat to another team, in any phase: once the game is under way, it is the only way a team changes. */
export const moveSeatMessageSchema = z.object({
  playerId: playerIdSchema,
  teamId: teamIdSchema,
  type: z.literal('host.moveSeat')
})

/**
 * A correction by hand, for an answer given aloud or a call the rules got
 * wrong, in what the room plays for: points on points, cases on a track. A
 * seat's adjustment stays on the seat: a team is paid by its rounds and by its
 * own adjustments, never by a seat's.
 */
export const adjustScoreMessageSchema = z.object({
  change: z.discriminatedUnion('kind', [
    z.object({
      kind: z.literal('points'),
      /** In the board's units, a thousand to the point; negative takes back, never below zero. */
      points: z
        .number()
        .int()
        .min(-MOST_AN_ADJUSTMENT_MOVES)
        .max(MOST_AN_ADJUSTMENT_MOVES)
    }),
    z.object({
      /** Negative walks the pawn back, never behind the start nor past the finish. */
      cases: z.number().int().min(-MAX_BOARD_LENGTH).max(MAX_BOARD_LENGTH),
      kind: z.literal('cases')
    })
  ]),
  target: scoreTargetSchema,
  type: z.literal('host.adjustScore')
})

/**
 * Who finished a challenge where, from the host's word — the server never sees
 * the table. The whole placement each time rather than one finisher per frame,
 * so a placement changed before the reveal replaces the last one instead of
 * adding to it. Ends the round on its reveal.
 */
export const awardPlacesMessageSchema = z.object({
  places: z.array(challengeFinisherSchema).max(MAX_PLAYERS_PER_ROOM),
  roundId: roundIdSchema,
  type: z.literal('host.awardPlaces')
})

/**
 * Which teams had it, from the host's word in a room played aloud — the server
 * hears none of the table. The whole round each time, like `host.awardPlaces`,
 * so a frame sent on the reveal corrects the one before it rather than adding
 * to it. A team left out had nothing. Ends the round on its reveal.
 */
export const awardTeamsMessageSchema = z.object({
  roundId: roundIdSchema,
  type: z.literal('host.awardTeams'),
  verdicts: z.array(teamVerdictSchema).max(MAX_TEAMS)
})

export const nextRoundMessageSchema = z.object({
  /** The next round's line of the hand, when it is a challenge — as on `host.startRound`. */
  challengeAt: challengeHandSlotSchema.optional(),
  /** The next round's challenge, when it is one — as on `host.startRound`. */
  challengeText: challengeTextSchema.optional(),
  /** The next round's count, when it is one — as on `host.startRound`. */
  innerclockTargetSeconds: innerclockTargetSecondsSchema.optional(),
  /** The next round's challenge is announced aloud — as on `host.startRound`. */
  isChallengeSaidAloud: z.boolean().optional(),
  /**
   * Asks for the next round to be a duel: one seat from each of two teams,
   * drawn so every seat duels before any duels twice. Absent, everyone plays
   * it — a duel is asked for one round at a time, so the reveal hold never
   * opens one.
   */
  isDuel: z.boolean().optional(),
  type: z.literal('host.nextRound')
})

/**
 * Asks for another ready-made line in place of the hand's line at `at` (the
 * first by default) — the die beside it. The line it drops is not played.
 * Refused outside a challenge game.
 */
export const redealChallengeMessageSchema = z.object({
  at: challengeHandSlotSchema.optional(),
  type: z.literal('host.redealChallenge')
})

export const endGameMessageSchema = z.object({
  type: z.literal('host.endGame')
})

/**
 * Back to the lobby with the same players in the same seats and the scores at
 * zero. Distinct from `host.endGame` because keeping the room is the entire
 * point: making everyone re-scan is what ends an evening after one game.
 */
export const playAgainMessageSchema = z.object({
  type: z.literal('host.playAgain')
})

/**
 * From the final board of an evening raced to the finish, back to the table
 * with the scores and the pawns kept and no finish left to end it: a pawn
 * home stays home and the others walk on. Followed by `host.startRound`.
 */
export const keepPlayingMessageSchema = z.object({
  type: z.literal('host.keepPlaying')
})

/**
 * Back to the lobby from any phase of a game, a round in play included, with
 * the same seats, the scores at zero and nothing planned: the picker is what
 * the host came back for. Not `host.playAgain`, which keeps the evening and
 * is refused mid-round — a table that ticked the wrong games should not have
 * to play one round of them, or close the room, to choose again.
 */
export const changeGameMessageSchema = z.object({
  type: z.literal('host.changeGame')
})

export const removePlayerMessageSchema = z.object({
  playerId: playerIdSchema,
  type: z.literal('host.removePlayer')
})

/**
 * The room is gone and everyone is out, which is the one exit `host.endGame`
 * deliberately is not. Irreversible: the code stops resolving, so the players
 * who scanned it cannot come back to it even by reloading.
 */
export const closeRoomMessageSchema = z.object({
  type: z.literal('host.closeRoom')
})

/**
 * The room's screen let go: every wall is sent a fatal `wall_dismissed`, every
 * wall key the room handed out stops admitting one, and the console is the
 * speaker again. The token is not rotated: no wall paired by its key ever held
 * it.
 */
export const dismissWallMessageSchema = z.object({
  type: z.literal('host.dismissWall')
})

/**
 * Where the clip and the cues play. A wall that is not there when this
 * lands, or that leaves later, hands the sound to another wall or back to the
 * console, and takes it again when it comes back.
 */
export const chooseSpeakerMessageSchema = z.object({
  speaker: speakerSchema,
  type: z.literal('host.chooseSpeaker')
})

/** The level whichever screen is the speaker plays at, set from the console. */
export const setVolumeMessageSchema = z.object({
  type: z.literal('host.setVolume'),
  volume: roomVolumeSchema
})

/**
 * A sample played on the wall that is the speaker, from the lobby, so a
 * blocked or silent screen is found before the first round rather than
 * during it. A console that is the speaker plays its own and sends nothing.
 */
export const testSoundMessageSchema = z.object({
  type: z.literal('host.testSound'),
  url: soundCheckUrlSchema
})

/** Cuts the wall's sample short. */
export const stopSoundTestMessageSchema = z.object({
  type: z.literal('host.stopSoundTest')
})

/** The wall saying how the sample it was handed went. */
export const reportSoundCheckMessageSchema = z.object({
  checkId: z.number().int(),
  outcome: soundCheckOutcomeSchema,
  type: z.literal('speaker.reportSoundCheck')
})

/**
 * The console asking every wall to say which one it is: each shows its own
 * number, large, for a couple of seconds. An event rather than state — a wall
 * that reloads afterwards must not flash again.
 */
export const identifyWallsMessageSchema = z.object({
  type: z.literal('host.identifyWalls')
})

/**
 * A wall saying what shape it is — its viewport's width over its height —
 * once it is up and again when it turns or is resized, so the console can draw
 * it as the rectangle it is.
 */
export const reportWallShapeMessageSchema = z.object({
  aspect: z.number().min(WALL_ASPECT_RANGE.min).max(WALL_ASPECT_RANGE.max),
  type: z.literal('wall.reportShape')
})

/**
 * The speaker saying its clip is not sounding, or — `fault: null` — sounding
 * again. Sent by whichever screen plays the clip, console or wall, because the
 * wall that most often does is the screen the host is not looking at, and a
 * silent clip looks exactly like one that plays.
 */
export const reportClipMessageSchema = z.object({
  fault: clipFaultSchema.nullable(),
  roundId: roundIdSchema,
  type: z.literal('speaker.reportClip')
})

/**
 * The speaker saying the revealed clip played to its end, so the console
 * offers a replay rather than a pause that would steer silence. Sent by
 * whichever screen plays it, console or wall, and dropped from any other.
 */
export const clipEndedMessageSchema = z.object({
  roundId: roundIdSchema,
  type: z.literal('speaker.clipEnded')
})

/**
 * What a host socket may send. Splitting the union by role means a player
 * screen cannot even construct `host.judge` — the server still enforces it,
 * because a socket is whatever its owner makes it, but the client code gets the
 * rule for free.
 */
export const hostClientMessageSchema = z.discriminatedUnion('type', [
  helloMessageSchema,
  timePingMessageSchema,
  updateSettingsMessageSchema,
  setDecksMessageSchema,
  setOwnLinesMessageSchema,
  startRoundMessageSchema,
  judgeMessageSchema,
  revealMessageSchema,
  clearLockoutsMessageSchema,
  controlClipMessageSchema,
  pauseMessageSchema,
  holdRevealMessageSchema,
  addItemMessageSchema,
  setItemKeyMessageSchema,
  revealItemKeyMessageSchema,
  closeItemMessageSchema,
  collectSheetsMessageSchema,
  showItemMessageSchema,
  judgeGroupMessageSchema,
  nextCategoryMessageSchema,
  cancelStopMessageSchema,
  strikePetitBacRowMessageSchema,
  mergeThinkAlikeGroupsMessageSchema,
  splitThinkAlikeGroupMessageSchema,
  drawTeamsMessageSchema,
  renameTeamMessageSchema,
  recolourTeamMessageSchema,
  recolourSeatMessageSchema,
  moveSeatMessageSchema,
  adjustScoreMessageSchema,
  awardPlacesMessageSchema,
  awardTeamsMessageSchema,
  redealChallengeMessageSchema,
  nextRoundMessageSchema,
  endGameMessageSchema,
  playAgainMessageSchema,
  keepPlayingMessageSchema,
  changeGameMessageSchema,
  removePlayerMessageSchema,
  closeRoomMessageSchema,
  dismissWallMessageSchema,
  chooseSpeakerMessageSchema,
  setVolumeMessageSchema,
  reportClipMessageSchema,
  clipEndedMessageSchema,
  testSoundMessageSchema,
  stopSoundTestMessageSchema,
  identifyWallsMessageSchema,
  flagRoundMessageSchema
])

export const playerClientMessageSchema = z.discriminatedUnion('type', [
  helloMessageSchema,
  timePingMessageSchema,
  leaveMessageSchema,
  renameMessageSchema,
  chooseTeamMessageSchema,
  recolourOwnTeamMessageSchema,
  recolourOwnSeatMessageSchema,
  readyMessageSchema,
  chatMessageSchema,
  buzzMessageSchema,
  answerMessageSchema,
  stakeMessageSchema,
  leanMessageSchema,
  writeSlateLineMessageSchema,
  tickBlackSquareMessageSchema,
  writePetitBacLineMessageSchema,
  stopPetitBacMessageSchema,
  votePetitBacMessageSchema,
  finishPetitBacVoteMessageSchema,
  tapLightsMessageSchema,
  slidePuzzleMessageSchema,
  turnPuzzleMessageSchema,
  placePuzzleMessageSchema,
  shiftPuzzleMessageSchema,
  flipPairsMessageSchema,
  flagRoundMessageSchema
])

/**
 * A wall says who it is, keeps its clock, and reports a clip it cannot sound.
 * It never controls the room, nor answers.
 */
export const wallClientMessageSchema = z.discriminatedUnion('type', [
  helloMessageSchema,
  timePingMessageSchema,
  reportClipMessageSchema,
  clipEndedMessageSchema,
  reportSoundCheckMessageSchema,
  reportWallShapeMessageSchema
])

/** Everything the server's decoder accepts, before it knows which role sent it. */
export const clientMessageSchema = z.discriminatedUnion('type', [
  helloMessageSchema,
  timePingMessageSchema,
  leaveMessageSchema,
  renameMessageSchema,
  chooseTeamMessageSchema,
  recolourOwnTeamMessageSchema,
  recolourOwnSeatMessageSchema,
  readyMessageSchema,
  chatMessageSchema,
  buzzMessageSchema,
  answerMessageSchema,
  stakeMessageSchema,
  leanMessageSchema,
  writeSlateLineMessageSchema,
  tickBlackSquareMessageSchema,
  writePetitBacLineMessageSchema,
  stopPetitBacMessageSchema,
  votePetitBacMessageSchema,
  finishPetitBacVoteMessageSchema,
  tapLightsMessageSchema,
  slidePuzzleMessageSchema,
  turnPuzzleMessageSchema,
  placePuzzleMessageSchema,
  shiftPuzzleMessageSchema,
  flipPairsMessageSchema,
  updateSettingsMessageSchema,
  setDecksMessageSchema,
  setOwnLinesMessageSchema,
  startRoundMessageSchema,
  judgeMessageSchema,
  revealMessageSchema,
  clearLockoutsMessageSchema,
  controlClipMessageSchema,
  pauseMessageSchema,
  holdRevealMessageSchema,
  addItemMessageSchema,
  setItemKeyMessageSchema,
  revealItemKeyMessageSchema,
  closeItemMessageSchema,
  collectSheetsMessageSchema,
  showItemMessageSchema,
  judgeGroupMessageSchema,
  nextCategoryMessageSchema,
  cancelStopMessageSchema,
  strikePetitBacRowMessageSchema,
  mergeThinkAlikeGroupsMessageSchema,
  splitThinkAlikeGroupMessageSchema,
  drawTeamsMessageSchema,
  renameTeamMessageSchema,
  recolourTeamMessageSchema,
  recolourSeatMessageSchema,
  moveSeatMessageSchema,
  adjustScoreMessageSchema,
  awardPlacesMessageSchema,
  awardTeamsMessageSchema,
  redealChallengeMessageSchema,
  nextRoundMessageSchema,
  endGameMessageSchema,
  playAgainMessageSchema,
  keepPlayingMessageSchema,
  changeGameMessageSchema,
  removePlayerMessageSchema,
  closeRoomMessageSchema,
  dismissWallMessageSchema,
  chooseSpeakerMessageSchema,
  setVolumeMessageSchema,
  reportClipMessageSchema,
  clipEndedMessageSchema,
  testSoundMessageSchema,
  stopSoundTestMessageSchema,
  identifyWallsMessageSchema,
  reportSoundCheckMessageSchema,
  reportWallShapeMessageSchema,
  flagRoundMessageSchema
])

export type ConnectionRole = z.infer<typeof connectionRoleSchema>
export type HelloMessage = z.infer<typeof helloMessageSchema>
export type HostClientMessage = z.infer<typeof hostClientMessageSchema>
export type FlagRoundMessage = z.infer<typeof flagRoundMessageSchema>
export type PlayerClientMessage = z.infer<typeof playerClientMessageSchema>
export type WallClientMessage = z.infer<typeof wallClientMessageSchema>
export type ClientMessage = z.infer<typeof clientMessageSchema>
export type ClientMessageType = ClientMessage['type']
export type LeanAnswer = z.infer<typeof leanAnswerSchema>
export type ClipAction = z.infer<typeof controlClipMessageSchema>['action']
export type ScoreTarget = z.infer<typeof adjustScoreMessageSchema>['target']
export type ScoreChange = z.infer<typeof adjustScoreMessageSchema>['change']

/**
 * Kept next to the union it partitions: the server checks this before acting,
 * since nothing stops a player's socket from sending a host frame by hand.
 */
export const HOST_ONLY_MESSAGE_TYPES = new Set<ClientMessageType>([
  'host.updateSettings',
  'host.setDecks',
  'host.setOwnLines',
  'host.startRound',
  'host.judge',
  'host.reveal',
  'host.clearLockouts',
  'host.controlClip',
  'host.pause',
  'host.holdReveal',
  'host.addItem',
  'host.setItemKey',
  'host.revealItemKey',
  'host.closeItem',
  'host.collectSheets',
  'host.showItem',
  'host.judgeGroup',
  'host.nextCategory',
  'host.cancelStop',
  'host.strikeRow',
  'host.mergeGroups',
  'host.splitGroup',
  'host.drawTeams',
  'host.renameTeam',
  'host.recolourTeam',
  'host.recolourSeat',
  'host.moveSeat',
  'host.adjustScore',
  'host.awardPlaces',
  'host.awardTeams',
  'host.redealChallenge',
  'host.nextRound',
  'host.endGame',
  'host.playAgain',
  'host.keepPlaying',
  'host.changeGame',
  'host.removePlayer',
  'host.closeRoom',
  'host.dismissWall',
  'host.chooseSpeaker',
  'host.setVolume',
  'host.testSound',
  'host.stopSoundTest',
  'host.identifyWalls'
])

/**
 * The frames that move a round along from the floor, partitioned out for the
 * one gate that has to refuse both at once: a room whose console is gone is
 * frozen, and a freeze the floor can still fill in is not one. The seat frames
 * — `player.leave`, `player.rename` — are deliberately not here, because
 * leaving a room nobody is running is exactly what a player should still be
 * allowed to do.
 *
 * `slate.write` is not here either: a line on a sheet moves nothing along —
 * only the host closes an item — and refusing a save over a console's Wi-Fi blink
 * would lose an answer the player believes is kept. `petitbac.write` is not
 * here for the same reason: its clock is frozen with the room, and a word
 * kept is worth more than the seconds it was written in.
 */
export const FLOOR_MESSAGE_TYPES = new Set<ClientMessageType>([
  'player.buzz',
  'player.answer',
  'player.stake',
  'blacksquare.tick',
  'petitbac.stop',
  'petitbac.vote',
  'petitbac.doneVoting',
  'lights.tap',
  'puzzles.slide',
  'puzzles.turn',
  'puzzles.place',
  'puzzles.shift',
  'pairsbrawl.flip'
])
