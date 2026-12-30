import { Result } from '@adrienlcp/result'

import { type GeoPoint, placesOfTarget } from '@melee/protocol/atlas'
import type { ClipAction, LeanAnswer } from '@melee/protocol/client-message'
import type { CountryCode } from '@melee/protocol/country-code'
import type { ProtocolErrorCode } from '@melee/protocol/error-code'
import { locksOutOnMissIn, roundDurationMsOf } from '@melee/protocol/game'
import type { HigherLowerPicks } from '@melee/protocol/higher-lower'
import type { PlayerId, RoundId } from '@melee/protocol/identifiers'
import type { Calculation } from '@melee/protocol/make-number'
import type { StickMove } from '@melee/protocol/matchsticks'
import { PETIT_BAC_IN_FLIGHT_GRACE_MS } from '@melee/protocol/petit-bac'
import { pickedChoiceSaid } from '@melee/protocol/picked-choice'
import type { HostQuestion } from '@melee/protocol/question'
import {
  type ModeSettings,
  READY_HOLD_MS,
  type Stake
} from '@melee/protocol/room'
import type { Verdict } from '@melee/protocol/scoring'
import type { ColourHex } from '@melee/protocol/swatch'
import { TIMELINE_ORDER_SEPARATOR } from '@melee/protocol/timeline'
import type { HostTrack } from '@melee/protocol/track'

import {
  type CountryShape,
  distanceToCountryKm,
  greatCircleKm
} from '@melee/core/atlas/distance'
import { clipSpanFor } from '@melee/core/blindtest/clip-audio'
import {
  choiceVerdict,
  gradeGuess,
  NOTHING_BANKED,
  type TypedAttempt,
  whatTheRoomNames,
  withGuessBanked
} from '@melee/core/blindtest/typed-answer'
import { shuffled } from '@melee/core/helpers/random'
import { innerclockRoundDurationMs } from '@melee/core/innerclock/gap-pay'
import { applyMove } from '@melee/core/matchsticks/one-move'
import {
  answerInEveryLanguage,
  gradeQuizGuess
} from '@melee/core/quiz/question-answer'
import {
  drawFlipDelayMs,
  reflexRoundDurationMs
} from '@melee/core/reflex/flip-schedule'
import { REFLEX_PODIUM_SIZE } from '@melee/core/reflex/place-pay'
import { isFalseStart } from '@melee/core/reflex/reaction'
import { capabilitiesOf } from '@melee/core/room/game-capabilities'
import { endsTheEvening, playedPerEntry } from '@melee/core/room/next-game'
import { rewoundToFirstRow } from '@melee/core/room/running-order'
import {
  type BuzzRejection,
  findBuzzRejection,
  hasEligibleBuzzer
} from '@melee/core/round/buzz-eligibility'
import {
  hasJoinedAfterStart,
  isExpectedInRound
} from '@melee/core/round/round-roster'
import { isPerfectPay } from '@melee/core/scoring/perfect-pay'
import { clockedPay } from '@melee/core/scoring/speed-bonus'
import {
  isPerfectStake,
  stakedPay,
  stakePaidAs
} from '@melee/core/scoring/stake-share'
import {
  isFinal,
  isMiss,
  isPaidForSpeed,
  nothingScored,
  pointsFor,
  pointsForSimultaneousAnswer,
  verdictKindFor
} from '@melee/core/scoring/verdict'
import {
  countdownMsOf,
  countInMs as countInMsOf
} from '@melee/core/time/count-in'

import { playingSeatIds } from '@/domain/room/console-seat'
import type {
  AtlasNaming,
  AtlasRoundTarget,
  Participant,
  PlayerAttempts,
  Room,
  Round
} from '@/domain/room/room'
import { touch, updateSettings } from '@/domain/room/room-service'
import {
  bankRound,
  placeUnseatedSeats,
  resetTeamScores,
  standDownTeamsShortOfPlayers,
  toSeatBoards,
  toTeamViews
} from '@/domain/room/team-service'
import {
  doubledCellsOf,
  gradeSheetLine,
  keepSheetLine,
  payGuessingTeam,
  takeSpokenTurn
} from '@/domain/round/black-square-round'
import { takeDuel } from '@/domain/round/duels'
import { payEstimates } from '@/domain/round/estimate-round'
import {
  climbWhenEveryoneGuessed,
  clueWindowEndsAtElapsedMs,
  isFiveCluesSettled,
  judgeFiveCluesBuzz,
  leanFiveCluesLine,
  payFiveClues,
  takeBackFiveCluesPick,
  registerFiveCluesGuess,
  closeOpenClue
} from '@/domain/round/five-clues-round'
import { isHeldPick } from '@/domain/round/held-pick'
import { gradePicks } from '@/domain/round/higher-lower-round'
import { payInnerclockCounts } from '@/domain/round/innerclock-round'
import { lightsOpenPhaseMs, payLights } from '@/domain/round/lights-round'
import {
  checkLongestWord,
  gradeLongestWord
} from '@/domain/round/longest-word-round'
import {
  gradeCalculation,
  MAKE_NUMBER_IN_FLIGHT_GRACE_MS,
  valueOfCalculation,
  writtenCalculation
} from '@/domain/round/make-number-round'
import { gradeMove } from '@/domain/round/matchsticks-round'
import {
  isOnTheBallot,
  payBallotsWithTheRoom
} from '@/domain/round/most-likely-round'
import {
  checkWordTry,
  gradeWordTry,
  type IsWord
} from '@/domain/round/mystery-word-round'
import {
  pairsBrawlOpenPhaseMs,
  pairsBrawlSeatIds,
  payPairsBrawl
} from '@/domain/round/pairs-brawl-round'
import { settleEveryCategory } from '@/domain/round/petit-bac-round'
import {
  hasEverySeatCleared,
  payPuzzles,
  puzzlesOpenPhaseMs
} from '@/domain/round/puzzles-round'
import { noRefusals } from '@/domain/round/round-refusals'
import { payRushTakes, rushOpenPhaseMs } from '@/domain/round/rush-round'
import { gradeSize } from '@/domain/round/scale-round'
import { markEveryItem } from '@/domain/round/slate-round'
import { gradeColour, isColourShown } from '@/domain/round/swatch-round'
import { payThinkAlike } from '@/domain/round/think-alike-round'
import { gradeOrder } from '@/domain/round/timeline-round'
import { drawChoices } from '@/domain/round/track-pool'

export type VerdictRejection = Extract<
  ProtocolErrorCode,
  'invalid_message' | 'stale_round' | 'wrong_phase'
>

/**
 * What the judged round does next. A miss does not end it: the player sits out
 * and the round picks up where the buzz stopped it, which is why the caller has
 * to know whether to re-arm the round timer or let the reveal stand.
 */
export type VerdictOutcome = 'revealed' | 'resumed'

/**
 * The blind test's half of opening a round. The decoys are drawn here rather
 * than when the pool is built, because a round is the only moment the answer is
 * known and choice mode needs three neighbours of exactly it.
 */
export const blindtestContent = ({
  clipId,
  room,
  track
}: {
  clipId: string
  room: Room
  track: HostTrack
}): Round['content'] => {
  const drawn = isDrawnOnCandidates(room.settings.mode)
    ? drawChoices({ room, track })
    : null

  return {
    choices: drawn?.choices ?? [],
    clip: clipSpanFor(
      room.settings.game?.kind === 'blindtest'
        ? room.settings.game.clipWindowMs
        : null
    ),
    clipId,
    correctChoiceIndex: drawn?.correctIndex ?? null,
    kind: 'blindtest',
    playback: { hasEnded: false, isPaused: false, restarts: 0 },
    track
  }
}

/**
 * The quiz's half of the same job, and the easier one: the decoys were authored
 * with the question rather than drawn from what else the room might be playing.
 * A blind test can borrow three neighbours from its pool and they are all
 * plausible; "1789" is not a plausible wrong answer to which river runs through
 * Paris.
 */
export const quizContent = ({
  question,
  room
}: {
  question: HostQuestion
  room: Room
}): Round['content'] => {
  const choices = isDrawnOnCandidates(room.settings.mode)
    ? shuffled([question.answer, ...question.decoys])
    : []

  return {
    choices,
    correctChoiceIndex:
      choices.length === 0 ? null : choices.indexOf(question.answer),
    kind: 'quiz',
    question
  }
}

/** A `staked` round draws its four as a `choice` one does, for the seats that take them. */
export const isDrawnOnCandidates = (mode: ModeSettings): boolean =>
  mode.kind === 'choice' || mode.kind === 'staked'

/**
 * The duo of a `staked` round: the answer and one decoy drawn among the
 * other three, in the order the four stand so the pair says nothing of which.
 */
export const drawnDuo = ({
  content,
  mode
}: {
  content: Round['content']
  mode: ModeSettings
}): number[] => {
  const drawn =
    content.kind === 'blindtest' || content.kind === 'quiz'
      ? content
      : content.kind === 'atlas'
        ? content.naming
        : null

  if (
    mode.kind !== 'staked' ||
    drawn === null ||
    drawn.correctChoiceIndex === null
  ) {
    return []
  }

  const correct = drawn.correctChoiceIndex
  const [decoy] = shuffled(
    Array.from({ length: drawn.choices.length }, (_, index) => index).filter(
      (index) => index !== correct
    )
  )

  return decoy === undefined ? [] : [correct, decoy].toSorted((a, b) => a - b)
}

/**
 * How long a buzz holds the floor. Read from the room rather than the round on
 * purpose: moving the window decides the next floor, not the next round, and
 * that is what a host lengthening it after a rushed answer means. Only when the
 * room has since left the buzzer mode does the round's own copy answer, because
 * a buzzer round still has floors to grant.
 */
const floorWindowMs = ({ room, round }: { room: Room; round: Round }) => {
  const mode =
    room.settings.mode.kind === 'buzzer' ? room.settings.mode : round.mode

  return mode.kind === 'buzzer' ? mode.answerWindowMs : null
}

/** How long the countdown phase lasts: the room's count, and its lead. */
export const countInMs = (room: Room): number =>
  countInMsOf(room.settings.countdownMs)

/**
 * The count of the round on screen. Read off the games opened so far, this
 * round's among them, so nothing more is kept on a round.
 */
export const roundCountdownMs = (room: Room): number =>
  countdownMsOf({
    countdownMs: room.settings.countdownMs,
    isFirstOfItsGame:
      room.openedEntries.filter(({ kind }) => kind === room.round?.content.kind)
        .length <= 1
  })

/**
 * How long the round about to open counts in. A game's first round counts
 * longer than `countInMs`, which the holds are cut on: the wait for the next
 * round stays what it was, and the longer count comes after it.
 */
