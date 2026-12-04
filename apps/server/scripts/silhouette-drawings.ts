import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { rm, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { z } from 'zod'

import { silhouetteDrawingSchema } from '../src/infrastructure/questions/silhouette-questions'
import { orStop, readJsonFile } from './json-file'
import { writeScaleReferences } from './scale-references'

const HERE = dirname(fileURLToPath(import.meta.url))
const DRAWINGS_SOURCE = join(HERE, 'silhouette-drawings')
const SILHOUETTES_TARGET = join(
  HERE,
  '..',
  '..',
  'game',
  'public',
  'silhouettes'
)
const DRAWINGS_PATH = join(
  HERE,
  '..',
  'src',
  'infrastructure',
  'questions',
  'silhouette-drawings.json'
)

/** A drawing not copied yet holds no file name, which the copy is what gives it. */
const authoredDrawingSchema = silhouetteDrawingSchema.extend({
  file: silhouetteDrawingSchema.shape.file.optional()
})

/**
 * Copies every hand-drawn silhouette under the name of its own content, as the
 * countries' outlines are, and writes the name back beside its entry in
 * `silhouette-drawings.json`. The file a previous copy wrote is removed first,
 * so a redrawn landmark leaves no stale picture behind. The countries' build
 * empties the folder and calls this after it.
 */
export const writeSilhouetteDrawings = async (): Promise<number> => {
  const drawings = orStop(
    readJsonFile(DRAWINGS_PATH, z.array(authoredDrawingSchema)),
    DRAWINGS_PATH
  )
  const copied = []

  for (const drawing of drawings) {
    const svg = `${readFileSync(join(DRAWINGS_SOURCE, `${drawing.id}.svg`), 'utf8').trim()}\n`
    const file = `${createHash('sha256').update(svg).digest('hex').slice(0, 12)}.svg`

    if (drawing.file !== undefined && drawing.file !== file) {
      await rm(join(SILHOUETTES_TARGET, drawing.file), { force: true })
    }

    await writeFile(join(SILHOUETTES_TARGET, file), svg, 'utf8')
    copied.push({ ...drawing, file })
  }

  await writeFile(DRAWINGS_PATH, `${JSON.stringify(copied, null, 2)}\n`, 'utf8')
  await writeScaleReferences()

  return copied.length
}
