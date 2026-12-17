import type { ScaleFigure, StatedSize } from '@melee/protocol/scale'

/** A figure as the deal reads it: what it is called in the room's played list, and how tall it stands as drawn. */
export type SizedFigure = {
  /** The real height of its drawn box: its height, or its length carried through the box's proportions. */
  heightMetres: number
  id: string
}

/**
 * A figure as the server holds it: what every screen draws, its real height
 * and the size a table knows it by, neither of which leaves before the reveal.
 */
export type ServedScaleFigure = ScaleFigure &
  SizedFigure & {
    /** Missing on a round stored before it was dealt with one. */
    stated?: StatedSize
  }

/**
 * The nearest a pair may be dealt to the same height. Every round opens on
 * both figures the same height, so a seat that never touches the handle has
 * to be at least this far off, and pays little.
 */
export const MIN_SCALE_PAIR_RATIO = 1.4

/**
 * The farthest apart a pair may be dealt: past twelve, the smaller of the two
 * is a few pixels tall on a phone, and what it looks like is lost.
 */
export const MAX_SCALE_PAIR_RATIO = 12

/** How tall the target stands against the reference: what every seat is asked to set. */
export const sizeRatioOf = ({
  reference,
  target
}: {
  reference: SizedFigure
  target: SizedFigure
}): number => target.heightMetres / reference.heightMetres

/** Whether two figures make a pair: far enough apart that the start says nothing, near enough that both stay visible. */
export const isFairScalePair = (pair: {
  reference: SizedFigure
  target: SizedFigure
}): boolean => {
  const spread = Math.max(sizeRatioOf(pair), 1 / sizeRatioOf(pair))

  return (
    pair.reference.id !== pair.target.id &&
    spread >= MIN_SCALE_PAIR_RATIO &&
    spread <= MAX_SCALE_PAIR_RATIO
  )
}

/**
 * A pair for the next round: a target the room has not resized yet while one
 * is left, any once every figure has had its turn, beside a reference it
 * makes a fair pair with. `null` only for a bank where no two figures pair.
 */
export const dealScalePair = <TFigure extends SizedFigure>({
  figures,
  playedTargetIds,
  random = Math.random
}: {
  figures: readonly TFigure[]
  playedTargetIds: ReadonlySet<string>
  random?: () => number
}): { reference: TFigure; target: TFigure } | null => {
  const pairs = figures.flatMap((target) =>
    figures
      .filter((reference) => isFairScalePair({ reference, target }))
      .map((reference) => ({ reference, target }))
  )
  const fresh = pairs.filter(({ target }) => !playedTargetIds.has(target.id))
  const pool = fresh.length > 0 ? fresh : pairs

  return pool[Math.floor(random() * pool.length)] ?? null
}
