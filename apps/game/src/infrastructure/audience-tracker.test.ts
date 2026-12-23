import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { runInNewContext } from 'node:vm'

import { describe, expect, it } from 'vite-plus/test'

import { CANONICAL_ORIGIN } from './router/navigation'

const INDEX_HTML = readFileSync(
  resolve(import.meta.dirname, '../../index.html'),
  'utf8'
)

const TRACKER_SCRIPT = [
  ...INDEX_HTML.matchAll(/<script>([\s\S]*?)<\/script>/g)
].find(([, source]) => source?.includes('tracker.js'))?.[1]

/** The scripts the shell adds to its head on a page served from `origin`. */
const scriptsAddedOn = (origin: string): Record<string, string>[] => {
  const added: Record<string, string>[] = []

  runInNewContext(TRACKER_SCRIPT ?? 'throw new Error("no tracker script")', {
    document: {
      addEventListener: (_event: string, onParsed: () => void) => {
        onParsed()
      },
      createElement: () => {
        const element: Record<string, unknown> = {}

        element.setAttribute = (name: string, value: string) => {
          element[name] = value
        }

        return element
      },
      head: {
        append: ({ src, 'data-site': site }: Record<string, string>) => {
          added.push({ site: site ?? '', src: src ?? '' })
        }
      }
    },
    location: { origin }
  })

  return added
}

describe('the audience tracker', () => {
  it('[privacy] is loaded on the published site', () => {
    expect(scriptsAddedOn(CANONICAL_ORIGIN)).toEqual([
      { site: 'melee', src: 'https://analytics.adrienlcp.com/tracker.js' }
    ])
  })

  it.each([
    'https://staging.melee.adrienlcp.com',
    'http://localhost:5273',
    'http://melee.adrienlcp.com'
  ])('[privacy] is not asked for on %s', (origin) => {
    expect(scriptsAddedOn(origin)).toEqual([])
  })
})
