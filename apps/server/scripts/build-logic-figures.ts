import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { mkdir, rm, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { z } from 'zod'

import { logicRowSchema } from '../src/infrastructure/questions/logic-questions'
import { orStop, readJsonFile } from './json-file'
import { exitOnHelp } from './usage'

exitOnHelp(
  "Usage: pnpm --filter @melee/server logic:figures\n\nCopies the hand-drawn logic figures under their content's name.\nRun it after drawing one in scripts/logic-figures/.\nWrites apps/server/src/infrastructure/questions/logic-bank.json and apps/game/public/figures/."
)

const HERE = dirname(fileURLToPath(import.meta.url))
const FIGURES_SOURCE = join(HERE, 'logic-figures')
const FIGURES_TARGET = join(HERE, '..', '..', 'game', 'public', 'figures')
const BANK_PATH = join(
  HERE,
  '..',
  'src',
  'infrastructure',
  'questions',
  'logic-bank.json'
)

/**
 * Copies every hand-drawn logic figure under the name of its own content, as
 * the silhouettes are, and writes the name back on its row of
 * `logic-bank.json`; a row with no `scripts/logic-figures/<id>.svg` gets
 * `null`. Run it with `pnpm --filter @melee/server logic:figures`.
 */
const rows = orStop(readJsonFile(BANK_PATH, z.array(logicRowSchema)), BANK_PATH)

await rm(FIGURES_TARGET, { force: true, recursive: true })
await mkdir(FIGURES_TARGET, { recursive: true })

const copied = []

for (const row of rows) {
  const source = join(FIGURES_SOURCE, `${row.id}.svg`)

  if (!existsSync(source)) {
    copied.push({ ...row, figure: null })
    continue
  }

  const svg = `${readFileSync(source, 'utf8').trim()}\n`
  const figure = `${createHash('sha256').update(svg).digest('hex').slice(0, 12)}.svg`

  await writeFile(join(FIGURES_TARGET, figure), svg, 'utf8')
  copied.push({ ...row, figure })
}

await writeFile(BANK_PATH, `${JSON.stringify(copied, null, 2)}\n`, 'utf8')

console.info(
  `${copied.filter(({ figure }) => figure !== null).length} logic figures copied`
)