export const nextCountInMs = (room: Room): number =>
  countInMsOf(
    countdownMsOf({
      countdownMs: room.settings.countdownMs,
      isFirstOfItsGame: room.openedEntries.every(
        ({ kind }) => kind !== room.settings.game?.kind
      )
    })
  )

export const openRound = ({
  content,
  id,
  now,
  room,
  startsAt = now + nextCountInMs(room)
}: {
  content: Round['content']
  id: RoundId
  now: number
  room: Room
  /**
   * When the clip starts. A round opened by the hold lands on the instant the
   * hold promised, so its countdown is the hold's last seconds rather than
   * three more on top of them.
   */
  startsAt?: number
}): Round => {
  bankRound(room)

  if (room.phase === 'lobby') {
    standDownTeamsShortOfPlayers(room)
  }

  placeUnseatedSeats(room)

  clearReady(room)
  room.openingRefusedFor = null

  const duel = takeDuel(room)

  if (content.kind === 'blacksquare') {
    content.spoken = takeSpokenTurn({ content, room })
  }

  const round: Round = {
    activeBuzz: null,
    advancesAt: null,
    attempts: [],
    awards: [],
    content,
    dealtIds: [],
    duel,
    duoChoiceIndexes: drawnDuo({ content, mode: room.settings.mode }),
    durationMs: roundDurationMsOf(room.settings.game),
    elapsedMs: 0,
    heldSince: null,
    id,
    // A final board holds no round, and an evening played on past it counts
    // on from the rounds it banked.
    index: (room.round?.index ?? room.paidRounds.length) + 1,
    isHoldWaived: false,
    isPaused: false,
    isReadyHold: false,
    isRevealLogged: false,
    lateSeatIds: new Set(),
    leans: new Map(),
    lineUpAt: room.settings.lineUpAt,
    lockedOutPlayerIds: new Set(),
    mode: room.settings.mode,
    openedWithPlayerIds: null,
    paysForSpeed: room.settings.paysForSpeed,
    refusals: noRefusals(),
    revealed: false,
    reviewFlags: new Set(),
    runningSince: null,
    settingHoldEndsAt: null,
    stakes: new Map(),
    startsAt,
    teamAwards: []
  }

  room.round = round
  room.phase = 'countdown'

  if (room.settings.game !== null) {
    room.openedEntries.push(room.settings.game)
  }
  touch(room, now)

  return round
}

/** `false` when the countdown fired for a round that has already been left behind. */
export const startRoundClock = ({
  now,
  room,
  roundId
}: {
  now: number
  room: Room
  roundId: RoundId
}): boolean => {
  if (room.round === null || room.round.id !== roundId) {
    return false
  }

  if (room.phase !== 'countdown') {
    return false
  }

  room.phase = 'playing'
  room.round.openedWithPlayerIds = rosterOf(room, room.round)
  room.round.runningSince = now
  touch(room, now)

  return true
}

/**
 * Below this a seat that arrives only watches: an answer form that leaves
 * while its question is being read is worse than none.
 */
const LATE_ANSWER_MIN_LEFT_MS = 5_000

/**
 * Lets a seat that arrived while the round plays answer it with the time left.
 * Never in a duel, on a round held by a buzzer, nor on a flash, whose one
 * second of sound is over. A seat let in stays in: its screen reloading in the
 * last seconds does not cost it the answer it sent.
 */
export const admitLateSeat = ({
  now,
  playerId,
  room
}: {
  now: number
  playerId: PlayerId
  room: Room
}): void => {
  const round = room.round

  if (round === null || room.phase !== 'playing') {
    return
  }

  const { content, duel, lateSeatIds, mode, openedWithPlayerIds } = round
  const remaining = remainingRoundMs(room, now)
  const isLate = hasJoinedAfterStart({ openedWithPlayerIds, playerId })
  const isFlash = content.kind === 'blindtest' && content.clip.windowMs !== null

  if (
    isLate &&
    duel === null &&
    mode.kind !== 'buzzer' &&
    mode.kind !== 'spoken' &&
    !isFlash &&
    capabilitiesOf(content.kind).takesLateAnswers &&
    (remaining === null || remaining >= LATE_ANSWER_MIN_LEFT_MS)
  ) {
    lateSeatIds.add(playerId)
  }
}

/**
 * Counts a late seat that answered, or left a draft the close takes, among the
 * round's own: paid, ranked and drawn on the reveal. One that did neither is
 * nobody the round missed an answer from, and costs its team nothing.
 */
const stampLateAnswers = (room: Room, round: Round): void => {
  const { attempts, lateSeatIds, leans, openedWithPlayerIds } = round
  const answered = [...lateSeatIds].filter(
    (seatId) =>
      room.players.has(seatId) &&
      (leans.has(seatId) ||
        attempts.some(({ playerId }) => playerId === seatId))
  )

  if (openedWithPlayerIds !== null && answered.length > 0) {
    round.openedWithPlayerIds = new Set([...openedWithPlayerIds, ...answered])
  }
}

/** A duel is played by its two seats still in the room; the others watch it. */
const rosterOf = (room: Room, round: Round): Round['openedWithPlayerIds'] => {
  if (round.content.kind === 'slate') {
    return null
  }

  if (round.duel !== null) {
    return new Set(
      round.duel.seatIds.filter((seatId) => room.players.has(seatId))
    )
  }

  // A pairs board holds the duel or the wave whose turn it is; the others
  // watch it, as a duel's room does.
  const onTheBoard = pairsBrawlSeatIds(round)

  if (onTheBoard !== null) {
    return new Set([...onTheBoard].filter((seatId) => room.players.has(seatId)))
  }

  return playingSeatIds(room)
}

export const registerBuzz = ({
  now,
  playerId,
  room,
  roundId
}: {
  now: number
  playerId: PlayerId
  room: Room
  roundId: RoundId
}): Result<void, BuzzRejection> => {
  const round = room.round

  if (round === null) {
    return Result.failure('wrong_phase')
  }

  // A socket is whatever its owner makes it, and a player's screen showing
  // four choices can still send a buzz by hand. A challenge is buzzer-moded
  // because its host judges it, and it is played at the table, not on a buzzer.
  if (round.mode.kind !== 'buzzer' || round.content.kind === 'challenge') {
    return Result.failure('wrong_phase')
  }

  const rejection = findBuzzRejection({
    claimedRoundId: roundId,
    currentRoundId: round.id,
    hasActiveBuzz: round.activeBuzz !== null,
    isLockedOut: round.lockedOutPlayerIds.has(playerId),
    phase: room.phase
  })

  if (rejection !== null) {
    return Result.failure(rejection)
  }

  if (
    hasJoinedAfterStart({
      openedWithPlayerIds: round.openedWithPlayerIds,
      playerId
    })
  ) {
    return Result.failure('joined_mid_round')
  }

  const window = floorWindowMs({ room, round })

  round.activeBuzz = {
    atServerTime: now,
    expiresAt: window === null ? null : now + window,
    frozenWithMsLeft: null,
    playerId
  }
  room.phase = 'buzzed'
  pauseRoundClock(round, now)
  touch(room, now)

  return Result.success()
}

/**
 * The floor ran out. It is the same outcome as answering wrong on purpose:
 * taking the floor and saying nothing is what it cost everyone else, and a pass
 * with no lockout would let the same player take it straight back.
 */
export const timeOutBuzz = ({
  now,
  room,
  roundId
}: {
  now: number
  room: Room
  roundId: RoundId
}): VerdictOutcome | null => {
  const buzzer = room.round?.activeBuzz?.playerId

  if (room.phase !== 'buzzed' || room.round?.id !== roundId) {
    return null
  }

  if (buzzer === undefined) {
    return null
  }

  const judged = applyVerdict({
    now,
    playerId: buzzer,
    room,
    roundId,
    verdict: nothingScored(room.round.content.kind)
  })

  return judged.status === 'success' ? judged.data : null
}

/**
 * Everyone who was sat out is back in. The blind test never needs it — its
 * round is a clip that runs out — but a host running a charade has no such
 * clock, and a table where the quickest players have all missed is a round
 * nobody left can win.
 */
export const clearLockouts = ({
  now,
  room,
  roundId
}: {
  now: number
  room: Room
  roundId: RoundId
}): Result<void, VerdictRejection> => {
  const round = room.round

  if (round === null) {
    return Result.failure('wrong_phase')
  }

  if (round.id !== roundId) {
    return Result.failure('stale_round')
  }

  if (round.revealed) {
    return Result.failure('wrong_phase')
  }

  round.lockedOutPlayerIds.clear()
  touch(room, now)

  return Result.success()
}

/**
 * The host's hand on the clip under the reveal. Only there: while the round
 * runs, the clip is the round's clock, and a pause would be the host's own.
 */
export const controlClip = ({
  action,
  now,
  room,
  roundId
}: {
  action: ClipAction
  now: number
  room: Room
  roundId: RoundId
}): Result<void, VerdictRejection> => {
  const round = room.round

  if (round === null || round.content.kind !== 'blindtest') {
    return Result.failure('wrong_phase')
  }

  if (round.id !== roundId) {
    return Result.failure('stale_round')
  }

  if (!round.revealed) {
    return Result.failure('wrong_phase')
  }

  const { playback } = round.content

  // A press sent as the clip ran out steers nothing: only a replay moves it.
  if (playback.hasEnded && action !== 'restart') {
    return Result.success()
  }

  round.content.playback =
    action === 'restart'
      ? { hasEnded: false, isPaused: false, restarts: playback.restarts + 1 }
      : { ...playback, isPaused: action === 'pause' }
  // Replaying the clip holds the table on it: the next round waits for the
  // host's press. A pause only quiets the room, so the table's ready still counts.
  if (action === 'restart') {
    waiveHolds(round)
  }
  touch(room, now)

  return Result.success()
}

/**
 * The speaker heard the revealed clip out. Whether it changed anything, so a
 * repeat or a report from a round already gone publishes nothing.
 */
export const markClipEnded = ({
  now,
  room,
  roundId
}: {
  now: number
  room: Room
  roundId: RoundId
}): boolean => {
  const round = room.round

  if (
    round?.id !== roundId ||
    round.content.kind !== 'blindtest' ||
    !round.revealed ||
    round.content.playback.hasEnded
  ) {
    return false
  }

  round.content.playback = {
    ...round.content.playback,
    hasEnded: true,
    isPaused: false
  }
  touch(room, now)

  return true
}

export type AnswerRejection = Extract<
  ProtocolErrorCode,
  | 'already_buzzed'
  | 'colour_still_shown'
  | 'invalid_calculation'
  | 'invalid_message'
  | 'joined_mid_round'
  | 'letter_not_in_draw'
  | 'not_in_dictionary'
  | 'not_one_word'
  | 'not_your_turn'
  | 'player_locked_out'
  | 'stale_round'
  | 'wrong_first_letter'
  | 'wrong_length'
  | 'wrong_phase'
