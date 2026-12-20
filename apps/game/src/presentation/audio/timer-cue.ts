import type { ClockEstimate } from '@melee/core/time/clock-sync'

import {
  currentDeadline,
  type DeadlineKind,
  secondsAhead,
  type TimedView,
  useLastSeconds
} from '@/presentation/timing/last-seconds'

import { audibleCueContext, SILENT_GAIN } from './cue-audio'

/** Five is what a room counts aloud along with; ten would talk over the round. */
const TICKING_FROM_SECOND = 5

/**
 * A clock tick, not a note: high enough to sit above the clip, long and loud
 * enough to carry over the soundtrack on a television across the room, and a
 * fifth higher on the last second so the ear hears the end arriving.
 */
const TICK_HZ = 1_320
const LAST_TICK_HZ = 1_980
const TICK_PEAK_GAIN = 0.3
const TICK_LENGTH_S = 0.1

/** The count's nought, lower and longer than its seconds: the round is on. */
const GO_HZ = 880
const GO_PEAK_GAIN = 0.35
const GO_LENGTH_S = 0.4

/**
 * The snapshot opening the round can land a hair before this screen's own
 * nought, on a clock estimate a few milliseconds off: the go that close to it
 * is the round starting, not a count called off.
 */
const GO_KEPT_WITHIN_S = 0.4

/** Falling, where the buzz cue's fifth is held: the room hears *over*, not *someone*. */
const TIME_UP_TONES_HZ = [660, 440] as const
const TIME_UP_PEAK_GAIN = 0.25
const TIME_UP_STEP_S = 0.18

const blip = ({
  at,
  context,
  hertz,
  lengthS,
  peakGain,
  wave
}: {
  at: number
  context: AudioContext
  hertz: number
  lengthS: number
  peakGain: number
  wave: OscillatorType
}): OscillatorNode => {
  const envelope = context.createGain()
  const tone = context.createOscillator()

  envelope.connect(context.destination)
  envelope.gain.setValueAtTime(0, at)
  envelope.gain.linearRampToValueAtTime(peakGain, at + 0.004)
  envelope.gain.exponentialRampToValueAtTime(SILENT_GAIN, at + lengthS)

  tone.type = wave
  tone.frequency.value = hertz
  tone.connect(envelope)
  tone.start(at)
  tone.stop(at + lengthS)

  return tone
}

export type CountTone = {
  /** Audio-clock time the tone starts at. */
  at: number
  /** Until when calling the count off still silences it. */
  callableUntil: number
  hertz: number
  lengthS: number
  peakGain: number
}

/**
 * Every tone of a countdown, as audio-clock times read from one `currentTime`:
 * each a whole second from the next, and a second already begun left silent —
 * struck late, it crowds the next.
 */
export const countTones = ({
  currentTime,
  fromSecond,
  kind,
  remainingMs,
  volume
}: {
  currentTime: number
  fromSecond: number
  kind: DeadlineKind
  remainingMs: number
  volume: number
}): CountTone[] => {
  const endAt = currentTime + remainingMs / 1_000
  const seconds = secondsAhead({ fromSecond, remainingMs }).map(
    (second): CountTone => ({
      at: endAt - second,
      callableUntil: endAt - second,
      hertz: second === 1 ? LAST_TICK_HZ : TICK_HZ,
      lengthS: TICK_LENGTH_S,
      peakGain: TICK_PEAK_GAIN * volume
    })
  )

  return kind === 'countdown'
    ? [
        ...seconds,
        {
          at: endAt,
          callableUntil: endAt - GO_KEPT_WITHIN_S,
          hertz: GO_HZ,
          lengthS: GO_LENGTH_S,
          peakGain: GO_PEAK_GAIN * volume
        }
      ]
    : seconds
}

/**
 * Lays every tone of a countdown on the audio clock at once: the audio thread
 * then holds each a whole second from the next whatever the page is busy with,
 * where a timer per second slipped behind a view transition or a clip
 * buffering. Returns what calls off every tone still to come.
 */
const scheduleCount = ({
  context,
  ...count
}: Omit<Parameters<typeof countTones>[0], 'currentTime'> & {
  context: AudioContext
}): (() => void) => {
  const tones = countTones({ currentTime: context.currentTime, ...count }).map(
    (tone) => ({
      callableUntil: tone.callableUntil,
      node: blip({ ...tone, context, wave: 'sine' })
    })
  )

  return () => {
    // A tone already sounding finishes: cut, it clicks.
    for (const { callableUntil, node } of tones) {
      if (context.currentTime < callableUntil) {
        node.stop(0)
        node.disconnect()
      }
    }
  }
}

const playTimeUp = (volume: number): void => {
  const context = audibleCueContext(volume)

  if (context === null) {
    return
  }

  for (const [step, hertz] of TIME_UP_TONES_HZ.entries()) {
    blip({
      at: context.currentTime + step * TIME_UP_STEP_S,
      context,
      hertz,
      lengthS: TIME_UP_STEP_S * 2,
      peakGain: TIME_UP_PEAK_GAIN * volume,
      wave: 'triangle'
    })
  }
}

/**
 * The last seconds of whatever is counting down, ticked aloud on the screen the
 * room is listening to — `null` on every other, for the reason the buzz cue is
 * the speaker's alone. The count into a round ticks and lands on a go; a round
 * or a floor that runs out says so.
 */
export const useTimerCue = ({
  clock,
  view,
  volume
}: {
  clock: ClockEstimate | null
  view: TimedView | null
  /** The level the room's speaker plays at. */
  volume: number
}): void => {
  useLastSeconds({
    deadline: view === null ? null : currentDeadline({ clock, view }),
    fromSecond: TICKING_FROM_SECOND,
    // A clock the room froze has not run out, however close to nought it stopped.
    onEnd: (kind: DeadlineKind) => {
      const isFrozen = view === null || view.isPaused || !view.isHostConnected

      if (kind !== 'countdown' && !isFrozen) {
        playTimeUp(volume)
      }
    },
    onStart: ({ kind, remainingMs }) => {
      const context = audibleCueContext(volume)

      return context === null
        ? undefined
        : scheduleCount({
            context,
            fromSecond: TICKING_FROM_SECOND,
            kind,
            remainingMs,
            volume
          })
    }
  })
}
