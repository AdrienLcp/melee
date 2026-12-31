import { Result } from '@adrienlcp/result'

import type { LeanAnswer } from '@melee/protocol/client-message'
import type {
  CluesStanding,
  FiveCluesLadder,
  FiveCluesSubject,
  YourCluesStanding
} from '@melee/protocol/five-clues'
import type { PlayerId } from '@melee/protocol/identifiers'
import { pickedChoiceSaid } from '@melee/protocol/picked-choice'
import type { AnswerMode, RoundContent } from '@melee/protocol/room'
import type { Award } from '@melee/protocol/scoring'

import { pointsForClue, worthOfClue } from '@melee/core/fiveclues/clue-pay'
import {
  type CluesSeat,
  type FiveCluesMode,
  isRaceSettled,
  LAST_CLUE_INDEX,
  mayGuess,
  opensNextClueEarly,
  RACING_SEAT,
  seatAfterGuess
} from '@melee/core/fiveclues/clue-race'
import { shuffled } from '@melee/core/helpers/random'
import {
  answerInEveryLanguage,
  gradeQuizGuess,
  type LocalizedQuestionAnswer
} from '@melee/core/quiz/question-answer'
import { isExpectedInRound } from '@melee/core/round/round-roster'
import { countedPoints } from '@melee/core/scoring/counted-points'
import { isPerfectPay } from '@melee/core/scoring/perfect-pay'

import type { Participant, Room, Round } from '@/domain/room/room'
import { touch } from '@/domain/room/room-service'
import {
  type AnswerRejection,
  elapsedRoundMs
} from '@/domain/round/round-service'

type FiveCluesContent = Extract<Round['content'], { kind: 'fiveclues' }>

export type FiveCluesGuess =
  | { choiceIndex: number; kind: 'choice' }
  | { guess: string; kind: 'typed' }

export const fiveCluesContent = ({
  answer,
  clueDurationMs,
  ladder,
  mode,
  subject
}: {
  /** What a typed line in any language is graded against, and the three names `choice` puts beside it. */
  answer: LocalizedQuestionAnswer
  clueDurationMs: number
  ladder: FiveCluesLadder
  /** The room's answer mode as the round opens: `choice` deals the four names, anything else none. */
  mode: AnswerMode
  subject: FiveCluesSubject
}): FiveCluesContent => {
  const choices =
    mode === 'choice' ? shuffled([answer.answer, ...answer.decoys]) : []

  return {
    answer,
    choices,
    clueDurationMs,
    clueOpenedAtElapsedMs: 0,
    correctChoiceIndex:
      choices.length === 0 ? null : choices.indexOf(answer.answer),
    kind: 'fiveclues',
    ladder,
    openClueIndex: 0,
    picks: new Map(),
    seats: new Map(),
    subject
  }
}

const fiveCluesOf = (room: Room): FiveCluesContent | null =>
  room.round?.content.kind === 'fiveclues' ? room.round.content : null

/** The seats the round still waits on, a dropped one only through its grace. */
const expectedIn = ({
  now,
  room,
  round
}: {
  now: number
  room: Room
  round: Round
}): Participant[] =>
  [...room.players.values()].filter((participant) =>
    isExpectedInRound({
      now,
      openedWithPlayerIds: round.openedWithPlayerIds,
      participant
    })
  )

/** Where each seat the round still waits on stands. */
const seatsInRace = ({
  content,
  now,
  room,
  round
}: {
  content: FiveCluesContent
  now: number
  room: Room
  round: Round
}): CluesSeat[] =>
  expectedIn({ now, room, round }).map(
    ({ id }) => content.seats.get(id) ?? RACING_SEAT
  )

/**
 * Every pick held on the open clue, judged on it: found or out, timed on the
 * press that last changed it. Run as the clue closes, before the next opens,
 * so a seat judged on an earlier one is left as it stands.
 */
const judgeHeldPicks = ({
  content,
  room,
  round
}: {
  content: FiveCluesContent
  room: Room
  round: Round
}): void => {
  for (const [playerId, { choiceIndex, elapsedMs, heardAt }] of content.picks) {
    const seat = content.seats.get(playerId) ?? RACING_SEAT
    const graded = gradeGuess({
      content,
      guess: { choiceIndex, kind: 'choice' }
    })

    if (
      graded === null ||
      !room.players.has(playerId) ||
      seat.status !== 'racing'
    ) {
      continue
    }

    content.seats.set(
      playerId,
      seatAfterGuess({
        elapsedInClueMs: elapsedMs - content.clueOpenedAtElapsedMs,
        isCorrect: graded.isCorrect,
        mode: 'choice',
        openClueIndex: content.openClueIndex
      })
    )
    keepAttempt({
      elapsedMs,
      graded,
      isUnsent: false,
      now: heardAt,
      playerId,
      round
    })
  }
}