>

/**
 * Why this seat may not answer, and `null` when it may: it sat down too late
 * for the round, or the round is a duel it was not drawn for.
 */
const answerRefusal = ({
  playerId,
  round
}: {
  playerId: PlayerId
  round: Round
}): AnswerRejection | null => {
  if (
    round.lateSeatIds.has(playerId) ||
    !hasJoinedAfterStart({
      openedWithPlayerIds: round.openedWithPlayerIds,
      playerId
    })
  ) {
    return null
  }

  return round.duel === null ? 'joined_mid_round' : 'not_your_turn'
}

/**
 * The open simultaneous round a seat may answer or lean on, or why not: every
 * check both frames share, so a lean is refused exactly where an answer is.
 */
const answerableRound = ({
  now,
  playerId,
  room,
  roundId
}: {
  now: number
  playerId: PlayerId
  room: Room
  roundId: RoundId
}): Result<Round, AnswerRejection> => {
  const round = room.round

  if (round === null || room.phase !== 'playing') {
    return Result.failure('wrong_phase')
  }

  if (round.id !== roundId) {
    return Result.failure('stale_round')
  }

  // A spoken round is answered aloud and ticked by its keeper, never typed.
  if (round.mode.kind === 'buzzer' || round.mode.kind === 'spoken') {
    return Result.failure('invalid_message')
  }

  const refusal = answerRefusal({ playerId, round })

  if (refusal !== null) {
    return Result.failure(refusal)
  }

  if (round.content.kind === 'swatch' && isColourShown({ now, round })) {
    return Result.failure('colour_still_shown')
  }

  return Result.success(round)
}

/** What the reveal draws of an answer, kept on the game's own content. */
const keepAnswer = ({
  attempt,
  playerId,
  round
}: {
  attempt: Attempt
  playerId: PlayerId
  round: Round
}): void => {
  if (round.content.kind === 'atlas' && attempt.kind === 'point') {
    round.content.placements.push({ playerId, point: attempt.point })
  }

  if (round.content.kind === 'swatch' && attempt.kind === 'colour') {
    round.content.sent.push({ colour: attempt.colour, playerId })
  }

  if (round.content.kind === 'scale' && attempt.kind === 'size') {
    round.content.sent.push({ playerId, ratio: attempt.ratio })
  }

  if (round.content.kind === 'mostlikely' && attempt.kind === 'seat') {
    round.content.ballots.push({ playerId, seatId: attempt.playerId })
  }

  if (round.content.kind === 'estimate' && attempt.kind === 'number') {
    round.content.guesses.push({ guess: attempt.guess, playerId })
  }

  if (round.content.kind === 'thinkalike' && attempt.kind === 'match') {
    round.content.answers.push({ playerId, text: attempt.answer })
  }

  if (round.content.kind === 'higherlower' && attempt.kind === 'pairs') {
    round.content.sheets.push({ picks: attempt.picks, playerId })
  }

  if (round.content.kind === 'mysteryword' && attempt.kind === 'word') {
    round.content.tries.set(playerId, [
      ...(round.content.tries.get(playerId) ?? []),
      attempt.guess
    ])
  }

  if (round.content.kind === 'longestword' && attempt.kind === 'letters') {
    round.content.words.set(playerId, [
      ...(round.content.words.get(playerId) ?? []),
      attempt.guess
    ])
  }

  if (round.content.kind === 'makenumber' && attempt.kind === 'calculation') {
    const value = valueOfCalculation({
      content: round.content,
      steps: attempt.steps
    })

    if (value !== null) {
      round.content.calculations.set(playerId, [
        ...(round.content.calculations.get(playerId) ?? []),
        { steps: attempt.steps, value }
      ])
    }
  }

  if (round.content.kind === 'matchsticks' && attempt.kind === 'move') {
    round.content.moves.push({
      glyphs: applyMove({
        glyphs: round.content.puzzle.glyphs,
        move: attempt.move
      }),
      move: attempt.move,
      playerId
    })
  }
}

/**
 * Saves what a seat's screen holds and has not sent — see `player.lean`. A
 * seat that has answered has nothing left to lean on: its answer stands —
 * save a longest word's or a calculation's, which a better draft may still
 * beat.
 */
export const registerLean = ({
  attempt,
  isWord,
  now,
  playerId,
  room,
  roundId,
  shapeOf
}: {
  attempt: LeanAnswer | null
  /** Whether a longest word's draft is a word, read from the dictionary the server holds. */
  isWord: IsWord
  now: number
  playerId: PlayerId
  room: Room
  roundId: RoundId
  shapeOf: ShapeOf
}): Result<void, AnswerRejection> => {
  const open = answerableRound({ now, playerId, room, roundId })

  if (open.status === 'failure') {
    return open
  }

  const round = open.data

  if (round.content.kind === 'makenumber') {
    return leanCalculation({
      attempt,
      content: round.content,
      now,
      playerId,
      room,
      round
    })
  }

  if (round.content.kind === 'longestword') {
    return leanWord({
      attempt,
      content: round.content,
      isWord,
      now,
      playerId,
      room,
      round
    })
  }

  if (round.content.kind === 'fiveclues') {
    return leanFiveCluesLine({ attempt, now, playerId, room, round })
  }

  if (
    attempt !== null &&
    stakedAttempt({ attempt, playerId, round }) === null
  ) {
    return Result.failure('invalid_message')
  }

  const held = round.attempts.find((entry) => entry.playerId === playerId)

  // A typed line or a mystery word leans between two tries, as a last one.
  if (held !== undefined && (!takesRetries(round.mode) || isDone(held))) {
    return Result.failure('already_buzzed')
  }

  if (attempt === null) {
    // A mystery word's row erased keeps the last word it spelled: only a try
    // sent takes it back.
    if (round.content.kind !== 'mysteryword') {
      round.leans.delete(playerId)
    }

    touch(room, now)

    return Result.success()
  }

  const accepted = acceptedTry({ attempt, isWord, round })

  // A full row that is not a word of the dictionary is a draft, never sent:
  // the last word the row spelled stands, and it is refused nothing.
  if (accepted.status === 'failure') {
    touch(room, now)

    return Result.success()
  }

  const graded = grade({ attempt: accepted.data, held, round, shapeOf })

  if (graded === null || !isLeanAnswer(accepted.data)) {
    return Result.failure('invalid_message')
  }

  round.leans.set(playerId, { attempt: accepted.data, graded })
  touch(room, now)

  return Result.success()
}

const isLeanAnswer = (attempt: Attempt): attempt is LeanAnswer =>
  attempt.kind !== 'choice' && attempt.kind !== 'seat'

/**
 * The longest word a longest-word row has spelled since the seat last sent
 * one. A tile laid after it, a shorter word on the way back or the row erased
 * leaves it standing: the player found it, and the clock ran out before the
 * press. A draft that is not a word is read for the word it was laid from,
 * because a screen writes its row on a throttle and the word itself may never
 * have been sent.
 */
const leanWord = ({
  attempt,
  content,
  isWord,
  now,
  playerId,
  room,
  round
}: {
  attempt: LeanAnswer | null
  content: Extract<Round['content'], { kind: 'longestword' }>
  isWord: IsWord
  now: number
  playerId: PlayerId
  room: Room
  round: Round
}): Result<void, AnswerRejection> => {
  if (attempt !== null && attempt.kind !== 'letters') {
    return Result.failure('invalid_message')
  }

  const held = round.attempts.find((entry) => entry.playerId === playerId)
  const word =
    attempt === null || (held !== undefined && isDone(held))
      ? null
      : longestWordLaidIn({ content, isWord, typed: attempt.guess })
  const kept = round.leans.get(playerId)?.graded.said ?? ''

  if (word !== null && word.length >= kept.length) {
    round.leans.set(playerId, {
      attempt: { guess: word, kind: 'letters' },
      graded: {
        said: word,
        verdict: gradeLongestWord({ content, held: null, word })
      }
    })
  }

  touch(room, now)

  return Result.success()
}

/** The row itself when it is a word, or the longest word its tiles were laid through. */
const longestWordLaidIn = ({
  content,
  isWord,
  typed
}: {
  content: Extract<Round['content'], { kind: 'longestword' }>
  isWord: IsWord
  typed: string
}): string | null => {
  for (let length = typed.length; length > 0; length--) {
    const checked = checkLongestWord({
      content,
      isWord,
      typed: typed.slice(0, length)
    })

    if (checked.status === 'accepted') {
      return checked.word
    }
  }

  return null
}

/**
 * The calculation of a make-the-number rack's made tile nearest the target,
 * kept while the seat holds no exact hit. The nearest the rack made stands
 * once undone or merged away, until the seat sends one. A screen cannot build
 * an invalid step, so one that arrives is a forged frame and refused.
 */
const leanCalculation = ({
  attempt,
  content,
  now,
  playerId,
  room,
  round
}: {
  attempt: LeanAnswer | null
  content: Extract<Round['content'], { kind: 'makenumber' }>
  now: number
  playerId: PlayerId
  room: Room
  round: Round
}): Result<void, AnswerRejection> => {
  if (attempt !== null && attempt.kind !== 'calculation') {
    return Result.failure('invalid_message')
  }

  const held = round.attempts.find((entry) => entry.playerId === playerId)

  touch(room, now)

  if (attempt === null || (held !== undefined && isDone(held))) {
    return Result.success()
  }

  const value = valueOfCalculation({ content, steps: attempt.steps })

  if (value === null) {
    return Result.failure('invalid_calculation')
  }

  const verdict = gradeCalculation({ content, held: null, value })
  const kept = round.leans.get(playerId)?.graded.verdict ?? null

  if (raisesVerdict({ after: verdict, before: kept })) {
    round.leans.set(playerId, {
      attempt,
      graded: {
        said: writtenCalculation({
          steps: attempt.steps,
          tiles: content.tiles
        }),
        verdict
      }
    })
  }

  return Result.success()
}

/**
 * Every seat still in the room that leaned and never sent is given its last
 * lean as its answer, as the round closes. A sent answer is never replaced,
 * save a longest word's by a longer draft and a calculation's by a nearer
 * one: the seat sends as often as it likes, and what is left on its screen
 * is one more, never sent.
 */
