import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { chromium } from '@playwright/test'

import { exitOnHelp } from '../apps/server/scripts/usage'

exitOnHelp(
  "Usage: pnpm tiles:measure [--print]\n\n  --print  also print each flag's smallest gap\n\nKeeps the flags whose nine sliding-tile pieces all differ.\nRun it after the flag bank changes.\nWrites packages/core/src/puzzles/sliding-tiles/tile-flags.ts."
)

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const BANK_PATH = join(
  ROOT,
  'apps',
  'server',
  'src',
  'infrastructure',
  'questions',
  'flag-bank.json'
)
const FLAGS_DIR = join(ROOT, 'apps', 'game', 'public', 'flags')
const OUT_PATH = join(
  ROOT,
  'packages',
  'core',
  'src',
  'puzzles',
  'sliding-tiles',
  'tile-flags.ts'
)

/** Each ninth drawn at this many pixels, the 4:3 every flag file is drawn at. */
const PIECE_WIDTH = 40
const PIECE_HEIGHT = 30

/**
 * Two ninths whose pixels differ by less than this on average, out of 255 a
 * channel, are the same piece to an eye. Measured over the bank: a plain
 * field cut twice scores nothing, two stripes told apart by a sliver (Cuba,
 * the Philippines) under 6, the mirrored corners of Brazil's diamond 11.
 */
const LEAST_DIFFERENCE = 7

type FlagRow = { code: string; file: string }

/**
 * Draws every flag of the bank in a real browser, cuts it in nine and keeps
 * the flags whose nine pieces all differ: a taquin with two plain red ninths
 * has two pieces nobody can tell apart, and a cell the eye cannot place.
 * Writes the kept files into `tile-flags.ts`. Run it with
 * `pnpm tiles:measure` after the flag bank changes.
 */
const bank: FlagRow[] = JSON.parse(readFileSync(BANK_PATH, 'utf8'))
const browser = await chromium.launch()
const page = await browser.newPage()

const smallestGaps = new Map<string, number>()

for (const { code, file } of bank) {
  const svg = readFileSync(join(FLAGS_DIR, file), 'utf8')
  const gap = await page.evaluate(
    async ({ height, source, width }) => {
      const picture = new Image()
      picture.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(source)}`
      await picture.decode()
      const canvas = document.createElement('canvas')
      canvas.width = width * 3
      canvas.height = height * 3
      const context = canvas.getContext('2d')

      if (context === null) {
        return 0
      }

      context.drawImage(picture, 0, 0, canvas.width, canvas.height)
      const pieces = Array.from(
        { length: 9 },
        (_, piece) =>
          context.getImageData(
            (piece % 3) * width,
            Math.floor(piece / 3) * height,
            width,
            height
          ).data
      )
      let smallest = Number.POSITIVE_INFINITY

      for (let one = 0; one < 9; one++) {
        for (let other = one + 1; other < 9; other++) {
          const a = pieces[one]
          const b = pieces[other]

          if (a === undefined || b === undefined) {
            continue
          }

          let sum = 0

          for (let index = 0; index < a.length; index += 4) {
            sum +=
              Math.abs((a[index] ?? 0) - (b[index] ?? 0)) +
              Math.abs((a[index + 1] ?? 0) - (b[index + 1] ?? 0)) +
              Math.abs((a[index + 2] ?? 0) - (b[index + 2] ?? 0))
          }

          smallest = Math.min(smallest, sum / ((a.length / 4) * 3))
        }
      }

      return smallest
    },
    { height: PIECE_HEIGHT, source: svg, width: PIECE_WIDTH }
  )

  smallestGaps.set(code, gap)
}

await browser.close()

const kept = bank
  .filter(({ code }) => (smallestGaps.get(code) ?? 0) >= LEAST_DIFFERENCE)
  .map(({ file }) => file)
  .toSorted()

if (process.argv.includes('--print')) {
  for (const [code, gap] of [...smallestGaps].toSorted(
    ([, a], [, b]) => a - b
  )) {
    console.info(code, gap.toFixed(2))
  }
}

writeFileSync(
  OUT_PATH,
  `import type { FlagFile } from '@melee/protocol/question'

/**
 * The flags a taquin is dealt from: every flag of the bank whose nine pieces
 * all differ, measured in a real browser by \`scripts/measure-tile-flags.ts\`
 * (\`pnpm tiles:measure\`). Written by it, never by hand.
 */
export const TILE_FLAGS: readonly FlagFile[] = [
${kept.map((file) => `  '${file}'`).join(',\n')}
]
`
)

console.info(`${kept.length} of ${bank.length} flags kept`)
