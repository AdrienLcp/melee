import { spring } from 'motion/react'

const SAMPLES = 24
const STEP_MS = 1

type Spring = { bounce: number; visualDuration: number }

/**
 * A spring written as a CSS `linear()` curve, so a CSS animation or a Web
 * Animations travel moves the way a Motion one does. The curve is normalised
 * in time: played over any duration token, it keeps the spring's shape and
 * its settle past the mark, and the token's reduced-motion collapse reaches it.
 */
export const linearEasingOf = ({ bounce, visualDuration }: Spring): string => {
  const generator = spring({ bounce, keyframes: [0, 1], visualDuration })
  const values: number[] = []

  for (let at = 0, isDone = false; !isDone; at += STEP_MS) {
    const state = generator.next(at)

    values.push(state.value)
    isDone = state.done
  }

  const points = Array.from({ length: SAMPLES + 1 }, (_, step) =>
    Number(
      (values[Math.round((step / SAMPLES) * (values.length - 1))] ?? 1).toFixed(
        3
      )
    )
  )

  return `linear(${points.join(', ')})`
}