const takeUnsentLeans = (room: Room, now: number): void => {
  const round = room.round

  if (round === null) {
    return
  }

  for (const [playerId, { attempt, graded }] of round.leans) {
    const held = round.attempts.find((entry) => entry.playerId === playerId)

    if (!room.players.has(playerId)) {
      continue
    }

    if (held === undefined) {
      bank({ graded, held, isUnsent: true, now, playerId, round })
      keepBlackSquareLine({ attempt, before: null, graded, playerId, round })
      keepAnswer({ attempt, playerId, round })

      continue
    }

    if (
      takesRetries(round.mode) &&
      raisesVerdict({ after: graded.verdict, before: held.verdict })
    ) {
      const before = held.verdict

      bank({ graded, held, isUnsent: true, now, playerId, round })
      held.isUnsent = true
      keepBlackSquareLine({ attempt, before, graded, playerId, round })
      keepAnswer({ attempt, playerId, round })
    }
  }
}

/**
 * A simultaneous round's answer. Unlike a buzz it neither pauses the clip nor
 * claims the floor: everyone answers over the same music, and the round ends
 * when the last of them has or when the clip runs out.
 *
 * A pick among candidates may be changed until then. `already_buzzed` is the
 * code for a second answer from the same player in every other mode —
 * borrowed rather than invented because it says exactly the right thing, "you
 * have had your go".
 */
export const registerAnswer = ({
  attempt: asSent,
  isWord,
  now,
  playerId,
  room,
  roundId,
  shapeOf
}: {
  attempt: Attempt | PickTakenBack
  /** Whether a word game's line is a word, read from the dictionary the server holds. */
  isWord: IsWord
  now: number
  playerId: PlayerId
  room: Room
  roundId: RoundId
  /** Where a map round's marker is measured, read from the atlas the server holds. */
  shapeOf: ShapeOf
}): Result<void, AnswerRejection> => {
  const open = answerableRound({ now, playerId, room, roundId })

  if (open.status === 'failure') {
    return open
  }

  const round = open.data

  if (asSent.kind === 'takenBack') {
    return takeBackFiveCluesPick({ now, playerId, room, round })
  }

  const sent = stakedAttempt({ attempt: asSent, playerId, round })

  if (sent === null) {
    return Result.failure('invalid_message')
  }

  // One guess a clue, a pick held until the clue closes, paid by the clue it
  // found on, so none of the shared retries and banking below applies.
  if (round.content.kind === 'fiveclues') {
    return sent.kind === 'choice' || sent.kind === 'typed'
      ? registerFiveCluesGuess({ guess: sent, now, playerId, room, round })
      : Result.failure('invalid_message')
  }

  if (
    sent.kind === 'seat' &&
    !isOnTheBallot({ round, seatId: sent.playerId })
  ) {
    return Result.failure('invalid_message')
  }

  const held = round.attempts.find((entry) => entry.playerId === playerId)

  if (
    held !== undefined &&
    sent.kind === 'choice' &&
    isHeldPick({ attempts: held, round })
  ) {
    return changePick({ held, now, pick: sent, room, round, shapeOf })
  }

  // Typing is open until the clip runs out, and closes only once there is
  // nothing left to win; every other answer sent is final.
  if (held !== undefined && (!takesRetries(round.mode) || isDone(held))) {
    return Result.failure('already_buzzed')
  }

  const accepted = acceptedTry({ attempt: sent, isWord, round })

  if (accepted.status === 'failure') {
    return accepted
  }

  const attempt = accepted.data
  const graded = grade({ attempt, held, round, shapeOf })

  if (graded === null) {
    return Result.failure('invalid_message')
  }

  const heldBefore = held?.verdict ?? null

  bank({ graded, held, isUnsent: false, now, playerId, round })
  keepBlackSquareLine({ attempt, before: heldBefore, graded, playerId, round })
  keepAnswer({ attempt, playerId, round })
  // The line the lean held is the one just sent: what the field holds next
  // leans again, graded after this try.
  round.leans.delete(playerId)
  touch(room, now)

  return Result.success()
}

/**
 * Another candidate in the place of the one a seat held, timed as it lands so
 * a second thought costs its share of the clock. Nothing says which was right
 * before the reveal, so changing is no retry. Rewritten in place: the room
 * sees no trace of the change. The same candidate again changes nothing, its
 * time included.
 */
const changePick = ({
  held,
  now,
  pick,
  room,
  round,
  shapeOf
}: {
  held: PlayerAttempts
  now: number
  pick: Extract<Attempt, { kind: 'choice' }>
  room: Room
  round: Round
  shapeOf: ShapeOf
}): Result<void, AnswerRejection> => {
  const graded = grade({ attempt: pick, held: undefined, round, shapeOf })

  if (graded === null) {
    return Result.failure('invalid_message')
  }

  if (graded.said === (held.landed.at(-1) ?? held.lastMiss)) {
    return Result.success()
  }

  const isRight = pointsFor(graded.verdict) > 0

  held.landed = isRight ? [graded.said] : []
  held.lastMiss = isRight ? null : graded.said
  held.scoredAfterMs = isRight ? elapsedRoundMs(round, now) : null
  held.verdict = graded.verdict
  touch(room, now)

  return Result.success()
}

const isDone = (attempts: PlayerAttempts): boolean => isFinal(attempts.verdict)

/**
 * A seat's stake in a `staked` round, taken once while the round is open and
 * refused like an answer. Who staked what is public as it lands: it names no
 * candidate.
 */
export const registerStake = ({
  now,
  playerId,
  room,
  roundId,
  stake
}: {
  now: number
  playerId: PlayerId
  room: Room
  roundId: RoundId
  stake: Stake
}): Result<void, AnswerRejection> => {
  const open = answerableRound({ now, playerId, room, roundId })

  if (open.status === 'failure') {
    return open
  }

  const round = open.data

  if (round.mode.kind !== 'staked') {
    return Result.failure('invalid_message')
  }

  // Final: a seat that read four candidates never moves to cash.
  if (round.stakes.has(playerId)) {
    return Result.failure('already_buzzed')
  }

  round.stakes.set(playerId, stake)
  touch(room, now)

  return Result.success()
}

/**
 * An answer as its seat's stake allows it, or `null` for one the stake does
 * not: a line for cash, a pick for the duo or the square, nothing before a
 * stake. A duo pick says its place among the two the seat holds, moved here
 * to its place among the four. Every other mode's answer passes as sent.
 */
const stakedAttempt = <T extends Attempt>({
  attempt,
  playerId,
  round
}: {
  attempt: T
  playerId: PlayerId
  round: Round
}): T | Attempt | null => {
  if (round.mode.kind !== 'staked') {
    return attempt
  }

  const stake = round.stakes.get(playerId)

  if (stake === 'cash') {
    return attempt.kind === 'typed' ? attempt : null
  }

  if (stake === undefined || attempt.kind !== 'choice') {
    return null
  }

  if (stake === 'square') {
    return attempt
  }

  const choiceIndex = round.duoChoiceIndexes[attempt.choiceIndex]

  return choiceIndex === undefined ? null : { choiceIndex, kind: 'choice' }
}

/** The black-square line that banked cells, written on the seat's sheet for the reveal. */
const keepBlackSquareLine = ({
  attempt,
  before,
  graded,
  playerId,
  round
}: {
  attempt: Attempt
  before: Verdict | null
  graded: { said: string; verdict: Verdict }
  playerId: PlayerId
  round: Round
}): void => {
  if (
    round.content.kind === 'blacksquare' &&
    attempt.kind === 'typed' &&
    graded.verdict.kind === 'cells'
  ) {
    keepSheetLine({
      after: graded.verdict,
      before,
      content: round.content,
      line: attempt.guess,
      playerId
    })
  }
}

/**
 * The modes a seat sends more than once in: typing until both halves land, a
 * word until it is found or six tries are spent, words from a draw until one
 * is as long as the draw's longest, calculations until one makes the target.
 */
const takesRetries = (mode: ModeSettings): boolean =>
  mode.kind === 'typed' ||
  mode.kind === 'word' ||
  mode.kind === 'letters' ||
  mode.kind === 'calculation'

/**
 * A word game's line folded and checked, or a calculation checked against the
 * tiles, or why it is refused — a refusal costs nothing, so it is answered
 * before anything is banked. Every other answer passes as sent.
 */
const acceptedTry = ({
  attempt,
  isWord,
  round
}: {
  attempt: Attempt
  isWord: IsWord
  round: Round
}): Result<Attempt, AnswerRejection> => {
  if (attempt.kind === 'calculation' && round.content.kind === 'makenumber') {
    return valueOfCalculation({
      content: round.content,
      steps: attempt.steps
    }) === null
      ? Result.failure('invalid_calculation')
      : Result.success(attempt)
  }

  if (attempt.kind === 'letters' && round.content.kind === 'longestword') {
    const checked = checkLongestWord({
      content: round.content,
      isWord,
      typed: attempt.guess
    })

    return checked.status === 'refused'
      ? Result.failure(checked.reason)
      : Result.success({ guess: checked.word, kind: 'letters' })
  }

  if (attempt.kind !== 'word' || round.content.kind !== 'mysteryword') {
    return Result.success(attempt)
  }

  const checked = checkWordTry({
    content: round.content,
    isWord,
    typed: attempt.guess
  })

  return checked.status === 'refused'
    ? Result.failure(checked.reason)
    : Result.success({ guess: checked.word, kind: 'word' })
}

/**
 * Whether what a seat now holds is better than what it held. A longest word
 * raises it by being longer, three letters included, and a calculation by
 * landing nearer the target, ten away or more included, so the seat's answer
 * is the one kept and timed even before it pays; everything else by what it
 * is worth.
 */
const raisesVerdict = ({
  after,
  before
}: {
  after: Verdict
  before: Verdict | null
}): boolean => {
  if (after.kind === 'letters') {
    return before?.kind !== 'letters' || after.length > before.length
  }

  if (after.kind === 'calculation') {
    return before?.kind !== 'calculation' || after.distance < before.distance
  }

  return pointsFor(after) > (before === null ? 0 : pointsFor(before))
}

/** The verdicts paid on one answer, the seat's best, timed when that answer was sent rather than when the seat first scored. */
const isPaidOnItsBest = (verdict: Verdict): boolean =>
  verdict.kind === 'letters' || verdict.kind === 'calculation'

const bank = ({
  graded,
  held,
  isUnsent,
  now,
  playerId,
  round
}: {
  graded: { said: string; verdict: Verdict }
  held: PlayerAttempts | undefined
  isUnsent: boolean
  now: number
  playerId: PlayerId
  round: Round
}): void => {
  // `grade` hands back everything banked so far rather than this guess alone,
  // so a guess that added something is one that raised what the verdict is
  // worth — which reads the same over two halves and over one claim.
  const gained = raisesVerdict({
    after: graded.verdict,
    before: held?.verdict ?? null
  })

  const entry = held ?? {
    firstGuessedAt: now,
    isUnsent,
    landed: [],
    lastMiss: null,
    playerId,
    scoredAfterMs: null,
    verdict: graded.verdict
  }

  entry.verdict = graded.verdict

  // A longest word is paid on one word, the seat's longest, and a calculation
  // on the seat's nearest, so it is the one said and the one timed: the clock
  // pays the moment the best was sent, not the first try on the way to it.
  if (gained && isPaidOnItsBest(graded.verdict)) {
    entry.landed = [graded.said]
    entry.scoredAfterMs = elapsedRoundMs(round, now)
  } else if (gained) {
    entry.landed.push(graded.said)
    entry.scoredAfterMs ??= elapsedRoundMs(round, now)
  } else {
    entry.lastMiss = graded.said
  }

  if (held === undefined) {
    round.attempts.push(entry)
  }
}

