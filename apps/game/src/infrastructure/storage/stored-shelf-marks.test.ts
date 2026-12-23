import { runInNewContext } from 'node:vm'

import { describe, expect, it } from 'vite-plus/test'

import {
  HOST_SETUP_KEY,
  LOCALE_KEY,
  NICKNAME_KEY,
  RECENT_TABLES_KEY,
  SAVED_EVENINGS_KEY,
  VOLUME_KEY
} from './preferences-storage'
import { HOST_TOKENS_KEY, SEATS_KEY } from './session-storage'
import { STORED_SHELVES_SCRIPT } from './stored-shelf-marks'

/**
 * The root attributes the script inlined in a served page sets on a device
 * holding `stored`, run as the page runs it: alone, with nothing of the
 * module around it.
 */
const attributesMarkedOn = (
  stored: Record<string, string> | 'refused',
  markedBefore: readonly string[] = []
): string[] => {
  const attributes = new Set(markedBefore)

  runInNewContext(STORED_SHELVES_SCRIPT, {
    document: {
      documentElement: {
        setAttribute: (name: string) => {
          attributes.add(name)
        },
        style: { setProperty: () => undefined },
        toggleAttribute: (name: string, isSet: boolean) => {
          if (isSet) {
            attributes.add(name)
          } else {
            attributes.delete(name)
          }
        }
      }
    },
    localStorage: {
      getItem: (key: string) => {
        if (stored === 'refused') {
          throw new Error('storage refused')
        }

        return stored[key] ?? null
      }
    },
    window: { innerWidth: 390 }
  })

  return [...attributes]
}

describe('STORED_SHELVES_SCRIPT', () => {
  it('[first-visit] leaves a device that holds nothing unmarked', () => {
    expect(attributesMarkedOn({})).toEqual([])
  })

  it.each([SEATS_KEY, HOST_TOKENS_KEY, SAVED_EVENINGS_KEY])(
    '[first-visit] marks a device holding an entry under %s as returning, and not as one that ran a table',
    (key) => {
      const marked = attributesMarkedOn({ [key]: '[{}]' })

      expect(marked).toContain('data-returning')
      expect(marked).not.toContain('data-ran-table')
    }
  )

  it.each([NICKNAME_KEY, HOST_SETUP_KEY])(
    '[first-visit] marks a device holding %s as returning, whatever it reads',
    (key) => {
      expect(attributesMarkedOn({ [key]: '[]' })).toEqual(['data-returning'])
    }
  )

  it('[first-visit] marks a device holding a recent table as one that ran a table', () => {
    expect(attributesMarkedOn({ [RECENT_TABLES_KEY]: '[{}]' })).toEqual(
      expect.arrayContaining(['data-returning', 'data-ran-table'])
    )
  })

  it('[first-visit] takes every list emptied for no visit: a seat given back, a stale invitation looked up', () => {
    expect(
      attributesMarkedOn({
        [HOST_TOKENS_KEY]: '[]',
        [RECENT_TABLES_KEY]: '[]',
        [SAVED_EVENINGS_KEY]: '[]',
        [SEATS_KEY]: '[]'
      })
    ).toEqual([])
  })

  it('[first-visit] unmarks a root whose device gave its seat back since it was marked', () => {
    expect(
      attributesMarkedOn({ [SEATS_KEY]: '[]' }, ['data-returning'])
    ).toEqual([])
  })

  it('[first-visit] takes a volume or a language for no visit to a table', () => {
    expect(
      attributesMarkedOn({ [LOCALE_KEY]: 'fr', [VOLUME_KEY]: '0' })
    ).toEqual([])
  })

  it('[first-visit] draws a first visit where storage is refused', () => {
    expect(attributesMarkedOn('refused')).toEqual([])
  })
})
