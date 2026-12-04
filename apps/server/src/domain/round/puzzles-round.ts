import { Result } from '@adrienlcp/result'

import type { ProtocolErrorCode } from '@melee/protocol/error-code'
import type { PuzzlesSettings } from '@melee/protocol/game'
import type { PlayerId, RoundId } from '@melee/protocol/identifiers'
import {
  PUZZLE_BOARD_COUNT,
  type PuzzlesRoundContent
} from '@melee/protocol/puzzles'
import type { BoardsVerdict } from '@melee/protocol/scoring'
import type { SlidingBoard, SlidingMove } from '@melee/protocol/sliding-blocks'

import { isSolved, slid } from '@melee/core/puzzles/sliding-blocks/board'
import {
  type DealtSlidingBoard,
  dealSlidingBoard,
  type SlidingDifficulty,
  wayCovered
} from '@melee/core/puzzles/sliding-blocks/deal'
import { reachOf, shortestWay } from '@melee/core/puzzles/sliding-blocks/solver'
import { hasJoinedAfterStart } from '@melee/core/round/round-roster'
import { isPerfectPay } from '@melee/core/scoring/perfect-pay'
import { clockedPay } from '@melee/core/scoring/speed-bonus'
import { isPaidForSpeed, pointsFor } from '@melee/core/scoring/verdict'

import type { PuzzleRace, Room, Round } from '@/domain/room/room'
import { touch } from '@/domain/room/room-service'

type PuzzlesContent = Extract<Round['content'], { kind: 'puzzles' }>

export type PuzzleSlideRejection = Extract<
  ProtocolErrorCode,
  'illegal_move' | 'joined_mid_round' | 'stale_round' | 'wrong_phase'
>

/**
 * How long the boards stay open here after every screen's clock reads zero:
 * the slide that clears a board in the last moment has a trip to make, and it
 * lands rather than vanishing with the round. The clock pays nothing in it.
 */
export const PUZZLES_IN_FLIGHT_GRACE_MS = 500

/** The difficulty of each of the round's boards, by its place. */
const DIFFICULTIES: readonly SlidingDifficulty[] = ['easy', 'medium', 'hard']

/** How many deals a board tries before falling back on the board before it. */
const DEAL_TRIES = 3

const dealAt = (difficulty: SlidingDifficulty): DealtSlidingBoard | null => {
  for (let tries = 0; tries < DEAL_TRIES; tries++) {
    const dealt = dealSlidingBoard({ difficulty })

    if (dealt !== null) {
      return dealt
    }
  }

  return null
}

/**
 * A round on its easy board, or `null` when no deal found one. The two others
 * are dealt by `dealRemainingBoards` once the opening frame is out: a hard
 * deal can take a second, and the room is not held for it.
 */
export const puzzlesContent = ({
  openedRounds,
  settings
}: {
  /** How many rounds of this game the evening opened before, so ticked puzzles take turns. */
  openedRounds: number
  settings: PuzzlesSettings
}): PuzzlesContent | null => {
  const easy = dealAt('easy')
  const puzzle =
    settings.puzzles[openedRounds % settings.puzzles.length] ?? 'slidingBlocks'

  return easy === null
    ? null
    : {
        boards: [
          easy,
          ...Array.from({ length: PUZZLE_BOARD_COUNT - 1 }, () => null)
        ],
        kind: 'puzzles',
        puzzle,
        replay: null,
        seats: new Map()
      }
}

/**
 * Deals every board the round still owes, each falling back on the board
 * before it when no deal of its difficulty is found — a board twice over is a
 * round played, where a board missing is a round stuck. `true` when it dealt
 * one, so the caller sends the seats waiting on it their board.
 */
export const dealRemainingBoards = (room: Room): boolean => {
  const content = room.round?.content

  if (content?.kind !== 'puzzles') {
    return false
  }

  let hasDealt = false

  DIFFICULTIES.forEach((difficulty, index) => {
    if (content.boards[index] === null) {
      content.boards[index] =
        dealAt(difficulty) ?? content.boards[index - 1] ?? null
      hasDealt = true
    }
  })

  return hasDealt
}

const raceOf = (content: PuzzlesContent, playerId: PlayerId): PuzzleRace =>
  content.seats.get(playerId) ?? {
    board: null,
    cleared: 0,
    lastClearedAfterMs: null
  }

/** The board a seat holds now: as its slides left it, as dealt, or `null` once it cleared all three or while the next is being dealt. */
const boardInHand = (
  content: PuzzlesContent,
  race: PuzzleRace
): SlidingBoard | null =>
  race.board ?? content.boards[race.cleared]?.board ?? null

/**
 * A slide arriving from a seat, checked against the seat's own board and
 * applied. `cleared` when it brought the marked block to the door: the seat is
 * on its next board, which every screen is told.
 */
export const registerPuzzleSlide = ({
  board,
  elapsedMs,
  move,
  now,
  playerId,
  room,
  roundId
}: {
  board: number
  /** How far into the round the slide landed, on the round's own clock. */
  elapsedMs: number
  move: SlidingMove
  now: number
  playerId: PlayerId
  room: Room
  roundId: RoundId
}): Result<{ cleared: boolean }, PuzzleSlideRejection> => {
  const round = room.round

  if (round === null || round.content.kind !== 'puzzles') {
    return Result.failure('wrong_phase')
  }

  if (round.id !== roundId) {
    return Result.failure('stale_round')
  }

  if (room.phase !== 'playing') {
    return Result.failure('wrong_phase')
  }

  if (
    hasJoinedAfterStart({
      openedWithPlayerIds: round.openedWithPlayerIds,
      playerId
    })
  ) {
    return Result.failure('joined_mid_round')
  }

  const content = round.content
  const race = raceOf(content, playerId)
  const inHand = boardInHand(content, race)
  const next =
    race.cleared === board && inHand !== null
      ? slid({ board: inHand, move })
      : null

  if (next === null) {
    return Result.failure('illegal_move')
  }

  const cleared = isSolved(next)

  content.seats.set(
    playerId,
    cleared
      ? {
          board: null,
          cleared: race.cleared + 1,
          lastClearedAfterMs: elapsedMs
        }
      : { ...race, board: next }
  )
  touch(room, now)

  return Result.success({ cleared })
}

