import { Result } from '@adrienlcp/result'

import type { ProtocolErrorCode } from '@melee/protocol/error-code'
import type { PuzzlesSettings } from '@melee/protocol/game'
import type { PlayerId, RoundId } from '@melee/protocol/identifiers'
import type { LinksMove } from '@melee/protocol/links'
import type { OneStrokeMove } from '@melee/protocol/one-stroke'
import type { PipesMove } from '@melee/protocol/pipes'
import {
  PUZZLE_BOARD_COUNT,
  type PuzzleKind,
  type PuzzlesRoundContent
} from '@melee/protocol/puzzles'
import type { BoardsVerdict } from '@melee/protocol/scoring'
import type { SlidingMove } from '@melee/protocol/sliding-blocks'
import type { SlidingTilesMove } from '@melee/protocol/sliding-tiles'
import type { TilingMove } from '@melee/protocol/tiling'

import {
  type DealtPuzzleBoard,
  PUZZLE_DIFFICULTIES,
  type PuzzleDifficulty,
  type PuzzleRules,
  wayCovered
} from '@melee/core/puzzles/puzzle-rules'
import {
  LINKS_RULES,
  ONE_STROKE_RULES,
  PIPES_RULES,
  SLIDING_BLOCKS_RULES,
  SLIDING_TILES_RULES,
  TILING_RULES
} from '@melee/core/puzzles/rules'
import { hasJoinedAfterStart } from '@melee/core/round/round-roster'
import { isPerfectPay } from '@melee/core/scoring/perfect-pay'
import { clockedPay } from '@melee/core/scoring/speed-bonus'
import { isPaidForSpeed, pointsFor } from '@melee/core/scoring/verdict'

import type { PuzzleRace, PuzzlesRound, Room, Round } from '@/domain/room/room'
import { touch } from '@/domain/room/room-service'

type PuzzlesContent = Extract<Round['content'], { kind: 'puzzles' }>

/** A puzzles round whatever its puzzle, as the code every puzzle shares reads it. */
type AnyPuzzlesRound<TBoard, TMove> = PuzzlesRound<PuzzleKind, TBoard, TMove>

/** What a seat sent: a slide on sliding blocks, a press on pipes, a piece laid on tiling, a dot on one stroke,
 * a path on links, a cell on sliding tiles. */
export type PuzzleMove =
  | { move: SlidingMove; puzzle: 'slidingBlocks' }
  | { move: PipesMove; puzzle: 'pipes' }
  | { move: TilingMove; puzzle: 'tiling' }
  | { move: OneStrokeMove; puzzle: 'oneStroke' }
  | { move: LinksMove; puzzle: 'links' }
  | { move: SlidingTilesMove; puzzle: 'slidingTiles' }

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

/** How many deals a board tries before falling back on the board before it. */
const DEAL_TRIES = 3

