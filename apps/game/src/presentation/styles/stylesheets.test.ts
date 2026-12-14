import { globSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { REACT_ARIA_TOKENS } from '@adrienlcp/react-aria'
import {
  findFallbackFailures,
  findTokenFailures,
  findTypeLiterals,
  findUnitFailures,
  findUnnamedValues,
  webFontFamilies
} from '@adrienlcp/styles/audit'
import { describe, expect, it } from 'vite-plus/test'

const SOURCE_ROOT = fileURLToPath(new URL('../..', import.meta.url))
const STYLESHEETS = globSync('**/*.{sass,css}', { cwd: SOURCE_ROOT })
const SOURCES = globSync('**/*.{sass,css,ts,tsx}', { cwd: SOURCE_ROOT }).map(
  (path) => readFileSync(join(SOURCE_ROOT, path), 'utf8')
)
const TEXT_VOICE_SOURCES = ['_typography.sass', '_text-box.sass']
const DESCRIPTION_SELECTOR =
  /^(\s*)&?(\.(?:[a-z-]+-)?(?:hint|description|blurb|tagline|pitch|caption)|\.react-aria-Text\[slot='description'\])\s*$/

/**
 * The description selectors of `stylesheet` — a class named for the lines
 * under a title — none of whose blocks takes `typography.description`.
 */
const selectorsMissingDescription = (stylesheet: string): string[] => {
  const lines = stylesheet.split('\n')
  const blocks = lines.flatMap((line, at) => {
    const match = DESCRIPTION_SELECTOR.exec(line)

    if (match === null) {
      return []
    }

    const indent = match[1]?.length ?? 0
    const following = lines.slice(at + 1)
    const end = following.findIndex(
      (next) =>
        next.trim() !== '' && next.length - next.trimStart().length <= indent
    )
    const block = end === -1 ? following : following.slice(0, end)

    return [
      {
        isDescribed: block.some((next) =>
          next.includes('typography.description')
        ),
        selector: match[2] ?? line.trim()
      }
    ]
  })
  const described = new Set(
    blocks
      .filter(({ isDescribed }) => isDescribed)
      .map(({ selector }) => selector)
  )

  return [
    ...new Set(
      blocks
        .map(({ selector }) => selector)
        .filter((selector) => !described.has(selector))
    )
  ]
}

const WEB_FONTS = webFontFamilies(
  STYLESHEETS.map((path) => readFileSync(join(SOURCE_ROOT, path), 'utf8'))
)

describe.each(STYLESHEETS)('%s', (path) => {
  const stylesheet = readFileSync(join(SOURCE_ROOT, path), 'utf8')

  it('[units] sizes text, spacing and boxes in rem', () => {
    expect(findUnitFailures(stylesheet)).toEqual([])
  })

  it.skipIf(TEXT_VOICE_SOURCES.some((source) => path.endsWith(source)))(
    '[type] takes its text voice from the typography mixins',
    () => {
      expect(findTypeLiterals(stylesheet)).toEqual([])
    }
  )

  it.skipIf(path.endsWith('_typography.sass'))(
    '[type] sets every description under a title through typography.description',
    () => {
      expect(selectorsMissingDescription(stylesheet)).toEqual([])
    }
  )

  it.skipIf(path.endsWith('_scrollbar.sass'))(
    '[scrollbar] draws a bar through scrollbar.bar, never a bare scrollbar-color or scrollbar-width',
    () => {
      expect(
        stylesheet.match(/^\s*scrollbar-(?:color|width):.*$/gm) ?? []
      ).toEqual([])
    }
  )

  it('[tokens] takes its radii and durations from tokens', () => {
    expect(findUnnamedValues(stylesheet)).toEqual([])
  })

  it('[fonts] names the fallback face after every web font in a font token', () => {
    expect(findFallbackFailures(stylesheet, WEB_FONTS)).toEqual([])
  })
})

it('[tokens] reads only custom properties that exist, under their one shared name', () => {
  expect(findTokenFailures(SOURCES, { provided: REACT_ARIA_TOKENS })).toEqual(
    []
  )
})
