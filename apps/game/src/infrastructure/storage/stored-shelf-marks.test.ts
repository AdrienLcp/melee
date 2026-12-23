import { runInNewContext } from 'node:vm'

import { describe, expect, it } from 'vite-plus/test'

import {
  HOST_SETUP_KEY,
  LOCALE_KEY,
  NICKNAME_KEY,
  RECENT_TABLES_KEY,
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
  stored: Record<string, string> | 'refused'
): string[] => {
  const attributes: string[] = []

  runInNewContext(STORED_SHELVES_SCRIPT, {
    document: {
      documentElement: {
        setAttribute: (name: string) => {
          attributes.push(name)
        },
        style: { setProperty: () => undefined }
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

  return attributes
}

describe('STORED_SHELVES_SCRIPT', () => {
  it('[first-visit] leaves a device that holds nothing unmarked', () => {
    expect(attributesMarkedOn({})).toEqual([])
  })

  it.each([SEATS_KEY, NICKNAME_KEY, HOST_TOKENS_KEY, HOST_SETUP_KEY])(
    '[first-visit] marks a device holding %s as returning, emptied or not, and not as one that ran a table',
    (key) => {
      expect(attributesMarkedOn({ [key]: '[]' })).toEqual(['data-returning'])
    }
  )

  it('[first-visit] marks a device that ran a table, its recent tables forgotten by hand or not', () => {
    expect(attributesMarkedOn({ [RECENT_TABLES_KEY]: '[]' })).toEqual([
      'data-returning',
      'data-ran-table'
    ])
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