/**
 * Whether the round has nothing left to wait for. A player who dropped off
 * Wi-Fi holds it for `RECONNECT_GRACE_MS` and no longer, for the same reason a
 * disconnected player does not hold the clip open in buzzer mode — but the
 * blink has to be absorbed first, or a network stutter in the second the last
 * player answers ends the round on everybody else.
 *
 * "Done" is per mode, and the difference is the whole point of allowing
 * retries: a pick is enough to wait on nobody, changed or not, where a typed player is only finished
 * once they hold both halves — until then the clip is still theirs to use.
 */
export const everyoneIsDone = (room: Room, now: number): boolean => {
  const round = room.round

  if (round === null) {
    return false
  }

  if (round.content.kind === 'fiveclues') {
    return isFiveCluesSettled(room, now)
  }

  // Nobody is ever done chasing lights: the window is the round.
  if (round.content.kind === 'lights') {
    return false
  }

  // Nor turning cards: the board's end is the round.
  if (round.content.kind === 'pairsbrawl') {
    return false
  }

  const expected = [...room.players.values()].filter((participant) =>
    isExpectedInRound({
      now,
      openedWithPlayerIds: round.openedWithPlayerIds,
      participant
    })
  )

  // A seat is done once its third board is cleared: a board half solved is
  // still the seat's to finish.
  if (round.content.kind === 'puzzles') {
    return hasEverySeatCleared({
      content: round.content,
      expectedIds: expected.map(({ id }) => id)
    })
  }

  return (
    expected.length > 0 &&
    expected.every((participant) => {
      const held = round.attempts.find(
        (entry) => entry.playerId === participant.id
      )

      if (held === undefined) {
        return false
      }

      return !takesRetries(round.mode) || isDone(held)
    })
  )
}

/**
 * Scores a simultaneous round and reveals it. The clock's share is paid from
 * how far into the round each player first scored — being quickly wrong wins
 * nothing, because a player who never banked a half is never asked.
 */
export const settleSimultaneousRound = ({
  now,
  room
}: {
  now: number
  room: Room
}): void => {
  const round = room.round

  if (round === null) {
    return
  }

  const roundDurationMs = round.durationMs
  const doubledCells = doubledCellsOf(round)

  for (const attempts of round.attempts.toSorted(byFirstScored)) {
    const earned = pointsForSimultaneousAnswer({
      doubledCells,
      verdict: attempts.verdict
    })

    if (earned === 0 || attempts.scoredAfterMs === null) {
      round.awards.push({
        isPerfect: false,
        isUnsent: attempts.isUnsent,
        playerId: attempts.playerId,
        points: 0,
        scoredAfterMs: null,
        speedBonus: 0,
        verdict: attempts.verdict
      })

      continue
    }

    const stake =
      round.mode.kind === 'staked'
        ? (round.stakes.get(attempts.playerId) ?? null)
        : null
    const paidAs =
      stake === null
        ? { earned, stake }
        : stakePaidAs({ earned, stake, verdict: attempts.verdict })

    // An unsent answer did not answer: it ran out, and the clock pays none.
    const clocked =
      round.paysForSpeed &&
      isPaidForSpeed(attempts.verdict) &&
      roundDurationMs !== null
        ? clockedPay({
            earned: paidAs.earned,
            elapsedMs: attempts.isUnsent ? null : attempts.scoredAfterMs,
            roundDurationMs
          })
        : { points: paidAs.earned, speedBonus: 0 }
    // Cut to the stake after the clock, so a right square still races.
    const { points, speedBonus } =
      paidAs.stake === null
        ? clocked
        : stakedPay({ clocked, stake: paidAs.stake })

    const participant = room.players.get(attempts.playerId)

    if (participant !== undefined) {
      participant.score += points
    }

    round.awards.push({
      isPerfect:
        stake === null
          ? isPerfectPay(earned)
          : isPerfectStake({ earned, stake }),
      isUnsent: attempts.isUnsent,
      playerId: attempts.playerId,
      points,
      scoredAfterMs:
        !attempts.isUnsent &&
        isPaidForSpeed(attempts.verdict) &&
        roundDurationMs !== null
          ? attempts.scoredAfterMs
          : null,
      speedBonus,
      verdict: attempts.verdict
    })
  }

  revealRound(room, now)
}

type ShapeOf = (code: CountryCode) => CountryShape | null

/**
 * A map round's content. The outlines stay out of it: a room is stored after
 * every change, and a shape's `contains` is a function no storage can clone.
 */
export const atlasContent = ({
  naming,
  target
}: {
  naming: AtlasNaming | null
  target: AtlasRoundTarget
}): Round['content'] => ({
  kind: 'atlas',
  naming,
  placements: [],
  target
})

/** To a country's nearest border, or to the city or the capital itself; `null` for a country the atlas does not draw. */
const distanceToTargetKm = ({
  point,
  shapeOf,
  target
}: {
  point: GeoPoint
  shapeOf: ShapeOf
  target: AtlasRoundTarget
}): number | null => {
  if (target.kind !== 'country') {
    return greatCircleKm(point, target.point)
  }

  const shape = shapeOf(target.countryCode)

  return shape === null ? null : distanceToCountryKm({ point, shape })
}

/** A marker as the reveal's list reads it, two decimals of a degree being a kilometre. */
const placeNamedBy = ({ latitude, longitude }: GeoPoint): string =>
  `${latitude.toFixed(2)}, ${longitude.toFixed(2)}`

/**
 * The reflex race's half of opening a round, and the only content on the shelf
 * that is neither drawn from a catalogue nor authored: the round is a wait and
 * a colour, and the wait is the whole of it.
 */
export const reflexContent = (): Round['content'] => ({
  flipDelayMs: drawFlipDelayMs(),
  kind: 'reflex',
  presses: []
})

/** When this round's screen flips, or `null` for a round that is not one. */
export const flipsAtOf = (round: Round): number | null =>
  round.content.kind !== 'reflex' || round.startsAt === null
    ? null
    : round.startsAt + round.content.flipDelayMs

/**
 * A press arrives, or arrives too soon to have been a reaction. The false start
 * is a *success* here on purpose: it is refused to the player and it changes
 * the round, so the caller has to send the error and broadcast, where every
 * other rejection only sends.
 */
export type ReflexPressOutcome = 'false_start' | 'pressed'

export const registerReflexPress = ({
  now,
  playerId,
  room,
  roundId
}: {
  now: number
  playerId: PlayerId
  room: Room
  roundId: RoundId
}): Result<ReflexPressOutcome, BuzzRejection> => {
  const round = room.round
  const content = round?.content

  if (round == null || content?.kind !== 'reflex') {
    return Result.failure('wrong_phase')
  }

  const rejection = findBuzzRejection({
    claimedRoundId: roundId,
    currentRoundId: round.id,
    // Nobody takes a floor in this game, so the buzz that blocks a buzz is the
    // player's own: one press, one heat.
    hasActiveBuzz: content.presses.some((press) => press.playerId === playerId),
    isLockedOut: round.lockedOutPlayerIds.has(playerId),
    phase: room.phase
  })

  if (rejection !== null) {
    return Result.failure(rejection)
  }

  if (
    hasJoinedAfterStart({
      openedWithPlayerIds: round.openedWithPlayerIds,
      playerId
    })
  ) {
    return Result.failure('joined_mid_round')
  }

  const flipsAt = flipsAtOf(round)

  if (flipsAt === null) {
    return Result.failure('wrong_phase')
  }

  if (isFalseStart({ flipsAt, pressedAt: now })) {
    round.lockedOutPlayerIds.add(playerId)
    touch(room, now)

    return Result.success('false_start')
  }

  content.presses.push({ atServerTime: now, playerId })
  touch(room, now)

  return Result.success('pressed')
}

/**
 * Whether the heat has nothing left to wait for. A false start counts as having
 * acted: that press has spent itself, and holding the round open for it is the
 * opposite of what the lockout means.
 */
export const everyoneHasPressed = (room: Room, now: number): boolean => {
  const round = room.round
  const content = round?.content

  if (round == null || content?.kind !== 'reflex') {
    return false
  }

  const expected = [...room.players.values()].filter((participant) =>
    isExpectedInRound({
      now,
      openedWithPlayerIds: round.openedWithPlayerIds,
      participant
    })
  )

  if (expected.length === 0) {
    return false
  }

  const pressed = new Set(content.presses.map((press) => press.playerId))

  return expected.every(
    (participant) =>
      pressed.has(participant.id) ||
      round.lockedOutPlayerIds.has(participant.id)
  )
}

/**
 * Scores a heat and reveals it, paying its podium. Being quick *is* being right,
 * so this is the one settle on the shelf that mints its own verdicts rather
 * than applying one — no host judges it, and `applyVerdict` is not on this
 * game's path at all.
 */
export const settleReflexRound = (room: Room, now: number): void => {
  const round = room.round
  const content = round?.content

  if (round == null || content?.kind !== 'reflex') {
    return
  }

  // Arrival order is reaction order, every press subtracting the same flip, so
  // a press's index is its place on the podium.
  content.presses.slice(0, REFLEX_PODIUM_SIZE).forEach((press, place) => {
    const verdict = { kind: 'place', place } as const
    const points = pointsFor(verdict)
    const participant = room.players.get(press.playerId)

    if (participant !== undefined) {
      participant.score += points
    }

    round.awards.push({
      isPerfect: isPerfectPay(points),
      isUnsent: false,
      playerId: press.playerId,
      points,
      scoredAfterMs: null,
      speedBonus: 0,
      verdict
    })
  })

  revealRound(room, now)
}

/**
 * The bonus queue: whoever banked something first heads it, and everyone who
 * banked nothing sorts to the back where they cannot take a place.
 */
const byFirstScored = (one: PlayerAttempts, other: PlayerAttempts): number =>
  (one.scoredAfterMs ?? Number.POSITIVE_INFINITY) -
  (other.scoredAfterMs ?? Number.POSITIVE_INFINITY)

/** A five-clues seat letting go of its pick: no answer, so nothing grades it. */
type PickTakenBack = { kind: 'takenBack' }