/** The seats the round opened on, the ones still in the room, in the order they sat. */
const solvingSeatIds = (room: Room, round: Round): PlayerId[] =>
  [...room.players.keys()].filter(
    (playerId) => round.openedWithPlayerIds?.has(playerId) === true
  )

/** Whether every seat the round waits for has cleared all three boards. */
export const hasEverySeatCleared = ({
  content,
  expectedIds
}: {
  content: PuzzlesContent
  expectedIds: readonly PlayerId[]
}): boolean =>
  expectedIds.length > 0 &&
  expectedIds.every(
    (playerId) => raceOf(content, playerId).cleared >= PUZZLE_BOARD_COUNT
  )

/** A seat's round at the bell: the boards it cleared and the way it covered on the one in hand. */
const verdictOf = ({
  content,
  coveredOf,
  race
}: {
  content: PuzzlesContent
  coveredOf: (index: number, inHand: SlidingBoard) => number
  race: PuzzleRace
}): BoardsVerdict => {
  const inHand = boardInHand(content, race)

  return {
    cleared: race.cleared,
    covered:
      race.cleared >= PUZZLE_BOARD_COUNT || inHand === null
        ? 0
        : coveredOf(race.cleared, inHand),
    kind: 'boards'
  }
}

/**
 * Pays every seat the round opened on, a seat that never slid included, so the
 * reveal lists the whole table. A seat that cleared all three earned the round
 * and the clock settles it by when it cleared the last; every other seat keeps
 * nine tenths of what it covered, as an imperfect answer does everywhere.
 */
export const payPuzzles = (room: Room): void => {
  const round = room.round

  if (round?.content.kind !== 'puzzles') {
    return
  }

  const content = round.content
  // One walk per dealt board, and only for a board some seat holds at the bell.
  const reaches = new Map<number, ReturnType<typeof reachOf>>()
  const coveredOf = (index: number, inHand: SlidingBoard): number => {
    const dealt = content.boards[index]

    if (dealt == null) {
      return 0
    }

    if (!reaches.has(index)) {
      reaches.set(index, reachOf(dealt.board))
    }

    const atBell = reaches.get(index)?.distanceOf(inHand) ?? null

    return atBell === null ? 0 : wayCovered({ atBell, atDeal: dealt.shortest })
  }

  const last = content.boards.at(-1) ?? null
  const way = last === null ? null : shortestWay(last.board)

  content.replay =
    last !== null && way !== null ? { board: last.board, way } : null
  round.awards = solvingSeatIds(room, round).map((playerId) => {
    const race = raceOf(content, playerId)
    const verdict = verdictOf({ content, coveredOf, race })
    const earned = pointsFor(verdict)
    const isPerfect = isPerfectPay(earned)
    const isClocked =
      round.paysForSpeed && isPaidForSpeed(verdict) && round.durationMs !== null
    const { points, speedBonus } =
      isClocked && round.durationMs !== null
        ? clockedPay({
            earned,
            elapsedMs: isPerfect ? race.lastClearedAfterMs : null,
            roundDurationMs: round.durationMs
          })
        : { points: earned, speedBonus: 0 }
    const participant = room.players.get(playerId)

    if (participant !== undefined) {
      participant.score += points
    }

    return {
      isPerfect,
      isUnsent: false,
      playerId,
      points,
      scoredAfterMs: isClocked && isPerfect ? race.lastClearedAfterMs : null,
      speedBonus,
      verdict
    }
  })
}

/** How long the round's clock runs: the boards' time, then the last slides still in the air. */
export const puzzlesOpenPhaseMs = (round: Round): number | null =>
  round.durationMs === null
    ? null
    : round.durationMs + PUZZLES_IN_FLIGHT_GRACE_MS

/**
 * The round as a seat, the wall and the console read it. Every screen reads
 * which board each seat is on; the reader reads its own board in hand, and
 * nothing else of a board — save in a duel, where the room watches both — and
 * the reveal replays the last board's shortest way.
 */
export const puzzlesContentView = ({
  content,
  room,
  round,
  youId
}: {
  content: PuzzlesContent
  room: Room
  round: Round
  youId: PlayerId | null
}): PuzzlesRoundContent => {
  const yourRace =
    youId !== null && round.openedWithPlayerIds?.has(youId) === true
      ? raceOf(content, youId)
      : null

  return {
    duelBoards:
      round.duel === null
        ? null
        : round.duel.seatIds.map((playerId) => ({
            board: boardInHand(content, raceOf(content, playerId)),
            playerId
          })),
    kind: 'puzzles',
    puzzle: content.puzzle,
    replay: round.revealed ? content.replay : null,
    seats: solvingSeatIds(room, round).map((playerId) => ({
      cleared: raceOf(content, playerId).cleared,
      playerId
    })),
    you:
      yourRace === null
        ? null
        : {
            board: boardInHand(content, yourRace),
            cleared: yourRace.cleared
          }
  }
}
