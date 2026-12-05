const MS_A_SECOND = 1_000
const SECONDS_A_MINUTE = 60

/** A duration's figure, before a locale writes it. */
export type DurationReading =
  | { kind: 'minutes'; minutes: number; seconds: number }
  | { kind: 'seconds'; seconds: number }

/**
 * Reads how long something took as a screen prints it: seconds to the tenth
 * under a minute (`37.6 s`), minutes and whole seconds from one (`2 min 37 s`).
 * A tenth is what tells two quick answers apart; past a minute it is noise a
 * table does not read, and bare seconds (`157.6 s`) make it count.
 */
export const durationReadingOf = (milliseconds: number): DurationReading => {
  const tenths = Math.round(milliseconds / 100) / 10

  if (tenths < SECONDS_A_MINUTE) {
    return { kind: 'seconds', seconds: tenths }
  }

  const whole = Math.round(milliseconds / MS_A_SECOND)

  return {
    kind: 'minutes',
    minutes: Math.floor(whole / SECONDS_A_MINUTE),
    seconds: whole % SECONDS_A_MINUTE
  }
}