/** Whether every seat still racing holds a pick: nobody is left thinking, so the clue closes on them. */
const isEveryPickHeld = ({
  content,
  now,
  room,
  round
}: {
  content: FiveCluesContent
  now: number
  room: Room
  round: Round
}): boolean => {
  const racing = expectedIn({ now, room, round }).filter(
    ({ id }) => (content.seats.get(id) ?? RACING_SEAT).status === 'racing'
  )

  return racing.length > 0 && racing.every(({ id }) => content.picks.has(id))
}

/** A buzzing seat held on the clue it missed is let back on the floor as the next one opens. */
const openNextClue = ({
  content,
  openedAtElapsedMs,
  round
}: {
  content: FiveCluesContent
  openedAtElapsedMs: number
  round: Round
}): void => {
  content.openClueIndex += 1
  content.clueOpenedAtElapsedMs = openedAtElapsedMs
  round.lockedOutPlayerIds.clear()
}

/**
 * The next clue opening before its time once every seat still racing has
 * guessed on the open one, the picks held on it judged first. Run after a
 * guess, and after a dropped seat stops being waited for.
 */
export const climbWhenEveryoneGuessed = (room: Room, now: number): void => {
  const round = room.round
  const content = fiveCluesOf(room)

  if (round === null || content === null || room.phase !== 'playing') {
    return
  }

  if (isEveryPickHeld({ content, now, room, round })) {
    judgeHeldPicks({ content, room, round })
    touch(room, now)
  }

  if (
    opensNextClueEarly({
      openClueIndex: content.openClueIndex,
      seats: seatsInRace({ content, now, room, round })
    })
  ) {
    openNextClue({
      content,
      openedAtElapsedMs: elapsedRoundMs(round, now),
      round
    })
    touch(room, now)
  }
}

/**
 * The open clue's window running out: the next clue opens on the instant the
 * window ended, and `false` on the last one, which the caller closes.
 */
export const climbOnTime = (room: Room, now: number): boolean => {
  const round = room.round
  const content = fiveCluesOf(room)

  if (
    round === null ||
    content === null ||
    content.openClueIndex >= LAST_CLUE_INDEX
  ) {
    return false
  }

  closeOpenClue(room, now)
  openNextClue({
    content,
    openedAtElapsedMs: content.clueOpenedAtElapsedMs + content.clueDurationMs,
    round
  })
  touch(room, now)

  return true
}

/** Where the open clue's window ends, on the round's own clock. */
export const clueWindowEndsAtElapsedMs = (content: FiveCluesContent): number =>
  content.clueOpenedAtElapsedMs + content.clueDurationMs

/** Whether nobody the round opened on is left to wait for. */
export const isFiveCluesSettled = (room: Room, now: number): boolean => {
  const round = room.round
  const content = fiveCluesOf(room)

  if (round === null || content === null) {
    return false
  }

  const seats = seatsInRace({ content, now, room, round })

  return (
    seats.length > 0 &&
    isRaceSettled({ openClueIndex: content.openClueIndex, seats })
  )
}

const gradeGuess = ({
  content,
  guess
}: {
  content: FiveCluesContent
  guess: FiveCluesGuess
}): { isCorrect: boolean; said: string } | null => {
  if (guess.kind === 'typed') {
    return {
      isCorrect: gradeQuizGuess({
        guess: guess.guess,
        question: answerInEveryLanguage(content.answer)
      }).isCorrect,
      said: guess.guess
    }
  }

  const picked = content.choices[guess.choiceIndex]

  return picked === undefined
    ? null
    : {
        isCorrect: guess.choiceIndex === content.correctChoiceIndex,
        said: pickedChoiceSaid(guess.choiceIndex)
      }
}

/**
 * One guess on the open clue. A pick is held until the clue closes, so it may
 * be changed or taken back; a typed line is graded as it lands: a seat that
 * found is done, and a wrong one holds its seat until the next
 * clue opens — which may be at once, if it was the last seat thinking.
 */