type Attempt =
  | { kind: 'choice'; choiceIndex: number }
  | { kind: 'point'; point: GeoPoint }
  | { kind: 'order'; eventIds: string[] }
  | { kind: 'move'; move: StickMove }
  | { kind: 'colour'; colour: ColourHex }
  | { kind: 'seat'; playerId: PlayerId }
  | { kind: 'number'; guess: number }
  | { kind: 'pairs'; picks: HigherLowerPicks }
  | { kind: 'word'; guess: string }
  | { kind: 'letters'; guess: string }
  | { kind: 'calculation'; steps: Calculation }
  | { kind: 'match'; answer: string }
  | { kind: 'size'; ratio: number }
  | TypedAttempt

/**
 * What this player now holds, not what this one guess was worth. The
 * accumulation happens inside each game's arm because that is the only place
 * both operands are known to be the same shape of verdict — a round judged in
 * halves never meets one judged as a single claim.
 *
 * `null` is a frame that does not fit the round: a pick out of range, or an
 * answer to a game that serves nothing to answer.
 */
const grade = ({
  attempt,
  held,
  round,
  shapeOf
}: {
  attempt: Attempt
  held: PlayerAttempts | undefined
  round: Round
  shapeOf: ShapeOf
}): { said: string; verdict: Verdict } | null => {
  const content = round.content

  if (content.kind === 'atlas' && content.naming !== null) {
    return gradeNaming({ attempt, held, naming: content.naming })
  }

  if (content.kind === 'atlas') {
    if (attempt.kind !== 'point') {
      return null
    }

    const distanceKm = distanceToTargetKm({
      point: attempt.point,
      shapeOf,
      target: content.target
    })

    return distanceKm === null
      ? null
      : {
          said: placeNamedBy(attempt.point),
          verdict: {
            distanceKm: Math.round(distanceKm),
            kind: 'distance',
            places: placesOfTarget(content.target)
          }
        }
  }

  if (content.kind === 'timeline') {
    if (attempt.kind !== 'order') {
      return null
    }

    const verdict = gradeOrder({ content, eventIds: attempt.eventIds })

    return verdict === null
      ? null
      : { said: attempt.eventIds.join(TIMELINE_ORDER_SEPARATOR), verdict }
  }

  // A ballot says nothing on the reveal's list — the tally is where who voted
  // for whom is shown — and is worth nothing until the room's choice is
  // counted at the close.
  if (content.kind === 'mostlikely') {
    return attempt.kind === 'seat'
      ? { said: '', verdict: { isCorrect: false, kind: 'single' } }
      : null
  }

  // Priced at the close, with every other guess, so no seat's score moves
  // while the room is still guessing.
  if (content.kind === 'estimate') {
    return attempt.kind === 'number'
      ? {
          said: String(attempt.guess),
          verdict: { kind: 'number', ratio: attempt.guess / content.value }
        }
      : null
  }

  // Matched at the close, against every other answer, so no seat's score moves
  // while the room is still writing.
  if (content.kind === 'thinkalike') {
    return attempt.kind === 'match'
      ? {
          said: attempt.answer,
          verdict: { kind: 'match', matched: 0, others: 0 }
        }
      : null
  }

  if (content.kind === 'higherlower') {
    return attempt.kind === 'pairs'
      ? {
          said: attempt.picks.join(' '),
          verdict: gradePicks({ content, picks: attempt.picks })
        }
      : null
  }

  if (content.kind === 'mysteryword') {
    return attempt.kind === 'word'
      ? {
          said: attempt.guess,
          verdict: gradeWordTry({
            content,
            held: held?.verdict.kind === 'word' ? held.verdict : null,
            word: attempt.guess
          })
        }
      : null
  }

  if (content.kind === 'longestword') {
    return attempt.kind === 'letters'
      ? {
          said: attempt.guess,
          verdict: gradeLongestWord({
            content,
            held: held?.verdict.kind === 'letters' ? held.verdict : null,
            word: attempt.guess
          })
        }
      : null
  }

  if (content.kind === 'makenumber') {
    if (attempt.kind !== 'calculation') {
      return null
    }

    const value = valueOfCalculation({ content, steps: attempt.steps })

    return value === null
      ? null
      : {
          said: writtenCalculation({
            steps: attempt.steps,
            tiles: content.tiles
          }),
          verdict: gradeCalculation({
            content,
            held: held?.verdict.kind === 'calculation' ? held.verdict : null,
            value
          })
        }
  }

  if (content.kind === 'scale') {
    return attempt.kind === 'size'
      ? {
          said: String(attempt.ratio),
          verdict: gradeSize({ content, ratio: attempt.ratio })
        }
      : null
  }

  if (content.kind === 'swatch') {
    return attempt.kind === 'colour'
      ? {
          said: attempt.colour,
          verdict: gradeColour({ content, sent: attempt.colour })
        }
      : null
  }

  // What a move says is the puzzle it made, and nothing for sticks that read
  // as nothing; the reveal draws it from the puzzle and the move either way.
  if (content.kind === 'matchsticks') {
    if (attempt.kind !== 'move') {
      return null
    }

    const graded = gradeMove({ content, move: attempt.move })

    return graded === null
      ? null
      : { said: graded.made ?? '', verdict: graded.verdict }
  }

  if (content.kind === 'blacksquare') {
    return attempt.kind === 'typed'
      ? {
          said: attempt.guess,
          verdict: gradeSheetLine({
            content,
            held: held?.verdict ?? null,
            line: attempt.guess
          })
        }
      : null
  }

  if (
    attempt.kind === 'point' ||
    attempt.kind === 'order' ||
    attempt.kind === 'move' ||
    attempt.kind === 'colour' ||
    attempt.kind === 'seat' ||
    attempt.kind === 'number' ||
    attempt.kind === 'pairs' ||
    attempt.kind === 'word' ||
    attempt.kind === 'letters' ||
    attempt.kind === 'calculation' ||
    attempt.kind === 'match' ||
    attempt.kind === 'size'
  ) {
    return null
  }

  if (content.kind === 'blindtest') {
    if (attempt.kind === 'choice') {
      const picked = content.choices[attempt.choiceIndex]

      if (picked === undefined) {
        return null
      }

      return {
        said: `${whatTheRoomNames(picked)} — ${picked.artist}`,
        verdict: choiceVerdict(
          attempt.choiceIndex === content.correctChoiceIndex
        )
      }
    }

    return {
      said: attempt.guess,
      verdict: withGuessBanked({
        banked: held?.verdict.kind === 'halves' ? held.verdict : NOTHING_BANKED,
        guessed: gradeGuess({ guess: attempt.guess, track: content.track })
      })
    }
  }

  if (content.kind === 'quiz') {
    if (attempt.kind === 'choice') {
      const picked = content.choices[attempt.choiceIndex]

      if (picked === undefined) {
        return null
      }

      return {
        said: pickedChoiceSaid(attempt.choiceIndex),
        verdict: {
          isCorrect: attempt.choiceIndex === content.correctChoiceIndex,
          kind: 'single'
        }
      }
    }

    const banked = held?.verdict.kind === 'single' && held.verdict.isCorrect

    return {
      said: attempt.guess,
      verdict: {
        isCorrect:
          banked ||
          gradeQuizGuess({
            guess: attempt.guess,
            question: answerInEveryLanguage(content.question)
          }).isCorrect,
        kind: 'single'
      }
    }
  }

  return null
}

/**
 * A `name` round is a quiz question asked by the map, and graded like one:
 * the whole line against every spelling in both languages, short of the
 * neighbours. A pick says its place among the choices, which a screen reads
 * back in its own language.
 */
const gradeNaming = ({
  attempt,
  held,
  naming
}: {
  attempt: Attempt
  held: PlayerAttempts | undefined
  naming: AtlasNaming
}): { said: string; verdict: Verdict } | null => {
  if (attempt.kind === 'choice') {
    const picked = naming.choices[attempt.choiceIndex]

    return picked === undefined
      ? null
      : {
          said: pickedChoiceSaid(attempt.choiceIndex),
          verdict: {
            isCorrect: attempt.choiceIndex === naming.correctChoiceIndex,
            kind: 'single'
          }
        }
  }

  if (attempt.kind !== 'typed') {
    return null
  }

  const banked = held?.verdict.kind === 'single' && held.verdict.isCorrect
  const [answer = naming.answer.fr, ...accepted] = naming.accepted

  return {
    said: attempt.guess,
    verdict: {
      isCorrect:
        banked ||
        gradeQuizGuess({
          guess: attempt.guess,
          question: {
            accepted,
            answer,
            decoys: naming.decoys.flatMap((names) => Object.values(names))
          }
        }).isCorrect,
      kind: 'single'
    }
  }
}

export const applyVerdict = ({
  now,
  playerId,
  room,
  roundId,
  verdict
}: {
  now: number
  playerId: PlayerId
  room: Room
  roundId: RoundId
  verdict: Verdict
}): Result<VerdictOutcome, VerdictRejection> => {
  const round = room.round

  if (round === null || room.phase !== 'buzzed') {
    return Result.failure('wrong_phase')
  }

  if (round.id !== roundId) {
    return Result.failure('stale_round')
  }

  if (round.activeBuzz?.playerId !== playerId) {
    return Result.failure('invalid_message')
  }

  // Two independent halves would pay twice for one charade, and a host socket
  // is as forgeable as a player's. The round's own content says which game it
  // was opened on, which is the truth `settings.game` can only agree with — the
  // server refuses a game switched under a round in play.
  if (verdict.kind !== verdictKindFor(round.content.kind)) {
    return Result.failure('invalid_message')
  }

  // Paid by the clue open as the buzz arrived rather than a flat point, at the
  // close with every other seat, and one winner a round: a right answer said
  // aloud is one the whole table heard.
  if (round.content.kind === 'fiveclues') {
    judgeFiveCluesBuzz({
      buzzedAt: round.activeBuzz.atServerTime,
      isCorrect: !isMiss(verdict),
      now,
      playerId,
      round
    })
    round.activeBuzz = null

    if (isMiss(verdict)) {
      return Result.success(resumeOrReveal(room, now))
    }

    closeRound(room, now)

    return Result.success('revealed')
  }

  const points = pointsFor(verdict)
  const participant = room.players.get(playerId)

  if (participant !== undefined) {
    participant.score += points
  }

  // A miss is recorded too: the reveal panel earns the right to say who tried
  // and got it wrong, which is most of the fun of the round being over.
  //
  // No speed bonus: a judged round is one player on the floor, so the order is
  // the buzz and speed is already the whole prize.
  round.awards.push({
    isPerfect: isPerfectPay(points),
    isUnsent: false,
    playerId,
    points,
    scoredAfterMs: null,
    speedBonus: 0,
    verdict
  })
  round.activeBuzz = null

  if (!isMiss(verdict)) {
    revealRound(room, now)

    return Result.success('revealed')
  }

  if (locksOutOnMissIn(room.settings.game)) {
    round.lockedOutPlayerIds.add(playerId)
  }

  return Result.success(resumeOrReveal(room, now))
}

