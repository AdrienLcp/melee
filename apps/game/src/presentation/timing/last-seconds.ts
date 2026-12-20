import { useEffect, useEffectEvent, useRef } from 'react'

import type { RoomPhase, RoundView } from '@melee/protocol/room'

import {
  type ClockEstimate,
  millisecondsUntil
} from '@melee/core/time/clock-sync'

import { nowMs } from '@/infrastructure/clock'

/**
 * What is counting down on screen right now:
 * - `countdown` — the count into a round, to its first note
 * - `round` — the round's own clock, which a buzz pauses
 * - `floor` — the window a buzz holds the floor for
 */
export type DeadlineKind = 'countdown' | 'floor' | 'round'

export type Deadline = {
  /** What stays the same across re-delivered snapshots of one countdown. */
  id: string
  kind: DeadlineKind
  /** Read once per snapshot; the hook counts the rest itself. */
  remainingMs: number
}

/** The fields of any role's view a deadline is read from. */
export type TimedView = {
  isHostConnected: boolean
  isPaused: boolean
  phase: RoomPhase
  round: Pick<
    RoundView,
    'activeBuzz' | 'content' | 'durationMs' | 'id' | 'startsAt'
  > | null
  roundElapsedMs: number
}

/**
 * When the round's open phase ends, as round time, and `null` once it has no
 * clock left. A Petit Bac runs its vote inside `playing` on a clock that keeps
 * counting, so the sheets closing — on the clock or a stop's grace — is the
 * end, and what follows must not tick the round's last seconds over the vote.
 */
const openPhaseEndOf = (
  round: NonNullable<TimedView['round']>
): { endsAtElapsedMs: number; key: string } | null => {
  if (round.durationMs === null) {
    return null
  }

  if (round.content.kind !== 'petitbac') {
    return { endsAtElapsedMs: round.durationMs, key: 'clock' }
  }

  if (round.content.sheetsClosed) {
    return null
  }

  const stopAt = round.content.stopClosesAtElapsedMs

  return stopAt === null || stopAt >= round.durationMs
    ? { endsAtElapsedMs: round.durationMs, key: 'clock' }
    : { endsAtElapsedMs: stopAt, key: `stop:${stopAt}` }
}

/**
 * `null` whenever nothing counts down — a round with no clock, a floor held
 * until the host judges, and a round the server froze because its host left
 * or paused it.
 *
 * The round's clock is the server's count of time consumed rather than a
 * deadline, because a buzz pauses it: the deadline only exists between two
 * snapshots, as now plus what is left.
 */
export const currentDeadline = ({
  clock,
  view
}: {
  clock: ClockEstimate | null
  view: TimedView
}): Deadline | null => {
  const round = view.round

  if (round === null || view.isPaused) {
    return null
  }

  if (view.phase === 'countdown' && round.startsAt !== null) {
    return {
      id: `countdown:${round.id}:${round.startsAt}`,
      kind: 'countdown',
      remainingMs: millisecondsUntil(clock, round.startsAt, nowMs())
    }
  }

  const openPhaseEnd = openPhaseEndOf(round)

  if (
    view.phase === 'playing' &&
    view.isHostConnected &&
    openPhaseEnd !== null
  ) {
    return {
      id: `round:${round.id}:${openPhaseEnd.key}`,
      kind: 'round',
      remainingMs: Math.max(
        0,
        openPhaseEnd.endsAtElapsedMs - view.roundElapsedMs
      )
    }
  }

  const buzz = round.activeBuzz

  if (view.phase === 'buzzed' && buzz !== null && buzz.expiresAt !== null) {
    return {
      id: `floor:${buzz.atServerTime}`,
      kind: 'floor',
      remainingMs: millisecondsUntil(clock, buzz.expiresAt, nowMs())
    }
  }

  return null
}

/**
 * How close to its end a countdown may vanish and still count as having run
 * out: the snapshot that ends a round can land before this screen's own count
 * reaches nought, and a round everyone answered early must not sound as if
 * time had run out.
 */
const RAN_OUT_WITHIN_MS = 400

/**
 * The last whole seconds still ahead of a countdown `remainingMs` from its
 * end, counted down from `fromSecond`: a second already begun is gone, since
 * one struck late is heard crowding the next.
 */
export const secondsAhead = ({
  fromSecond,
  remainingMs
}: {
  fromSecond: number
  remainingMs: number
}): number[] =>
  Array.from({ length: fromSecond }, (_, index) => fromSecond - index).filter(
    (second) => second * 1_000 <= remainingMs
  )

type Marks = {
  endsAt: number
  hasEnded: boolean
  kind: DeadlineKind
}

/**
 * Lays out a countdown **once**, as it first appears: `onStart` with what is
 * left — where the speaker schedules every tone on the audio clock — then
 * `onSecond` as each of the last `fromSecond` whole seconds begins, and
 * `onEnd` once when it runs out, on this screen's count or on the snapshot
 * that closes it, whichever lands first. Keyed by the deadline's id alone: a
 * render or a pong re-reading the same countdown moves nothing, and a
 * countdown that goes — a pause, a buzz, the round dropped — cancels what is
 * left of it.
 */
export const useLastSeconds = ({
  deadline,
  fromSecond,
  onEnd,
  onSecond,
  onStart
}: {
  deadline: Deadline | null
  fromSecond: number
  onEnd: (kind: DeadlineKind) => void
  onSecond?: (second: number, kind: DeadlineKind) => void
  /** Returns what cancels whatever it scheduled. */
  onStart?: (start: {
    kind: DeadlineKind
    remainingMs: number
  }) => (() => void) | undefined
}): void => {
  const marksRef = useRef<Marks | null>(null)
  const end = useEffectEvent(onEnd)
  const mark = useEffectEvent((second: number, kind: DeadlineKind) => {
    onSecond?.(second, kind)
  })
  const start = useEffectEvent((kind: DeadlineKind, remainingMs: number) =>
    onStart?.({ kind, remainingMs })
  )
  const readRemainingMs = useEffectEvent(() => deadline?.remainingMs ?? 0)
  const id = deadline?.id ?? null
  const kind = deadline?.kind ?? null

  useEffect(() => {
    const previous = marksRef.current

    if (id === null || kind === null) {
      if (
        previous !== null &&
        !previous.hasEnded &&
        previous.endsAt - nowMs() < RAN_OUT_WITHIN_MS
      ) {
        end(previous.kind)
      }

      marksRef.current = null

      return
    }

    const remainingMs = readRemainingMs()
    const marks: Marks = {
      endsAt: nowMs() + remainingMs,
      hasEnded: false,
      kind
    }

    marksRef.current = marks

    const cancel = start(kind, remainingMs)
    const timers = secondsAhead({ fromSecond, remainingMs }).map((second) =>
      window.setTimeout(
        () => {
          mark(second, kind)
        },
        remainingMs - second * 1_000
      )
    )

    timers.push(
      window.setTimeout(() => {
        marks.hasEnded = true
        end(kind)
      }, remainingMs)
    )

    return () => {
      for (const timer of timers) {
        window.clearTimeout(timer)
      }

      cancel?.()
    }
  }, [fromSecond, id, kind])
}
