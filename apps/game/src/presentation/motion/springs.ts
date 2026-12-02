import type { Transition } from 'motion/react'

/**
 * The springs every Motion animation reads, the way every CSS one reads the
 * `--transition-*` tokens. A spring rather than a duration because these
 * moves can be cut short — a second press, a server echo, a reorder landing
 * mid-travel — and a spring carries its velocity into the next target where an
 * eased transition restarts from rest and jerks.
 *
 * `visualDuration` is the time to reach the target, read like a token, and
 * `bounce` is the settle past it: a piece set down, never a ball.
 */
export const springs = {
  /** A piece travelling to its next place: a chosen stamp, a row reordered. */
  glide: { bounce: 0.18, type: 'spring', visualDuration: 0.32 },
  /** A piece arriving from nowhere: a seat taken, a token paid. */
  land: { bounce: 0.28, type: 'spring', visualDuration: 0.42 }
} as const satisfies Record<string, Transition>