/**
 * The buzzer holder vanished — a locked screen, a closed tab, a host removing
 * them. Their claim is dropped without a verdict and without a lockout, and the
 * round carries on for everyone else rather than hanging on someone who is no
 * longer in the room.
 */
export const releaseBuzz = ({
  now,
  playerId,
  room
}: {
  now: number
  playerId: PlayerId
  room: Room
}): VerdictOutcome | null => {
  const round = room.round

  if (round === null || round.activeBuzz?.playerId !== playerId) {
    return null
  }

  round.activeBuzz = null

  return resumeOrReveal(room, now)
}

/**
 * Freezes the round where it is, without ending anything. The buzz path already
 * does this; the host walking away is the same situation seen from the other
 * side, and both have to be undoable without the room losing music it paid for.
 */
export const holdRoundClock = (room: Room, now: number): void => {
  if (room.round === null) {
    return
  }

  freezeAnswerWindow(room.round, now)
  pauseRoundClock(room.round, now)
  // A console leaving a round its host already paused is one hold, counted
  // from the pause.
  room.round.heldSince ??= now
  // Nothing is counting the reveal down any more, and a deadline left standing
  // would have every player's screen drain a bar against a timer that was just
  // cancelled.
  room.round.advancesAt = null
  touch(room, now)
}

const freezeAnswerWindow = (round: Round, now: number): void => {
  const buzz = round.activeBuzz

  if (buzz === null || buzz.expiresAt === null) {
    return
  }

  buzz.frozenWithMsLeft = Math.max(0, buzz.expiresAt - now)
  buzz.expiresAt = null
}

/**
 * The host holding the room, or letting it go. The same freeze as a host
 * walking away, which is what lets one pause cover sixteen games: every clock
 * a round runs on is the one `holdRoundClock` stops. Pressed twice, it changes
 * nothing — a second console tab must not restart a countdown.
 */
export const pauseRound = ({
  isPaused,
  now,
  room,
  roundId
}: {
  isPaused: boolean
  now: number
  room: Room
  roundId: RoundId
}): Result<void, VerdictRejection> => {
  const round = room.round

  if (round === null || !PAUSABLE_PHASES.has(room.phase)) {
    return Result.failure('wrong_phase')
  }

  if (round.id !== roundId) {
    return Result.failure('stale_round')
  }

  if (round.isPaused === isPaused) {
    return Result.success()
  }

  if (isPaused) {
    holdRoundClock(room, now)
    round.isPaused = true
  } else {
    round.isPaused = false
    resumeRoundClock(room, now)
  }

  touch(room, now)

  return Result.success()
}

const PAUSABLE_PHASES = new Set<Room['phase']>([
  'countdown',
  'playing',
  'buzzed',
  'revealed'
])

/**
 * Puts the round back on the clock. A countdown is restarted rather than
 * resumed: its whole purpose is that every device lands on the first note
 * together, and a `startsAt` that elapsed while nobody could hear it would have
 * the track begin mid-phrase on the screens that stayed.
 */
export const resumeRoundClock = (room: Room, now: number): void => {
  const round = room.round

  if (round === null || round.isPaused) {
    return
  }

  const heldMs = round.heldSince === null ? 0 : now - round.heldSince

  round.heldSince = null

  if (room.phase === 'countdown') {
    round.startsAt = now + countInMsOf(roundCountdownMs(room))
    touch(room, now)

    return
  }

  // A restart drops every socket before the object can hold the round, so the
  // host comes back to a clock still running: resetting it would pay the next
  // answer as if the round had just opened.
  if (room.phase === 'playing' && round.runningSince === null) {
    round.runningSince = now
    takeHoldOutOfRound(round, heldMs)
    touch(room, now)

    return
  }

  if (room.phase === 'buzzed' && round.activeBuzz?.frozenWithMsLeft != null) {
    round.activeBuzz.expiresAt = now + round.activeBuzz.frozenWithMsLeft
    round.activeBuzz.frozenWithMsLeft = null
    touch(room, now)

    return
  }

  // A reveal restarts its hold rather than resuming it, which is the one place
  // this function is not a mirror. The reveal is reading time, and a room that
  // spent the wait looking at a console that had gone has not read any of it.
  if (room.phase === 'revealed') {
    startAutoAdvanceHold(room, now)
    touch(room, now)
  }
}

/**
 * A round held while it plays is the same round started that much later. The
 * round's own clock already stands still under a hold; this is the other
 * clock, the server time a count, a flip or a colour's showing is measured
 * from. The presses already in move with it, or a count stopped before the
 * hold would come out shorter by it.
 */
const takeHoldOutOfRound = (round: Round, heldMs: number): void => {
  if (round.startsAt !== null) {
    round.startsAt += heldMs
  }

  if (round.content.kind === 'innerclock' || round.content.kind === 'reflex') {
    for (const press of round.content.presses) {
      press.atServerTime += heldMs
    }
  }

  if (round.content.kind === 'rush') {
    for (const take of round.content.takes) {
      take.atServerTime += heldMs
    }
  }
}

export const revealRound = (room: Room, now: number): void => {
  const round = room.round

  if (round === null) {
    return
  }

  pauseRoundClock(round, now)
  round.activeBuzz = null
  round.revealed = true
  room.phase = 'revealed'
  startAutoAdvanceHold(room, now)
  touch(room, now)
}

/**
 * Starts the wait between this reveal and the next round, and the one place
 * that turns the setting into a moment. Every caller runs before the broadcast
 * that puts the reveal on screen, which is what lets the deadline travel with
 * the reveal rather than one frame behind it.
 */
export const startAutoAdvanceHold = (room: Room, now: number): void => {
  const holdMs = room.settings.autoAdvanceMs

  if (room.round === null) {
    return
  }

  // The console offers no hold for the slate — one sheet, one reveal — so a
  // value remembered from before it was hidden must not end the game unseen.
  const isHeld =
    holdMs !== null &&
    room.round.content.kind !== 'slate' &&
    !room.round.isHoldWaived

  room.round.settingHoldEndsAt = isHeld ? now + holdMs : null
  room.round.advancesAt = room.round.settingHoldEndsAt
  room.round.isReadyHold = false
  // The broadcast after every caller arms a table already ready over this
  // (`settleReadyHold`), because only it knows whether the console is there.
}

/**
 * The seats whose ready the room waits on: every one, the console's own among
 * them — a host playing at the table is a seat like any other, and one other
 * seat's ready arming the round left them behind. Their next-round press still
 * goes on without anyone. An away seat stays awaited — a phone put down to
 * answer a message is still at the table.
 */
const seatsAwaited = (room: Room): Participant[] => [...room.players.values()]

/** An away seat is never back at the table, whatever it pressed before it went. */
const isBackAtTheTable = (seat: Participant): boolean =>
  seat.isConnected && seat.isReady

const isEveryoneBack = (room: Room): boolean => {
  const awaited = seatsAwaited(room)

  return awaited.length > 0 && awaited.every(isBackAtTheTable)
}

/** Where a table's ready is settled: the room, and whether its console is there. */
type TableSettling = {
  /**
   * No deadline waiting on the console runs without it, so a countdown drawn
   * while it is away would reach zero on every screen and open nothing. The
   * ready one is called off instead, and armed afresh once it is back.
   */
  isHostConnected: boolean
  now: number
  room: Room
}

/**
 * Every seat back at the table arms the next round `READY_HOLD_MS` out — the
 * final board, on the last reveal — unless the setting's hold ends sooner; one
 * of them taking it back, or its screen going away, returns the reveal to the
 * setting's hold. Nothing is armed while the console is away. Run on every published change, because a seat
 * leaving undoes the table as surely as a seat taking its ready back.
 */
export const settleReadyHold = ({
  isHostConnected,
  now,
  room
}: TableSettling): void => {
  const round = room.round

  // The console's absence already took the reveal's deadline off
  // (`holdRoundClock`), and its return starts the reveal's hold over.
  if (
    round === null ||
    room.phase !== 'revealed' ||
    round.isPaused ||
    round.isHoldWaived ||
    !isHostConnected
  ) {
    return
  }

  const isEveryoneReady = isEveryoneBack(room)

  if (isEveryoneReady && !round.isReadyHold) {
    const readyEndsAt = now + READY_HOLD_MS

    if (round.advancesAt === null || round.advancesAt > readyEndsAt) {
      round.advancesAt = readyEndsAt
      round.isReadyHold = true
    }
  } else if (!isEveryoneReady && round.isReadyHold) {
    round.advancesAt = round.settingHoldEndsAt
    round.isReadyHold = false
  }
}

/**
 * The lobby's and the final board's counterpart of `settleReadyHold`: every
 * seat back at the table opens the game, or plays it again, `READY_HOLD_MS`
 * out, and one taking it back calls it off — a lone seat as much as a full
 * table, since a console on the TV across the room is no press for one player
 * to walk up to. Nothing counts in a room whose host keeps every press, with
 * no game chosen, or with the console away. Run on every published change.
 */
export const settleTableStart = ({
  isHostConnected,
  now,
  room
}: TableSettling): void => {
  const isArmed =
    isHostConnected &&
    (room.phase === 'lobby' || room.phase === 'finished') &&
    !room.settings.hostOpensNextRound &&
    room.settings.game !== null &&
    isEveryoneBack(room)

  if (!isArmed) {
    room.readyStartsAt = null
  } else if (room.readyStartsAt === null) {
    room.readyStartsAt = now + READY_HOLD_MS
  }
}

/**
 * When the table's start is due: its countdown, and a blind test's draw, come
 * out of the hold as they do between two rounds (`advanceDueAt`).
 */
export const tableStartDueAt = (room: Room): number | null =>
  room.readyStartsAt === null
    ? null
    : room.readyStartsAt -
      countInMs(room) -
      (room.settings.game?.kind === 'blindtest' ? TRACK_DRAW_LEAD_MS : 0)

/**
 * The host keeps the reveal up: neither hold opens the next round, which waits
 * for their press. Refused off a reveal, where there is no hold to let go.
 */
export const holdReveal = ({
  now,
  room,
  roundId
}: {
  now: number
  room: Room
  roundId: RoundId
}): Result<void, 'stale_round' | 'wrong_phase'> => {
  const round = room.round

  if (round === null || round.id !== roundId) {
    return Result.failure('stale_round')
  }

  if (room.phase !== 'revealed') {
    return Result.failure('wrong_phase')
  }

  waiveHolds(round)
  touch(room, now)

  return Result.success()
}

