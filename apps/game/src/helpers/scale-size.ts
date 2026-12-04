import { isSpotOnSize } from '@melee/core/scale/size-pay'

/** A real size as a table says it: metres, centimetres or millimetres, never more figures than an eye could tell apart. */
export type SpokenSize = {
  unit: 'centimetres' | 'metres' | 'millimetres'
  value: number
}

const toTenths = (value: number): number => Math.round(value * 10) / 10

/**
 * The unit and the figures a size is said in: a whole number from ten up,
 * a tenth below it, in the largest unit the size reaches — a giraffe in
 * metres, a snail in centimetres, an ant in millimetres.
 */
export const spokenSizeOf = (metres: number): SpokenSize => {
  const [unit, value] =
    metres >= 1
      ? (['metres', metres] as const)
      : metres >= 0.01
        ? (['centimetres', metres * 100] as const)
        : (['millimetres', metres * 1000] as const)

  return { unit, value: value >= 10 ? Math.round(value) : toTenths(value) }
}

/** How a size missed, as a table reads it: within a few per cent, or so many per cent too big or too small. */
export type SizeMiss = {
  kind: 'spotOn' | 'tooBig' | 'tooSmall'
  percent: number
}

/** The miss a verdict's ratio — the size given over the true one — reads as. */
export const sizeMissOf = (ratio: number): SizeMiss => {
  const percent = Math.round(Math.abs(ratio - 1) * 100)

  if (isSpotOnSize({ ratio })) {
    return { kind: 'spotOn', percent }
  }

  return { kind: ratio > 1 ? 'tooBig' : 'tooSmall', percent }
}
