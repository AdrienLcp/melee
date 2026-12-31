import { createHash } from 'node:crypto'
import { writeFile } from 'node:fs/promises'
import type { ClientRequest, IncomingMessage } from 'node:http'
import { join, resolve } from 'node:path'

import { shellHead } from '@adrienlcp/prerender/vite'
import { metricTwins } from '@adrienlcp/styles/metric-twins'
import { themePreferencePlugin } from '@adrienlcp/theme-preference/vite'
import optimizeLocales from '@react-aria/optimize-locales-plugin'
import react from '@vitejs/plugin-react'
import fontaine from 'fontaine/postcss'
import { defineConfig, type Plugin } from 'vite-plus'

import { DEFAULT_LOCALE } from '@melee/protocol/locale'
import { API_PREFIX, SOCKET_PREFIX } from '@melee/protocol/routes'

import {
  BUILD_FILE,
  BUILD_META,
  type BuildFile
} from './src/infrastructure/api/build-file.ts'
import {
  IMAGE_ALTS,
  OPEN_GRAPH_LOCALES,
  PAGE_HEADS
} from './src/presentation/head/document-head.ts'
import { EN_DICTIONARY } from './src/presentation/i18n/dictionary-en.ts'
import { FR_DICTIONARY } from './src/presentation/i18n/dictionary-fr.ts'
import { PT_DICTIONARY } from './src/presentation/i18n/dictionary-pt.ts'
import { themeStore } from './src/presentation/theme/theme-store.ts'

/**
 * Written per weight band in `_fonts.sass`: fontaine writes one fallback face
 * for a whole variable font, in regular Arial, and `font-synthesis: none` never
 * draws it bold.
 */
const FALLBACK_FACES_WRITTEN_BY_HAND = new Set([
  'Atkinson Hyperlegible Next fallback',
  'Bricolage Grotesque fallback'
])

const HOME_HEAD = PAGE_HEADS[DEFAULT_LOCALE].home

const LOADING_WORDS = {
  en: EN_DICTIONARY.loading,
  fr: FR_DICTIONARY.loading,
  pt: PT_DICTIONARY.loading
}

/** `RouteFallback`'s markup in the shell, one line of words per language. */
const routeFallbackShell = (): Plugin => ({
  name: 'route-fallback-shell',
  transformIndexHtml: (html) =>
    html.replace(
      '<!--route-fallback-->',
      `<main class="route-fallback" id="main" tabindex="-1">${Object.entries(
        LOADING_WORDS
      )
        .map(
          ([locale, words]) =>
            `<p class="route-fallback-words" lang="${locale}" role="status">${words}</p>`
        )
        .join('')}</main>`
    )
})

const SCRIPT_OR_STYLESHEET = /\.(?:css|js)$/

/**
 * Names the build in every page and in a file beside them, which a page left
 * open reads to learn it is out of date (`new-build-watch.ts`). The name is a
 * hash of the hashed file names, so a deploy that left the app as it was
 * reloads nobody.
 */
const buildName = (): Plugin => {
  let build: string | null = null

  return {
    name: 'build-name',
    transformIndexHtml: {
      handler: (_html, { bundle }) => {
        if (bundle === undefined) {
          return []
        }

        const files = Object.keys(bundle)
          .filter((file) => SCRIPT_OR_STYLESHEET.test(file))
          .toSorted()

        build = createHash('sha256')
          .update(files.join('\n'))
          .digest('hex')
          .slice(0, 16)

        return [
          {
            attrs: { content: build, name: BUILD_META },
            injectTo: 'head',
            tag: 'meta'
          }
        ]
      },
      order: 'post'
    },
    writeBundle: async ({ dir }) => {
      if (build !== null && dir !== undefined) {
        await writeFile(
          join(dir, BUILD_FILE),
          JSON.stringify({ build } satisfies BuildFile)
        )
      }
    }
  }
}

/**
 * The oldest browsers the syntax is lowered for — a TV of 2020 among them.
 * The built-ins they lack are `src/infrastructure/polyfills.ts`, and the
 * reasoning is `docs/browser-support.md`.
 */
const SUPPORTED_BROWSERS = ['chrome87', 'edge88', 'firefox78', 'safari14.1']