const waiveHolds = (round: Round): void => {
  round.advancesAt = null
  round.isHoldWaived = true
  round.isReadyHold = false
}

/**
 * The rounds a `player.answer` closes the moment the last expected seat has
 * answered. A sheet closes item by item or on its clock, and a buzzer or a
 * spoken round on the host's word, so a seat dropping out never ends one.
 */
const isWaitingOnlyOnAnswers = (room: Room): boolean => {
  const round = room.round

  return (
    round !== null &&
    room.phase === 'playing' &&
    round.mode.kind !== 'buzzer' &&
    round.mode.kind !== 'spoken' &&
    round.content.kind !== 'slate' &&
    round.content.kind !== 'petitbac' &&
    round.isPaused !== true
  )
}

/**
 * Moves the round on once the seats it still waits for are all answered: a
 * seat gone, for good or past its grace, was the last one it was held for.
 */
export const closeWhenNobodyIsAwaited = (room: Room, now: number): void => {
  climbWhenEveryoneGuessed(room, now)

  if (isWaitingOnlyOnAnswers(room) && everyoneIsDone(room, now)) {
    closeRound(room, now)
  }
}

/**
 * Ends the open round the way its game ends one, and one function rather than a
 * branch at each caller because the reflex race is what a branch gets wrong:
 * it is buzzer-moded and settles like a simultaneous round, so reading the mode
 * alone reveals it without paying anyone.
 */
export const closeRound = (room: Room, now: number): void => {
  const round = room.round

  if (round === null) {
    return
  }

  stampLateAnswers(room, round)

  if (round.content.kind === 'reflex') {
    settleReflexRound(room, now)

    return
  }

  if (round.content.kind === 'innerclock') {
    payInnerclockCounts(room)
    revealRound(room, now)

    return
  }

  if (round.content.kind === 'rush') {
    payRushTakes(room)
    revealRound(room, now)

    return
  }

  if (round.content.kind === 'pairsbrawl') {
    payPairsBrawl(room)
    revealRound(room, now)

    return
  }

  if (round.content.kind === 'lights') {
    payLights(room)
    revealRound(room, now)

    return
  }

  if (round.content.kind === 'puzzles') {
    payPuzzles(room)
    revealRound(room, now)

    return
  }

  if (round.content.kind === 'slate') {
    markEveryItem(room)
    revealRound(room, now)

    return
  }

  if (round.content.kind === 'petitbac') {
    settleEveryCategory(room)
    revealRound(room, now)

    return
  }

  if (round.content.kind === 'mostlikely') {
    payBallotsWithTheRoom(room)
    revealRound(room, now)

    return
  }

  if (round.content.kind === 'estimate') {
    takeUnsentLeans(room, now)
    payEstimates(room)
    revealRound(room, now)

    return
  }

  if (round.content.kind === 'thinkalike') {
    takeUnsentLeans(room, now)
    payThinkAlike(room)
    revealRound(room, now)

    return
  }

  if (round.content.kind === 'fiveclues') {
    closeOpenClue(room, now)
    payFiveClues(room)
    revealRound(room, now)

    return
  }

  const mode = round.mode.kind

  if (mode === 'buzzer') {
    revealRound(room, now)

    return
  }

  if (mode === 'spoken') {
    payGuessingTeam(room)
    revealRound(room, now)

    return
  }

  takeUnsentLeans(room, now)
  settleSimultaneousRound({ now, room })
}

/**
 * A ready said on the last reveal was for the final board, so the board starts
 * with nobody ready: replaying is asked again there.
 */
const clearReady = (room: Room): void => {
  for (const participant of room.players.values()) {
    participant.isReady = false
  }

  room.readyStartsAt = null
}

export const finishGame = (room: Room, now: number): void => {
  bankRound(room)
  clearReady(room)
  room.isDuelAsked = false
  room.phase = 'finished'
  room.round = null
  touch(room, now)
}

/**
 * An evening raced to the finish played on past its final board: the scores
 * and every pawn where they stand, the finish no longer ending it, and the
 * host's *End* what does. The lobby is only the door `host.startRound` opens
 * the next round from.
 */
export const keepPlaying = (room: Room, now: number): void => {
  updateSettings(room, { ...room.settings, endsAtFinish: false }, now)
  room.phase = 'lobby'
}

/**
 * The same players in the same seats, scores at zero, and the evening's order
 * played again from its first row (`rewoundToFirstRow`) — redealt, it lost a
 * hand-written order's spacing and opened on the game just played.
 * `playedContentIds` survives on purpose: a
 * second game in the same room should not replay the tracks the first one just
 * burnt through.
 */
export const restartGame = (room: Room, now: number): void => {
  for (const participant of room.players.values()) {
    participant.bankedCase = 0
    participant.score = 0
  }

  clearReady(room)
  resetTeamScores(room)
  room.openedEntries = []
  room.paidRounds = []
  room.phase = 'lobby'
  room.round = null
  room.isDuelAsked = false
  updateSettings(room, rewoundToFirstRow(room.settings), now)
}

/**
 * How long before its countdown a held blind test starts drawing the next
 * track: the draw is a catalogue round trip or several, and one that ate into
 * the countdown left the room a second of "3, 2, 1" instead of three.
 */
export const TRACK_DRAW_LEAD_MS = 2_000

/**
 * `advancesAt` is when the next clip starts, so the next round has to open a
 * countdown before it: the room counts down over the answer it is still
 * reading, and the hold is the whole wait rather than the wait before another
 * one. The last reveal opens nothing, and ends the game at `advancesAt` itself.
 */
export const advanceDueAt = (room: Room): number | null => {
  const advancesAt = room.round?.advancesAt ?? null

  if (advancesAt === null || isFinalRound(room)) {
    return advancesAt
  }

  const drawLeadMs =
    room.settings.game?.kind === 'blindtest' ? TRACK_DRAW_LEAD_MS : 0

  return advancesAt - countInMs(room) - drawLeadMs
}

/** Final on `endsTheEvening`'s rule, which the console names its last press after. */
export const isFinalRound = (room: Room): boolean =>
  endsTheEvening({
    pawns: [
      ...toTeamViews(room),
      ...[...toSeatBoards(room).values()].map((board) => ({ board }))
    ],
    played: playedPerEntry({
      lineUp: room.settings.lineUp,
      opened: room.openedEntries
    }),
    roundIndex: room.round?.index ?? 0,
    settings: room.settings
  })

export const elapsedRoundMs = (round: Round, now: number): number =>
  Math.round(
    round.elapsedMs +
      (round.runningSince === null ? 0 : now - round.runningSince)
  )

/**
 * How long the open round runs for, and the games that answer it from
 * somewhere other than the round duration alone. The reflex race draws its wait per
 * round, so the only thing that knows how long the heat runs is the heat; the
 * inner clock's cap is its target's, which the settings never hold either.
 */
const openPhaseDurationMs = (room: Room): number | null => {
  const round = room.round

  if (round === null) {
    return null
  }

  switch (round.content.kind) {
    case 'innerclock':
      return innerclockRoundDurationMs(round.content.targetSeconds * 1_000)
    case 'reflex':
      return reflexRoundDurationMs(round.content.flipDelayMs)
    // The burst: a round no take ended runs to it and no further.
    case 'rush':
      return rushOpenPhaseMs(round.content)
    // Two minutes, or the last pair held a moment: worked out again on the
    // press that wins it.
    case 'pairsbrawl':
      return pairsBrawlOpenPhaseMs(round.content)
    // The open clue's window: its end opens the next clue rather than closing
    // the round, save on the last.
    case 'fiveclues':
      return clueWindowEndsAtElapsedMs(round.content)
    case 'lights':
      return lightsOpenPhaseMs(round.content)
    case 'puzzles':
      return puzzlesOpenPhaseMs(round)
    // Once the sheets close the vote runs on the room's word, and until then a
    // stop's grace may come before the clock. Either way they close on screen
    // first, and here once the lines that sent are in.
    case 'petitbac':
      if (round.content.sheetsClosed || round.durationMs === null) {
        return null
      }

      return (
        Math.min(
          round.durationMs,
          round.content.stopClosesAtElapsedMs ?? round.durationMs
        ) + PETIT_BAC_IN_FLIGHT_GRACE_MS
      )
    case 'makenumber':
      return round.durationMs === null
        ? null
        : round.durationMs + MAKE_NUMBER_IN_FLIGHT_GRACE_MS
    default:
      return round.durationMs
  }
}

/**
 * How much of the open phase is left, or `null` for a game that has no such
 * clock — the bare buzzer serves nothing, so there is nothing for the room to
 * run out of and the round ends on a verdict or on the host's word.
 */
export const remainingRoundMs = (room: Room, now: number): number | null => {
  const total = openPhaseDurationMs(room)

  if (room.round === null) {
    return 0
  }

  return total === null
    ? null
    : Math.max(0, total - elapsedRoundMs(room.round, now))
}

const resumeOrReveal = (room: Room, now: number): VerdictOutcome => {
  const round = room.round

  if (round === null) {
    return 'revealed'
  }

  if (round.content.kind === 'fiveclues') {
    return resumeFiveCluesClimb(room, now)
  }

  const remaining = remainingRoundMs(room, now)

  const canResume =
    hasEligibleBuzzer({
      candidates: [...room.players.values()].filter(
        (participant) =>
          !hasJoinedAfterStart({
            openedWithPlayerIds: round.openedWithPlayerIds,
            playerId: participant.id
          })
      ),
      lockedOutPlayerIds: [...round.lockedOutPlayerIds]
    }) &&
    (remaining === null || remaining > 0)

  if (!canResume) {
    revealRound(room, now)

    return 'revealed'
  }

  room.phase = 'playing'
  // A held room puts the clock back on itself, in `resumeRoundClock`.
  round.runningSince = round.heldSince === null ? now : null
  touch(room, now)

  return 'resumed'
}

/**
 * The clue clock picks up where the buzz stopped it, the window's remainder
 * given back, unless the room is held under the floor. Unlike the shell's
 * resume, every seat held is no reason to reveal: the next clue lets them back,
 * and opens at once when every seat still racing has missed on this one. Only
 * the last clue closes the round that way.
 */
const resumeFiveCluesClimb = (room: Room, now: number): VerdictOutcome => {
  const round = room.round

  if (round === null) {
    return 'revealed'
  }

  room.phase = 'playing'
  round.runningSince = round.heldSince === null ? now : null
  climbWhenEveryoneGuessed(room, now)

  if (isFiveCluesSettled(room, now)) {
    closeRound(room, now)

    return 'revealed'
  }

  touch(room, now)

  return 'resumed'
}

const pauseRoundClock = (round: Round, now: number): void => {
  if (round.runningSince === null) {
    return
  }

  round.elapsedMs += now - round.runningSince
  round.runningSince = null
}