export const registerFiveCluesGuess = ({
  guess,
  now,
  playerId,
  room,
  round
}: {
  guess: FiveCluesGuess
  now: number
  playerId: PlayerId
  room: Room
  round: Round
}): Result<void, AnswerRejection> => {
  const content = round.content

  if (content.kind !== 'fiveclues') {
    return Result.failure('invalid_message')
  }

  const mode = round.mode.kind

  if (!isAnsweredOnScreen(mode) || guess.kind !== mode) {
    return Result.failure('invalid_message')
  }

  const seat = content.seats.get(playerId) ?? RACING_SEAT

  if (!mayGuess({ openClueIndex: content.openClueIndex, seat })) {
    return Result.failure(
      seat.status === 'out' ? 'player_locked_out' : 'already_buzzed'
    )
  }

  const graded = gradeGuess({ content, guess })

  if (graded === null) {
    return Result.failure('invalid_message')
  }

  const elapsedMs = elapsedRoundMs(round, now)

  if (guess.kind === 'choice') {
    // The same name again keeps the time it was first taken at.
    if (content.picks.get(playerId)?.choiceIndex !== guess.choiceIndex) {
      content.picks.set(playerId, {
        choiceIndex: guess.choiceIndex,
        elapsedMs,
        heardAt: now
      })
    }

    climbWhenEveryoneGuessed(room, now)
    touch(room, now)

    return Result.success()
  }

  content.seats.set(
    playerId,
    seatAfterGuess({
      elapsedInClueMs: elapsedMs - content.clueOpenedAtElapsedMs,
      isCorrect: graded.isCorrect,
      mode,
      openClueIndex: content.openClueIndex
    })
  )
  keepAttempt({ elapsedMs, graded, isUnsent: false, now, playerId, round })
  round.leans.delete(playerId)
  climbWhenEveryoneGuessed(room, now)
  touch(room, now)

  return Result.success()
}

/** A seat letting go of the pick it holds on the open clue, to answer it again or wait for the next. */
export const takeBackFiveCluesPick = ({
  now,
  playerId,
  room,
  round
}: {
  now: number
  playerId: PlayerId
  room: Room
  round: Round
}): Result<void, AnswerRejection> => {
  const content = round.content

  if (content.kind !== 'fiveclues' || round.mode.kind !== 'choice') {
    return Result.failure('invalid_message')
  }

  const seat = content.seats.get(playerId) ?? RACING_SEAT

  if (seat.status !== 'racing') {
    return Result.failure(
      seat.status === 'out' ? 'player_locked_out' : 'already_buzzed'
    )
  }

  content.picks.delete(playerId)
  touch(room, now)

  return Result.success()
}

/**
 * The picks held on the open clue, as the answers a room sees: who holds one,
 * never which.
 */
export const heldFiveCluesAnswers = (
  round: Round
): { atServerTime: number; playerId: PlayerId }[] => {
  const { content } = round

  return content.kind !== 'fiveclues'
    ? []
    : [...content.picks].flatMap(([playerId, { heardAt }]) =>
        round.attempts.some((entry) => entry.playerId === playerId)
          ? []
          : [{ atServerTime: heardAt, playerId }]
      )
}

/**
 * A typed line still in a seat's field — see `player.lean` — kept as the guess
 * the open clue's window running out takes for the seat. A seat that may not
 * guess on the open clue has no line to lean.
 */
export const leanFiveCluesLine = ({
  attempt,
  now,
  playerId,
  room,
  round
}: {
  attempt: LeanAnswer | null
  now: number
  playerId: PlayerId
  room: Room
  round: Round
}): Result<void, AnswerRejection> => {
  const content = round.content

  if (
    content.kind !== 'fiveclues' ||
    round.mode.kind !== 'typed' ||
    (attempt !== null && attempt.kind !== 'typed')
  ) {
    return Result.failure('invalid_message')
  }

  const seat = content.seats.get(playerId) ?? RACING_SEAT

  if (!mayGuess({ openClueIndex: content.openClueIndex, seat })) {
    return Result.failure(
      seat.status === 'out' ? 'player_locked_out' : 'already_buzzed'
    )
  }

  if (attempt === null) {
    round.leans.delete(playerId)
  } else {
    const graded = gradeGuess({ content, guess: attempt })

    round.leans.set(playerId, {
      attempt,
      graded: {
        said: attempt.guess,
        verdict: { isCorrect: graded?.isCorrect ?? false, kind: 'single' }
      }
    })
  }

  touch(room, now)

  return Result.success()
}

