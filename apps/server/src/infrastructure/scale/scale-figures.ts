import { z } from 'zod'

import { scaleFigureSchema } from '@melee/protocol/scale'

import type { ServedScaleFigure } from '@melee/core/scale/scale-pairs'

import scaleFigures from './scale-figures.json' with { type: 'json' }

const measuredFigureSchema = scaleFigureSchema.extend({
  id: z.string(),
  /** Whether `metres` is the figure's height, or its length — a whale, a bus — carried to a height through its box. */
  measure: z.enum(['height', 'length']),
  metres: z.number().positive()
})

let figures: ServedScaleFigure[] | undefined

/**
 * Every figure To scale deals, read once from `scale-figures.json`,
 * which `pnpm scale:measure` boxed in a real browser. A length becomes the
 * height of the drawn box through its proportions, so every pair is compared
 * on the one dimension the stage draws.
 */
export const servedScaleFigures = (): ServedScaleFigure[] => {
  figures ??= z
    .array(measuredFigureSchema)
    .parse(scaleFigures)
    .map(({ box, file, id, measure, metres, names }) => ({
      box,
      file,
      heightMetres: measure === 'height' ? metres : (metres * box[3]) / box[2],
      id,
      names,
      stated: { measure, metres }
    }))

  return figures
}
