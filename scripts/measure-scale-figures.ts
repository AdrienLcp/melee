import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { chromium } from '@playwright/test'

import {
  authoredScaleFiguresSchema,
  drawingNamesSchema,
  writeScaleReferences
} from '../apps/server/scripts/scale-references'
import { exitOnHelp } from '../apps/server/scripts/usage'

exitOnHelp(
  'Usage: pnpm scale:measure\n\nMeasures every To scale figure in a real browser. Run it after drawing\na figure, and after silhouettes:drawings.\nWrites apps/server/src/infrastructure/scale/scale-figures.json.'
)

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const SCRIPTS = join(ROOT, 'apps', 'server', 'scripts')
const FIGURES_PATH = join(
  ROOT,
  'apps',
  'server',
  'src',
  'infrastructure',
  'scale',
  'scale-figures.json'
)
const DRAWINGS_PATH = join(
  ROOT,
  'apps',
  'server',
  'src',
  'infrastructure',
  'questions',
  'silhouette-drawings.json'
)

const round = (value: number): number => Math.round(value * 100) / 100

/**
 * Measures where every figure of To scale stands inside its 100 × 100
 * grid, in a real browser (`getBBox`), and writes the box, the served file
 * and the names back into `scale-figures.json`. A quiz drawing takes its
 * file and names from `silhouette-drawings.json`; a reference drawn for this
 * game alone is copied first. Run it with `pnpm scale:measure` after drawing
 * or redrawing a figure, and after `silhouettes:drawings`.
 */
const figures = authoredScaleFiguresSchema.parse(
  JSON.parse(readFileSync(FIGURES_PATH, 'utf8'))
)
const drawings = new Map(
  drawingNamesSchema
    .parse(JSON.parse(readFileSync(DRAWINGS_PATH, 'utf8')))
    .map((drawing) => [drawing.id, drawing])
)
const references = await writeScaleReferences()
const browser = await chromium.launch()
const page = await browser.newPage()
const measured = []

for (const figure of figures) {
  const drawing = drawings.get(figure.id)
  const isReference = references.has(figure.id)
  const source = join(
    SCRIPTS,
    isReference ? 'scale-drawings' : 'silhouette-drawings',
    `${figure.id}.svg`
  )
  const names = drawing?.answer ?? figure.names
  const file = drawing?.file ?? references.get(figure.id)

  if (names === undefined || file === undefined) {
    throw new Error(`${figure.id}: no drawing and no names`)
  }

  await page.setContent(readFileSync(source, 'utf8'))
  const box = await page.evaluate(() => {
    const svg = document.querySelector('svg')
    const group = document.createElementNS('http://www.w3.org/2000/svg', 'g')

    group.append(...(svg?.childNodes ?? []))
    svg?.append(group)
    const { height, width, x, y } = group.getBBox()

    return [x, y, width, height]
  })
  const [x = 0, y = 0, width = 0, height = 0] = box

  measured.push({
    box: [
      round(Math.max(0, x)),
      round(Math.max(0, y)),
      round(width),
      round(height)
    ],
    file,
    id: figure.id,
    measure: figure.measure,
    metres: figure.metres,
    names
  })
}

await browser.close()
writeFileSync(FIGURES_PATH, `${JSON.stringify(measured, null, 2)}\n`, {
  encoding: 'utf8'
})
console.info(`${measured.length} figures measured`)