const SERVER_ORIGIN = process.env.VITE_SERVER_ORIGIN ?? 'http://localhost:3100'

// Offset from the usual 5173 so this repo runs alongside the other dev servers
// on this machine.
const DEV_PORT = Number(process.env.VITE_DEV_PORT) || 5273

const dropOwnOrigin = ({
  incoming,
  outgoing
}: {
  incoming: IncomingMessage
  outgoing: ClientRequest
}) => {
  if (incoming.headers.origin === `http://${incoming.headers.host}`) {
    outgoing.removeHeader('origin')
  }
}

export default defineConfig({
  build: {
    // Vite's own default, written out so lowering `target` leaves every
    // stylesheet byte for byte what it was: an older browser is served the
    // copies `scripts/legacy-stylesheets.ts` writes instead.
    cssTarget: ['chrome111', 'edge111', 'firefox114', 'safari16.4', 'ios16.4'],
    // The licence of every bundled package, which the credits page links to.
    license: { fileName: 'licences.txt' },
    // Read by `scripts/prerender.ts`, which needs to know the stylesheet each
    // page's chunk carries before it can inline it.
    manifest: true,
    target: SUPPORTED_BROWSERS
  },
  css: {
    postcss: {
      plugins: [
        fontaine({
          fallbacks: ['Arial'],
          resolvePath: (path) => new URL(`./public${path}`, import.meta.url),
          skipFontFaceGeneration: (fallbackName) =>
            FALLBACK_FACES_WRITTEN_BY_HAND.has(fallbackName)
        }),
        metricTwins()
      ]
    }
  },
  plugins: [
    react({ compiler: { reportDiagnostics: true } }),
    {
      ...optimizeLocales.vite({ locales: ['en-US', 'fr-FR', 'pt-PT'] }),
      enforce: 'pre'
    },
    shellHead({
      filename: resolve(import.meta.dirname, 'index.html'),
      metaContents: {
        'name="description"': HOME_HEAD.description,
        'property="og:description"': HOME_HEAD.description,
        'property="og:image:alt"': IMAGE_ALTS[DEFAULT_LOCALE],
        'property="og:locale"': OPEN_GRAPH_LOCALES[DEFAULT_LOCALE],
        'property="og:title"': HOME_HEAD.title
      },
      // The product's name alone, in no language: the shell is what a room's
      // address is served, and a tab reading the English home's sentence
      // until the room drew its own was that screen's first word.
      title: EN_DICTIONARY.room.documentTitleLobby
    }),
    themePreferencePlugin(themeStore),
    routeFallbackShell(),
    buildName()
  ],
  resolve: {
    alias: [
      { find: '@', replacement: resolve(import.meta.dirname, './src') },
      // Zod without its `new Function` parsers, which the content policy
      // refuses: see the module itself.
      {
        find: /^zod$/,
        replacement: resolve(
          import.meta.dirname,
          './src/infrastructure/schemas-without-eval.ts'
        )
      }
    ]
  },
  server: {
    // Phones join over the LAN by scanning the QR code, so the dev server has
    // to answer on the machine's network address, not just loopback.
    host: true,
    port: DEV_PORT,
    // Same-origin in dev, which is what lets the QR code encode
    // `location.origin` and keeps CORS out of the picture entirely.
    // The server refuses a page of another origin, and a phone on the LAN
    // names an address no list could hold: a page served by this proxy is
    // the proxy's own origin, so its header is dropped rather than forwarded
    // as foreign. Any other page's is forwarded, and refused.
    proxy: {
      [API_PREFIX]: {
        changeOrigin: true,
        configure: (proxy) => {
          proxy.on('proxyReq', (request, incoming) =>
            dropOwnOrigin({ incoming, outgoing: request })
          )
        },
        target: SERVER_ORIGIN
      },
      [SOCKET_PREFIX]: {
        configure: (proxy) => {
          proxy.on('proxyReqWs', (request, incoming) =>
            dropOwnOrigin({ incoming, outgoing: request })
          )
        },
        target: SERVER_ORIGIN.replace(/^http/, 'ws'),
        ws: true
      }
    },
    strictPort: true
  }
})