const dealAt = <TBoard, TMove>({
  difficulty,
  rules
}: {
  difficulty: PuzzleDifficulty
  rules: PuzzleRules<TBoard, TMove>
}): DealtPuzzleBoard<TBoard> | null => {
  for (let tries = 0; tries < DEAL_TRIES; tries++) {
    const dealt = rules.deal(difficulty)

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
  const puzzle =
    settings.puzzles[openedRounds % settings.puzzles.length] ?? 'slidingBlocks'

  switch (puzzle) {
    case 'pipes':
      return openedOn({ puzzle, rules: PIPES_RULES })
    case 'tiling':
      return openedOn({ puzzle, rules: TILING_RULES })
    case 'oneStroke':
      return openedOn({ puzzle, rules: ONE_STROKE_RULES })
    case 'links':
      return openedOn({ puzzle, rules: LINKS_RULES })
    case 'slidingTiles':
      return openedOn({ puzzle, rules: SLIDING_TILES_RULES })
    case 'slidingBlocks':
      return openedOn({ puzzle, rules: SLIDING_BLOCKS_RULES })
  }
}

const openedOn = <TPuzzle extends PuzzleKind, TBoard, TMove>({
  puzzle,
  rules
}: {
  puzzle: TPuzzle
  rules: PuzzleRules<TBoard, TMove>
}): PuzzlesRound<TPuzzle, TBoard, TMove> | null => {
  const easy = dealAt({ difficulty: 'easy', rules })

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

  switch (content.puzzle) {
    case 'pipes':
      return dealtRemaining({ content, rules: PIPES_RULES })
    case 'tiling':
      return dealtRemaining({ content, rules: TILING_RULES })
    case 'oneStroke':
      return dealtRemaining({ content, rules: ONE_STROKE_RULES })
    case 'links':
      return dealtRemaining({ content, rules: LINKS_RULES })
    case 'slidingTiles':
      return dealtRemaining({ content, rules: SLIDING_TILES_RULES })
    case 'slidingBlocks':
      return dealtRemaining({ content, rules: SLIDING_BLOCKS_RULES })
  }
}

const dealtRemaining = <TBoard, TMove>({
  content,
  rules
}: {
  content: AnyPuzzlesRound<TBoard, TMove>
  rules: PuzzleRules<TBoard, TMove>
}): boolean => {
  let hasDealt = false

  PUZZLE_DIFFICULTIES.forEach((difficulty, index) => {
    if (content.boards[index] === null) {
      content.boards[index] =
        dealAt({ difficulty, rules }) ?? content.boards[index - 1] ?? null
      hasDealt = true
    }
  })

  return hasDealt
}

const raceOf = <TBoard>(
  content: AnyPuzzlesRound<TBoard, unknown>,
  playerId: PlayerId
): PuzzleRace<TBoard> =>
  content.seats.get(playerId) ?? {
    board: null,
    cleared: 0,
    lastClearedAfterMs: null
  }

/** The board a seat holds now: as its slides left it, as dealt, or `null` once it cleared all three or while the next is being dealt. */
const boardInHand = <TBoard>(
  content: AnyPuzzlesRound<TBoard, unknown>,
  race: PuzzleRace<TBoard>
): TBoard | null => race.board ?? content.boards[race.cleared]?.board ?? null

/**
 * A move arriving from a seat, checked against the seat's own board and
 * applied. `cleared` when it solved the board: the seat is on its next board,
 * which every screen is told. A move of the other puzzle is refused as one the
 * board does not allow.
 */
export const registerPuzzleMove = ({
  board,
  elapsedMs,
  now,
  play,
  playerId,
  room,
  roundId
}: {
  board: number
  /** How far into the round the move landed, on the round's own clock. */
  elapsedMs: number
  now: number
  play: PuzzleMove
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

  const cleared = appliedOfItsPuzzle({
    board,
    content: round.content,
    elapsedMs,
    play,
    playerId
  })

  if (cleared === null) {
    return Result.failure('illegal_move')
  }

  touch(room, now)

  return Result.success({ cleared })
}

/** A move applied when it is of the round's puzzle; `null` for one of another, as a move the board does not allow. */
const appliedOfItsPuzzle = ({
  content,
  play,
  ...rest
}: {
  board: number
  content: PuzzlesContent
  elapsedMs: number
  play: PuzzleMove
  playerId: PlayerId
}): boolean | null => {
  if (content.puzzle === 'pipes' && play.puzzle === 'pipes') {
    return applied({ ...rest, content, move: play.move, rules: PIPES_RULES })
  }

  if (content.puzzle === 'tiling' && play.puzzle === 'tiling') {
    return applied({ ...rest, content, move: play.move, rules: TILING_RULES })
  }

  if (content.puzzle === 'oneStroke' && play.puzzle === 'oneStroke') {
    return applied({
      ...rest,
      content,
      move: play.move,
      rules: ONE_STROKE_RULES
    })
  }

  if (content.puzzle === 'links' && play.puzzle === 'links') {
    return applied({ ...rest, content, move: play.move, rules: LINKS_RULES })
  }

  if (content.puzzle === 'slidingTiles' && play.puzzle === 'slidingTiles') {
    return applied({
      ...rest,
      content,
      move: play.move,
      rules: SLIDING_TILES_RULES
    })
  }

  if (content.puzzle === 'slidingBlocks' && play.puzzle === 'slidingBlocks') {
    return applied({
      ...rest,
      content,
      move: play.move,
      rules: SLIDING_BLOCKS_RULES
    })
  }

  return null
}

/** The move applied to the seat's board in hand: whether it cleared it, or `null` when the board does not allow it. */
const applied = <TBoard, TMove>({
  board,
  content,
  elapsedMs,
  move,
  playerId,
  rules
}: {
  board: number
  content: AnyPuzzlesRound<TBoard, TMove>
  elapsedMs: number
  move: TMove
  playerId: PlayerId
  rules: PuzzleRules<TBoard, TMove>
}): boolean | null => {
  const race = raceOf(content, playerId)
  const inHand = boardInHand(content, race)
  const next =
    race.cleared === board && inHand !== null
      ? rules.moved({ board: inHand, move })
      : null

  if (next === null) {
    return null
  }

  const cleared = rules.isSolved(next)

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

  return cleared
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
    (playerId) =>
      (content.seats.get(playerId)?.cleared ?? 0) >= PUZZLE_BOARD_COUNT
  )

/** A seat's round at the bell: the boards it cleared and the way it covered on the one in hand. */
const verdictOf = <TBoard>({
  content,
  coveredOf,
  race
}: {
  content: AnyPuzzlesRound<TBoard, unknown>
  coveredOf: (index: number, inHand: TBoard) => number
  race: PuzzleRace<TBoard>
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
 * Works out the reveal's replay, and reads each seat's round at the bell. One
 * measure per dealt board, and only for a board some seat holds: sliding
 * blocks walks the deal's whole reach to answer.
 */
const verdictsAtBell = <TBoard, TMove>({
  content,
  rules
}: {
  content: AnyPuzzlesRound<TBoard, TMove>
  rules: PuzzleRules<TBoard, TMove>
}): ((playerId: PlayerId) => {
  race: PuzzleRace<TBoard>
  verdict: BoardsVerdict
}) => {
  const measures = new Map<number, (board: TBoard) => number | null>()
  const coveredOf = (index: number, inHand: TBoard): number => {
    const dealt = content.boards[index]

    if (dealt == null) {
      return 0
    }

    const measure = measures.get(index) ?? rules.distanceFrom(dealt.board)

    measures.set(index, measure)

    const atBell = measure(inHand)

    return atBell === null ? 0 : wayCovered({ atBell, atDeal: dealt.shortest })
  }
  const last = content.boards.at(-1) ?? null
  const way = last === null ? null : rules.shortestWay(last.board)

  content.replay =
    last !== null && way !== null ? { board: last.board, way } : null

  return (playerId) => {
    const race = raceOf(content, playerId)

    return { race, verdict: verdictOf({ content, coveredOf, race }) }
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

  const verdicts = verdictsOfItsPuzzle(round.content)

  round.awards = solvingSeatIds(room, round).map((playerId) => {
    const { race, verdict } = verdicts(playerId)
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

const verdictsOfItsPuzzle = (
  content: PuzzlesContent
): ((playerId: PlayerId) => {
  race: PuzzleRace<unknown>
  verdict: BoardsVerdict
}) => {
  switch (content.puzzle) {
    case 'pipes':
      return verdictsAtBell({ content, rules: PIPES_RULES })
    case 'tiling':
      return verdictsAtBell({ content, rules: TILING_RULES })
    case 'oneStroke':
      return verdictsAtBell({ content, rules: ONE_STROKE_RULES })
    case 'links':
      return verdictsAtBell({ content, rules: LINKS_RULES })
    case 'slidingTiles':
      return verdictsAtBell({ content, rules: SLIDING_TILES_RULES })
    case 'slidingBlocks':
      return verdictsAtBell({ content, rules: SLIDING_BLOCKS_RULES })
  }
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
  const seen = { room, round, youId }

  switch (content.puzzle) {
    case 'pipes':
      return { ...viewOf({ ...seen, content }), puzzle: content.puzzle }
    case 'tiling':
      return { ...viewOf({ ...seen, content }), puzzle: content.puzzle }
    case 'oneStroke':
      return { ...viewOf({ ...seen, content }), puzzle: content.puzzle }
    case 'links':
      return { ...viewOf({ ...seen, content }), puzzle: content.puzzle }
    case 'slidingTiles':
      return { ...viewOf({ ...seen, content }), puzzle: content.puzzle }
    case 'slidingBlocks':
      return { ...viewOf({ ...seen, content }), puzzle: content.puzzle }
  }
}

const viewOf = <TBoard, TMove>({
  content,
  room,
  round,
  youId
}: {
  content: AnyPuzzlesRound<TBoard, TMove>
  room: Room
  round: Round
  youId: PlayerId | null
}) => {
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
    kind: 'puzzles' as const,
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
