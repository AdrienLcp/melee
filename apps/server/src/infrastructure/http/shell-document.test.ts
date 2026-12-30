import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { describe, expect, it } from 'vite-plus/test'

import { LOCALES } from '@melee/protocol/locale'
import { LOCALE_FREE_PAGES } from '@melee/protocol/routes'

import {
  isAppPage,
  shellLocaleFor,
  shellServedIn,
  shellWrittenIn
} from './shell-document'

const SERVER_ROOT = resolve(import.meta.dirname, '../../..')

const GAME_SHELL = readFileSync(
  resolve(SERVER_ROOT, '../game/index.html'),
  'utf8'
)

const WORKER_FIRST = /runWorkerFirst: \[([^\]]*)\]/
const QUOTED = /'([^']*)'/g

const workerFirstPatterns = (): string[] => {
  const config = readFileSync(
    resolve(SERVER_ROOT, 'cloudflare.config.ts'),
    'utf8'
  )
  const list = WORKER_FIRST.exec(config)?.[1] ?? ''

  return [...list.matchAll(QUOTED)].map(([, pattern = '']) => pattern)
}

const assetShell = (): Response =>
  new Response(GAME_SHELL, {
    headers: {
      'Cache-Control': 'public, max-age=0, must-revalidate',
      'Content-Type': 'text/html; charset=utf-8',
      ETag: '"the-file-as-built"'
    }
  })

describe('shellLocaleFor', () => {
  it('[shell-locale] serves a room in the first language asked for that the app speaks', () => {
    expect(
      shellLocaleFor({
        acceptLanguage: 'de-DE,de;q=0.9,fr-CA;q=0.8,en;q=0.7',
        pathname: '/play/ABCD'
      })
    ).toBe('fr')
  })

  it('[shell-locale] orders the languages by their weight, not by where they are written', () => {
    expect(
      shellLocaleFor({
        acceptLanguage: 'en;q=0.4, pt-BR;q=0.9',
        pathname: '/host/ABCD'
      })
    ).toBe('pt')
  })

  it('[shell-locale] never serves a language the request refused, or weighted with no number', () => {
    expect(
      shellLocaleFor({ acceptLanguage: 'fr;q=0', pathname: '/wall' })
    ).toBe('en')
    expect(
      shellLocaleFor({ acceptLanguage: 'pt;q=high', pathname: '/wall' })
    ).toBe('en')
    expect(
      shellLocaleFor({ acceptLanguage: 'fr;q=0, pt; q=0.2', pathname: '/wall' })
    ).toBe('pt')
  })

  it('[shell-locale] answers English to a request naming no language it speaks', () => {
    expect(shellLocaleFor({ acceptLanguage: null, pathname: '/wall' })).toBe(
      'en'
    )
    expect(
      shellLocaleFor({ acceptLanguage: '*, ja;q=0.9', pathname: '/wall' })
    ).toBe('en')
  })

  it('[shell-locale] reads the link a QR code encodes in upper case', () => {
    expect(
      shellLocaleFor({ acceptLanguage: 'fr-FR', pathname: '/PLAY/ABCD' })
    ).toBe('fr')
  })

  it('[shell-locale] leaves a prerendered document, the root and the API as they are served', () => {
    const paths = ['/', '/fr', '/pt/quiz', '/en/legal', '/api/rooms', '/assets']

    expect(
      paths.map((pathname) =>
        shellLocaleFor({ acceptLanguage: 'fr', pathname })
      )
    ).toEqual([null, null, null, null, null, null])
  })
})

describe('isAppPage', () => {
  it('[assets] leaves a lost file and an unknown endpoint to the 404, never the shell', () => {
    const paths = ['/assets/gone.js', '/api/nothing', '/ws/nothing', '/mcp']

    expect(paths.filter(isAppPage)).toEqual([])
  })

  it('[assets] gives the app every other address', () => {
    const paths = ['/play/ABCD', '/PLAY/ABCD', '/fr/nothing', '/nothing']

    expect(paths.filter(isAppPage)).toEqual(paths)
  })
})

describe('the paths handed to the Worker first', () => {
  it('[shell-locale] hold every page that names no language, bare and with what follows', () => {
    const patterns = workerFirstPatterns()

    expect(
      LOCALE_FREE_PAGES.filter(
        (page) =>
          !patterns.includes(`/${page}`) || !patterns.includes(`/${page}/*`)
      )
    ).toEqual([])
  })

  it('[shell-locale] hold no prerendered document, which keeps the lang its build wrote', () => {
    expect(
      workerFirstPatterns().filter((pattern) =>
        LOCALES.some((locale) => pattern.startsWith(`/${locale}`))
      )
    ).toEqual([])
  })

  it('[assets] hold no hashed file, which the asset server answers for free', () => {
    expect(
      workerFirstPatterns().filter((pattern) => pattern.startsWith('/assets'))
    ).toEqual([])
  })
})

describe('shellWrittenIn', () => {
  it('[shell-lang] writes the language on the root of the shell the game builds, which still forbids translating it', () => {
    expect(GAME_SHELL).toContain('<html lang="en" translate="no">')
    expect(shellWrittenIn({ html: GAME_SHELL, locale: 'fr' })).toBe(
      GAME_SHELL.replace(
        '<html lang="en" translate="no">',
        '<html lang="fr" translate="no">'
      )
    )
  })

  it('[shell-lang] finds the attribute wherever the build left it on the root', () => {
    expect(
      shellWrittenIn({
        html: '<!DOCTYPE html>\n<html translate="no" data-lang="x" lang="en"><body lang="en">',
        locale: 'pt'
      })
    ).toBe(
      '<!DOCTYPE html>\n<html translate="no" data-lang="x" lang="pt"><body lang="en">'
    )
  })
})

describe('shellServedIn', () => {
  it('[shell-cache] serves the document of one language, kept apart from the others in a cache', async () => {
    const served = await shellServedIn({ locale: 'fr', shell: assetShell() })

    expect(await served.text()).toContain('<html lang="fr" translate="no">')
    expect(served.headers.get('Vary')).toBe('Accept-Language')
    expect(served.headers.get('Cache-Control')).toBe('no-cache')
    expect(served.headers.get('ETag')).toBeNull()
    expect(served.headers.get('Content-Type')).toBe('text/html; charset=utf-8')
    expect(served.headers.get('X-Robots-Tag')).toBe('noindex')
  })

  it('[shell-cache] passes on an answer that is not the shell', async () => {
    const failure = new Response('Asset server down', { status: 503 })

    expect(await shellServedIn({ locale: 'fr', shell: failure })).toBe(failure)
  })
})
