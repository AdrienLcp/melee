import { createHash } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'
import { writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { z } from 'zod'

import { localizedTextSchema } from '@melee/protocol/locale'
import { scaleBoxSchema } from '@melee/protocol/scale'

const HERE = dirname(fileURLToPath(import.meta.url))
export const SCALE_REFERENCES_SOURCE = join(HERE, 'scale-drawings')
const SILHOUETTES_TARGET = join(
  HERE,
  '..',
  '..',
  'game',
  'public',
  'silhouettes'
)

/** A drawing's served name: the start of its content's hash, as every silhouette's. */
export const silhouetteFileOf = (svg: string): string =>
  `${createHash('sha256').update(svg).digest('hex').slice(0, 12)}.svg`

/**
 * Copies the figures drawn for To scale alone — a person, a door, a bus,
 * a car — beside the quiz's silhouettes, under the name of their content, and
 * answers each figure's served name. They are no quiz question, so they live
 * apart from `silhouette-drawings.json`; the silhouettes' builds call this
 * after emptying the folder, so a rebuild keeps them.
 */
export const writeScaleReferences = async (): Promise<Map<string, string>> => {
  const files = new Map<string, string>()

  for (const name of readdirSync(SCALE_REFERENCES_SOURCE)) {
    const svg = `${readFileSync(join(SCALE_REFERENCES_SOURCE, name), 'utf8').trim()}\n`
    const file = silhouetteFileOf(svg)

    await writeFile(join(SILHOUETTES_TARGET, file), svg, 'utf8')
    files.set(name.replace('.svg', ''), file)
  }

  return files
}

/** A figure as `scale-figures.json` holds it before `pnpm scale:measure` has boxed it. */
export const authoredScaleFiguresSchema = z.array(
  z.object({
    box: scaleBoxSchema.optional(),
    file: z.string().optional(),
    id: z.string(),
    measure: z.enum(['height', 'length']),
    metres: z.number().positive(),
    names: localizedTextSchema.optional()
  })
)

/** What the measure reads of each quiz drawing: its served file and its name. */
export const drawingNamesSchema = z.array(
  z.object({ answer: localizedTextSchema, file: z.string(), id: z.string() })
)
