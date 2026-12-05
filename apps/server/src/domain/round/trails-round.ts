import { Result } from '@adrienlcp/result'

import type { ProtocolErrorCode } from '@melee/protocol/error-code'
import type { PlayerId, RoundId } from '@melee/protocol/identifiers'
import {
  TRAILS_WAVE_SIZE,
  type TrailsRoundContent,
  type TrailsSide
} from '@melee/protocol/trails'

import { shuffled } from '@melee/core/helpers/random'
import { bestHitsOf } from '@melee/core/lights/hits-pay'
import { boardWavesOf } from '@melee/core/room/board-waves'
import { isPerfectPay } from '@melee/core/scoring/perfect-pay'
import { pointsFor } from '@melee/core/scoring/verdict'
import {
  TRAILS_MAX_STEPS,
  TRAILS_STEP_MS,
  trailsBoardSizeFor,
  trailsStartSpots
} from '@melee/core/trails/trails-board'
import {
  playTrails,
  trailsEndStep,
  trailsLastedOf,
  trailsNextStepAt,
  trailsStepForPress
} from '@melee/core/trails/trails-play'

import { playingSeatIds } from '@/domain/room/console-seat'
import type { Room, Round } from '@/domain/room/room'
import { touch } from '@/domain/room/room-service'

type TrailsContent = Extract<Round['content'], { kind: 'trails' }>

/**
 * How long a filed turn waits for others before every screen is sent the
 * board: short beside the step the turn already waits, long enough that eight
 * seats turning together are one snapshot rather than eight.
 */
export const TRAILS_PUBLISH_TICK_MS = 40

/** How long the last crash stays on the board before the reveal covers it. */
export const TRAILS_END_HOLD_MS = 900

export type TrailsTurnRejection = Extract<
  ProtocolErrorCode,
  'not_your_turn' | 'stale_round' | 'wrong_phase'
>

const trailsOf = (round: Round | null): TrailsContent | null =>
  round?.content.kind === 'trails' ? round.content : null

/** A board with no line yet: the lines are drawn once the round knows its duel and its wave. */
export const trailsContent = (room: Room): TrailsContent => {
  const waveIndex = room.openedEntries.filter(
    (entry) => entry.kind === 'trails'
  ).length

  return {
    columns: 0,
    endStep: 1,
    kind: 'trails',
    maxSteps: TRAILS_MAX_STEPS,
    publishDueAt: null,
    rows: 0,
    starts: [],
    stepMs: TRAILS_STEP_MS,
    stoppedAt: null,
    turns: [],
    wave: { count: 1, index: waveIndex }
  }
}

/**
 * Puts the round's lines on the board, once `openRound` has drawn its duel:
 * the duel's two seats, or the wave whose turn it is — every seat when the
 * room fits on one board. Which start each line takes is drawn.
 */
export const seatTrails = (room: Room): void => {
  const round = room.round
  const content = trailsOf(round)

  if (round === null || content === null) {
    return
  }

  const waves = boardWavesOf({
    seatIds: [...playingSeatIds(room)],
    size: TRAILS_WAVE_SIZE
  })
  const waveIndex = content.wave.index % waves.length
  const seatIds =
    round.duel === null
      ? (waves[waveIndex] ?? [])
      : round.duel.seatIds.filter((seatId) => room.players.has(seatId))
  const size = trailsBoardSizeFor(seatIds.length)
  const spots = trailsStartSpots({ ...size, count: seatIds.length })

  content.columns = size.columns
  content.rows = size.rows
  content.wave =
    round.duel === null
      ? { count: waves.length, index: waveIndex }
      : { count: 1, index: 0 }
  content.starts = shuffled(seatIds).flatMap((playerId, index) => {
    const spot = spots[index]

    return spot === undefined ? [] : [{ ...spot, playerId }]
  })
  content.endStep = trailsEndStep(content)
}

/** The seats on the board: the round waits for these and pays these alone. */
export const trailsSeatIds = (round: Round): Set<PlayerId> | null => {
  const content = trailsOf(round)

  return content === null
    ? null
    : new Set(content.starts.map(({ playerId }) => playerId))
}

/** The end step's time, and the last crash held a moment on the board. */
export const trailsOpenPhaseMs = (content: TrailsContent): number =>
  content.endStep * content.stepMs + TRAILS_END_HOLD_MS

/**
 * Server time of move nought, read off the round's own clock so a pause or the
 * console away stops the board and it resumes where it was. Before the clock
 * starts it is the countdown's end.
 */
export const boardOpensAtOf = ({
  now,
  round
}: {
  now: number
  round: Round
}): number =>
  round.runningSince !== null
    ? round.runningSince - round.elapsedMs
    : round.elapsedMs === 0 && round.startsAt !== null
      ? round.startsAt
      : now - round.elapsedMs