/**
 * What the open clue still holds as it closes: every pick judged on it, and
 * every line left in a field guessed for its seat on that clue at the window's end — so it races nothing, the clock
 * having run out — and flagged unsent. Run before the next clue opens and as
 * the round closes; the lines go with the clue that took them.
 */
export const closeOpenClue = (room: Room, now: number): void => {
  const round = room.round
  const content = fiveCluesOf(room)

  if (round === null || content === null) {
    return
  }

  judgeHeldPicks({ content, room, round })

  const elapsedMs = Math.min(
    elapsedRoundMs(round, now),
    clueWindowEndsAtElapsedMs(content)
  )

  for (const [playerId, { attempt }] of round.leans) {
    const seat = content.seats.get(playerId) ?? RACING_SEAT
    const graded =
      attempt.kind === 'typed' ? gradeGuess({ content, guess: attempt }) : null

    if (
      graded === null ||
      !room.players.has(playerId) ||
      !mayGuess({ openClueIndex: content.openClueIndex, seat })
    ) {
      continue
    }

    content.seats.set(
      playerId,
      seatAfterGuess({
        elapsedInClueMs: elapsedMs - content.clueOpenedAtElapsedMs,
        isCorrect: graded.isCorrect,
        mode: 'typed',
        openClueIndex: content.openClueIndex
      })
    )
    keepAttempt({ elapsedMs, graded, isUnsent: true, now, playerId, round })
  }

  round.leans.clear()
}

const isAnsweredOnScreen = (
  mode: AnswerMode
): mode is Exclude<FiveCluesMode, 'buzzer'> =>
  mode === 'choice' || mode === 'typed'

/**
 * The host's verdict on the seat that took the floor, priced by the clue open
 * as its buzz arrived: the round's clock stopped on the buzz's stamp, so the
 * clock's tenth is measured to it however long the floor was held. A miss holds
 * the seat on the shell's lockout until the next clue opens — one try a clue.
 * The caller ends the round on a right one: it was said aloud, and the whole
 * table heard it.
 */
export const judgeFiveCluesBuzz = ({
  buzzedAt,
  isCorrect,
  now,
  playerId,
  round
}: {
  /** When the server heard the buzz, the attempt's stamp on the reveal. */
  buzzedAt: number
  isCorrect: boolean
  now: number
  playerId: PlayerId
  round: Round
}): void => {
  const content = round.content

  if (content.kind !== 'fiveclues') {
    return
  }

  const elapsedMs = elapsedRoundMs(round, now)

  content.seats.set(
    playerId,
    seatAfterGuess({
      elapsedInClueMs: elapsedMs - content.clueOpenedAtElapsedMs,
      isCorrect,
      mode: 'buzzer',
      openClueIndex: content.openClueIndex
    })
  )

  if (!isCorrect) {
    round.lockedOutPlayerIds.add(playerId)
  }

  keepAttempt({
    elapsedMs,
    graded: { isCorrect, said: null },
    isUnsent: false,
    now: buzzedAt,
    playerId,
    round
  })
}

/**
 * What the shared round view and the reveal read of a seat: who answered,
 * when, and what it said — a pick as its place among the choices, which
 * every screen names in its own language, and nothing for a buzz, which was
 * said aloud: the summit names a right one.
 */
const keepAttempt = ({
  elapsedMs,
  graded,
  isUnsent,
  now,
  playerId,
  round
}: {
  elapsedMs: number
  graded: { isCorrect: boolean; said: string | null }
  /** Taken from the line left in the seat's field as the clue's window ran out. */
  isUnsent: boolean
  now: number
  playerId: PlayerId
  round: Round
}): void => {
  const held = round.attempts.find((entry) => entry.playerId === playerId)
  const entry = held ?? {
    firstGuessedAt: now,
    isUnsent: false,
    landed: [],
    lastMiss: null,
    playerId,
    scoredAfterMs: null,
    verdict: { isCorrect: false, kind: 'single' as const }
  }

  if (graded.isCorrect) {
    entry.isUnsent = isUnsent
    entry.landed = graded.said === null ? [] : [graded.said]
    entry.scoredAfterMs = elapsedMs
    entry.verdict = { isCorrect: true, kind: 'single' }
  } else if (graded.said !== null) {
    entry.lastMiss = graded.said
  }

  if (held === undefined) {
    round.attempts.push(entry)
  }
}

/**
 * Pays every seat that found, by the clue it found on and how far into that
 * clue — never by the round's whole clock, which would pay the first clue by
 * five windows and every later one by none. Found first, earliest clue first,
 * then the millisecond.
 */
