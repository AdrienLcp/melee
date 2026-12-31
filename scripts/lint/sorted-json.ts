import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'

const USAGE = `Usage: node scripts/lint/sorted-json.ts [--fix]

Checks that the keys of every tracked .json file are alphabetical, which neither
Oxlint nor Oxfmt does. \`pnpm lint\` runs it with --fix, \`pnpm lint:ci\` without.

  --fix        sort the files in place; \`vp check --fix\` then formats them
  -h, --help   this help

Exits 1 when a file is out of order, 2 on a bad option.`

const PATHS = [
  '*.json',
  // Oxfmt gives it npm's order: name and version first.
  ':(exclude,glob)**/package.json',
  // The two question tables `vite.config.ts` leaves out of the format and lint.
  ':!:apps/server/scripts/questions-pt.json',
  ':!:apps/server/src/infrastructure/questions/question-bank.json'
]

const compareKeys = new Intl.Collator('en', { numeric: true }).compare

const sorted = (value: unknown): unknown => {
  if (Array.isArray(value)) {
    return value.map(sorted)
  }
  if (typeof value !== 'object' || value === null) {
    return value
  }
  return Object.fromEntries(
    Object.entries(value)
      .toSorted(([left], [right]) => compareKeys(left, right))
      .map(([key, child]) => [key, sorted(child)])
  )
}

const options = process.argv.slice(2)
if (options.includes('--help') || options.includes('-h')) {
  console.info(USAGE)
  process.exit(0)
}
if (options.some((option) => option !== '--fix')) {
  console.error(USAGE)
  process.exit(2)
}

const files = execFileSync('git', ['ls-files', '-z', '--', ...PATHS], {
  encoding: 'utf8'
})
  .split('\0')
  .filter(Boolean)

for (const file of files) {
  const content: unknown = JSON.parse(readFileSync(file, 'utf8'))
  const inOrder = sorted(content)
  if (JSON.stringify(content) === JSON.stringify(inOrder)) {
    continue
  }
  if (options.includes('--fix')) {
    writeFileSync(file, `${JSON.stringify(inOrder, null, 2)}\n`)
    console.info(`sorted-json: sorted ${file}`)
  } else {
    console.error(`sorted-json: ${file} is out of order, run \`pnpm lint\``)
    process.exitCode = 1
  }
}