/**
 * A turn, stamped on arrival: filed on the move after the next one the
 * board's clock has not played, behind any turn of the seat's still waiting.
 * A press that turns nothing — the line already out, two waiting, the round
 * closed — is an outcome rather than a refusal: an honest thumb sends those.
 * Only a press that could never have been the seat's is refused.
 *
 * A filed turn arms the next publish instead of publishing: `true` when this
 * turn is the one that armed it, so the caller commits the wake.
 */
export const registerTrailsTurn = ({
  elapsedMs,
  now,
  playerId,
  room,
  roundId,
  side
}: {
  /** How long the board has run on the round's own clock: nought during the countdown. */
  elapsedMs: number
  now: number
  playerId: PlayerId
  room: Room
  roundId: RoundId
  side: TrailsSide
}): Result<{ armsPublish: boolean; isFiled: boolean }, TrailsTurnRejection> => {
  const round = room.round
  const content = trailsOf(round)

  if (round === null || content === null) {
    return Result.failure('wrong_phase')
  }

  if (round.id !== roundId) {
    return Result.failure('stale_round')
  }

  if (!content.starts.some((start) => start.playerId === playerId)) {
    return Result.failure('not_your_turn')
  }

  const unfiled = Result.success({ armsPublish: false, isFiled: false })

  if (room.phase !== 'countdown' && room.phase !== 'playing') {
    return unfiled
  }

  const nextStep = trailsNextStepAt({ elapsedMs, stepMs: content.stepMs })

  if (nextStep > content.endStep) {
    return unfiled
  }

  const line = playTrails({
    ...content,
    toStep: nextStep - 1
  }).lines.find((candidate) => candidate.playerId === playerId)

  if (line === undefined || line.crash !== null) {
    return unfiled
  }

  const step = trailsStepForPress({
    nextStep,
    waitingSteps: content.turns
      .filter((turn) => turn.playerId === playerId && turn.step >= nextStep)
      .map((turn) => turn.step)
  })

  if (step === null) {
    return unfiled
  }

  content.turns.push({ playerId, side, step })
  content.endStep = trailsEndStep(content)
  touch(room, now)

  const armsPublish = content.publishDueAt === null

  if (armsPublish) {
    content.publishDueAt = now + TRAILS_PUBLISH_TICK_MS
  }

  return Result.success({ armsPublish, isFiled: true })
}

/** When the turns filed since the last tick are due on every screen, or `null` with nothing new. */
export const trailsPublishDueAt = (room: Room): number | null =>
  trailsOf(room.round)?.publishDueAt ?? null

export const settleTrailsPublish = (room: Room): void => {
  const content = trailsOf(room.round)

  if (content !== null) {
    content.publishDueAt = null
  }
}

/**
 * Stops the board where the round closed — its end, or the move the host cut
 * it short on — and pays every line its moves on the board over the longest,
 * a seat that left the room excepted. The clock pays nothing: two lines out on
 * the same move did the same thing.
 */
export const payTrails = ({
  elapsedMs,
  room
}: {
  elapsedMs: number
  room: Room
}): void => {
  const round = room.round
  const content = trailsOf(round)

  if (round === null || content === null) {
    return
  }

  const reached = Math.max(
    0,
    Math.min(content.endStep, Math.floor(elapsedMs / content.stepMs))
  )
  const play = playTrails({ ...content, toStep: reached })
  const lasted = trailsLastedOf({ endStep: reached, lines: play.lines })
  const seatIds = content.starts
    .map(({ playerId }) => playerId)
    .filter((playerId) => room.players.has(playerId))
  const bestHits = bestHitsOf(seatIds.map((seatId) => lasted.get(seatId) ?? 0))

  content.stoppedAt = reached
  content.publishDueAt = null
  round.awards = seatIds.map((playerId) => {
    const verdict = {
      bestHits,
      hits: lasted.get(playerId) ?? 0,
      kind: 'count' as const
    }
    const points = pointsFor(verdict)
    const participant = room.players.get(playerId)

    if (participant !== undefined) {
      participant.score += points
    }

    return {
      isPerfect: isPerfectPay(points),
      isUnsent: false,
      playerId,
      points,
      scoredAfterMs: null,
      speedBonus: 0,
      verdict
    }
  })
}

/** The same on every view, the wall, the console and every seat: a board of lines has no answer. */
export const trailsContentView = ({
  content,
  now,
  round
}: {
  content: TrailsContent
  now: number
  round: Round
}): TrailsRoundContent => ({
  columns: content.columns,
  kind: 'trails',
  maxSteps: content.maxSteps,
  opensAt: boardOpensAtOf({ now, round }),
  rows: content.rows,
  starts: content.starts.map((start) => ({ ...start })),
  stepMs: content.stepMs,
  stoppedAt: content.stoppedAt,
  turns: content.turns.map((turn) => ({ ...turn })),
  wave: { ...content.wave }
})