export const payFiveClues = (room: Room): void => {
  const round = room.round
  const content = fiveCluesOf(room)

  if (round === null || content === null) {
    return
  }

  const awards = round.attempts.map((attempts): Award => {
    const seat = content.seats.get(attempts.playerId)

    if (seat?.status !== 'found') {
      return {
        isPerfect: false,
        isUnsent: false,
        playerId: attempts.playerId,
        points: 0,
        scoredAfterMs: null,
        speedBonus: 0,
        verdict: attempts.verdict
      }
    }

    const { points, speedBonus } = pointsForClue({
      clueDurationMs: content.clueDurationMs,
      clueIndex: seat.clueIndex,
      elapsedInClueMs: seat.elapsedInClueMs,
      paysForSpeed: round.paysForSpeed && !attempts.isUnsent
    })
    const participant = room.players.get(attempts.playerId)

    if (participant !== undefined) {
      participant.score += countedPoints(points)
    }

    return {
      isPerfect: isPerfectPay(worthOfClue(seat.clueIndex)),
      isUnsent: attempts.isUnsent,
      playerId: attempts.playerId,
      points,
      scoredAfterMs: attempts.scoredAfterMs,
      speedBonus,
      verdict: attempts.verdict
    }
  })

  round.awards = awards.toSorted((one, other) =>
    byFoundFirst({
      one: content.seats.get(one.playerId),
      other: content.seats.get(other.playerId)
    })
  )
}

const byFoundFirst = ({
  one,
  other
}: {
  one: CluesSeat | undefined
  other: CluesSeat | undefined
}): number => {
  if (one?.status !== 'found' || other?.status !== 'found') {
    return Number(one?.status !== 'found') - Number(other?.status !== 'found')
  }

  return (
    one.clueIndex - other.clueIndex ||
    one.elapsedInClueMs - other.elapsedInClueMs
  )
}

const standingOf = ({
  playerId,
  seat
}: {
  playerId: PlayerId
  seat: CluesSeat
}): CluesStanding => {
  switch (seat.status) {
    case 'found':
      return { clueIndex: seat.clueIndex, playerId, status: 'found' }
    case 'out':
      return { playerId, status: 'out' }
    case 'racing':
      return { playerId, status: 'racing' }
  }
}

const yourStandingOf = (seat: CluesSeat): YourCluesStanding => {
  switch (seat.status) {
    case 'found':
      return { clueIndex: seat.clueIndex, status: 'found' }
    case 'out':
      return { status: 'out' }
    case 'racing':
      return { guessedOnClue: seat.guessedOnClue, status: 'racing' }
  }
}

/**
 * The round as a seat, the wall or a console reads it — the console blind
 * like the rest. No clue before the clock starts, then the open ones alone, so
 * a rung still to come travels in no frame, its outline and flag files
 * included; the answer and the whole ladder only once revealed.
 */
export const fiveCluesContentView = ({
  content,
  now,
  room,
  round,
  youId
}: {
  content: FiveCluesContent
  now: number
  room: Room
  round: Round
  youId: PlayerId | null
}): Extract<RoundContent, { kind: 'fiveclues' }> => {
  const roster = round.openedWithPlayerIds
  const openClues =
    roster === null ? [] : content.ladder.slice(0, content.openClueIndex + 1)
  const isClueRunning =
    !round.revealed && roster !== null && round.runningSince !== null
  const yourSeat =
    youId !== null && roster?.has(youId) === true
      ? (content.seats.get(youId) ?? RACING_SEAT)
      : null

  return {
    answer: round.revealed
      ? { name: { ...content.answer.answer }, subject: content.subject }
      : null,
    choices: content.choices.map((choice) => ({ ...choice })),
    clueDurationMs: content.clueDurationMs,
    clues: round.revealed ? [...content.ladder] : openClues,
    kind: 'fiveclues',
    nextClueAt: isClueRunning
      ? now +
        Math.max(
          0,
          clueWindowEndsAtElapsedMs(content) - elapsedRoundMs(round, now)
        )
      : null,
    openClueIndex: content.openClueIndex,
    standings: [...(roster ?? [])]
      .filter((playerId) => room.players.has(playerId))
      .map((playerId) =>
        standingOf({
          playerId,
          seat: content.seats.get(playerId) ?? RACING_SEAT
        })
      ),
    subject: content.subject,
    yourStanding: yourSeat === null ? null : yourStandingOf(yourSeat)
  }
}
