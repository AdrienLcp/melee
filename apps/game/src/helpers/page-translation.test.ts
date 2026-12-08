import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { parseDocument } from '@adrienlcp/prerender'
import { describe, expect, it } from 'vite-plus/test'

import { allowTranslation, forbidTranslation } from './page-translation'

const SHELL = readFileSync(
  resolve(import.meta.dirname, '../../index.html'),
  'utf8'
)

/** Read off the tree rather than the printed page, whose attribute order is the serializer's own. */
const marksIn = (
  document: Document
): { google: (string | null)[]; root: string | null } => ({
  google: [...document.querySelectorAll('meta[name="google"]')].map((meta) =>
    meta.getAttribute('content')
  ),
  root: document.documentElement.getAttribute('translate')
})

describe('page translation', () => {
  it('[translation] the shell a room is played in is served closed to translators', () => {
    expect(marksIn(parseDocument(SHELL))).toEqual({
      google: ['notranslate'],
      root: 'no'
    })
  })

  it('[translation] a prerendered document is written open to them', () => {
    const page = parseDocument(SHELL)

    allowTranslation(page)

    expect(marksIn(page)).toEqual({ google: [], root: null })
  })

  it('[translation] a room reached from a prerendered document closes it again, once', () => {
    const page = parseDocument(SHELL)

    allowTranslation(page)
    forbidTranslation(page)
    forbidTranslation(page)

    expect(marksIn(page)).toEqual({ google: ['notranslate'], root: 'no' })
  })
})
