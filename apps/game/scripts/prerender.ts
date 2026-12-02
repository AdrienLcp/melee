import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

import {
  addFontPreloads,
  appendStructuredData,
  htmlFileForPath,
  inlinePageStylesheets,
  originOfCanonical,
  parseDocument,
  readBuildManifest,
  renderIntoShell,
  serializeDocument,
  setMetaContents,
  writeLanguageVersions
} from '@adrienlcp/prerender'

import type { Locale } from '@melee/protocol/locale'

import type { PrerenderedPage, RenderedPage } from '../src/entry-server'
import { allowTranslation } from '../src/helpers/page-translation'
import type {
  IndexedPage,
  PageHead
} from '../src/presentation/head/document-head'

type EntryServer = {
  imageAlts: Record<Locale, string>
  languageNames: Record<Locale, string>
  openGraphLocales: Record<Locale, string>
  pageHeads: Record<Locale, Record<IndexedPage, PageHead>>
  prerenderedPages: PrerenderedPage[]
  renderPage: (page: PrerenderedPage) => Promise<RenderedPage>
  rootRedirectScript: string
  shareImagePath: string
  headScripts: readonly string[]
  landingEntryAttribute: string
  landingSequenceScript: string
}

const GAME_ROOT = resolve(import.meta.dirname, '..')
const CLIENT_DIR = join(GAME_ROOT, 'dist')
const SERVER_ENTRY = join(GAME_ROOT, 'dist-ssr', 'entry-server.js')

/**
 * What the server reads to learn which URL is answered by which file. A
 * manifest rather than a shared list, because the build is the only thing that
 * knows what it actually wrote: a page that failed to render cannot leave a
 * route behind pointing at a file that is not there.
 */
const MANIFEST_FILE = 'prerendered.json'

/** The module script Vite builds into the shell's head. */
const ENTRY_SCRIPT = 'head > script[type="module"][src]'

/**
 * Where the root's own document is written. Not `index.html`: that is the
 * shell, which the asset server answers every unknown path with, so the worker
 * serves this one at `/` instead.
 */
const ROOT_FILE = 'root.html'

/**
 * The shell says `noindex`, because it is what answers a room, a pairing code
 * and every URL nothing serves: a soft 404 must not reach an index. Every
 * document written here is a page somebody may search for, so it drops it.
 */
const SHELL_NOINDEX = 'meta[name="robots"]'

const shell = await readFile(join(CLIENT_DIR, 'index.html'), 'utf8')
const origin = originOfCanonical(parseDocument(shell))
const buildManifest = await readBuildManifest(CLIENT_DIR)

const {
  imageAlts,
  languageNames,
  openGraphLocales,
  pageHeads,
  prerenderedPages,
  renderPage,
  headScripts,
  landingEntryAttribute,
  landingSequenceScript,
  rootRedirectScript,
  shareImagePath
}: EntryServer = await import(pathToFileURL(SERVER_ENTRY).href)

/**
 * Swaps the entry's module script for the landing sequence that starts it once
 * the page has arrived, and preloads the entry in its place so the wait costs
 * no download.
 */
const startEntryAfterLanding = (document: Document): void => {
  const entryScript = document.querySelector(ENTRY_SCRIPT)
  const entry = entryScript?.getAttribute('src')

  if (entryScript == null || entry == null) {
    throw new Error('The shell has no entry module script to start')
  }

  const preload = document.createElement('link')
  const sequence = document.createElement('script')

  preload.setAttribute('rel', 'modulepreload')
  preload.setAttribute('crossorigin', '')
  preload.setAttribute('href', entry)
  sequence.setAttribute(landingEntryAttribute, entry)
  sequence.textContent = landingSequenceScript
  entryScript.replaceWith(preload, sequence)
}

const appendHeadScripts = (document: Document): void => {
  for (const source of headScripts) {
    const script = document.createElement('script')

    script.textContent = source
    document.head.append(script)
  }
}

/** The same page in every language, this one included: `hreflang` must be reciprocal. */
const siblingsOf = (page: IndexedPage): PrerenderedPage[] =>
  prerenderedPages.filter((candidate) => candidate.page === page)

const SITE_NAME = 'Mêlée'

/**
 * The site is described once, on each language's home; every other page is a
 * page of it, which is what a search engine reads the name of the site from.
 */
const structuredDataFor = ({
  description,
  page,
  title,
  url
}: {
  description: string
  page: PrerenderedPage
  title: string
  url: string
}): object =>
  page.page === 'home'
    ? {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        description,
        inLanguage: page.locale,
        name: SITE_NAME,
        url
      }
    : {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        description,
        inLanguage: page.locale,
        isPartOf: {
          '@type': 'WebSite',
          name: SITE_NAME,
          url: `${origin}${siblingsOf('home').find(({ locale }) => locale === page.locale)?.path ?? '/'}`
        },
        name: title,
        url
      }

const languageVersionsOf = (page: IndexedPage) =>
  siblingsOf(page).map((sibling) => ({
    href: `${origin}${sibling.path}`,
    hreflang: sibling.locale,
    openGraphLocale: openGraphLocales[sibling.locale]
  }))

const documentFor = async (page: PrerenderedPage): Promise<string> => {
  const document = parseDocument(shell)
  const { description, html } = await renderPage(page)
  const url = `${origin}${page.path}`
  const { title } = renderIntoShell({ document, html, path: page.path })

  document.documentElement.setAttribute('lang', page.locale)
  document.querySelector(SHELL_NOINDEX)?.remove()
  allowTranslation(document)
  setMetaContents({
    document,
    metaContents: {
      'name="description"': description,
      'property="og:description"': description,
      'property="og:image:alt"': imageAlts[page.locale],
      'property="og:image"': `${origin}${shareImagePath}`,
      'property="og:title"': title,
      'property="og:url"': url
    }
  })
  writeLanguageVersions({
    current: url,
    document,
    versions: languageVersionsOf(page.page),
    // The root negotiates and redirects, which is exactly what `x-default` is
    // for: a crawler that finds no reciprocal match has somewhere to be sent.
    xDefault: `${origin}/`
  })

  const { css } = await inlinePageStylesheets({
    clientDir: CLIENT_DIR,
    document,
    manifest: buildManifest,
    modules: [page.module]
  })

  addFontPreloads({ css, document })
  appendHeadScripts(document)
  startEntryAfterLanding(document)
  appendStructuredData({
    data: structuredDataFor({ description, page, title, url }),
    document
  })

  return serializeDocument(document)
}

/**
 * The root, `hreflang="x-default"`: a language chooser that sends a browser on
 * before it paints, and leaves a crawler that runs no script the three homes to
 * follow, each introduced in its own language. No app loads behind it, so the
 * shell's scripts, stylesheets and tracker go — a visit is counted once, on
 * the page it lands on.
 */
const rootDocument = (): string => {
  const document = parseDocument(shell)
  const url = `${origin}/`
  const { description, title } = pageHeads.en.home
  const homes = siblingsOf('home')

  document.querySelector(SHELL_NOINDEX)?.remove()
  allowTranslation(document)
  for (const node of document.querySelectorAll(
    'script, link[rel="stylesheet"], link[rel="modulepreload"]'
  )) {
    node.remove()
  }

  const titleElement = document.querySelector('title')

  if (titleElement !== null) {
    titleElement.textContent = title
  }

  setMetaContents({
    document,
    metaContents: {
      'name="description"': description,
      'property="og:description"': description,
      'property="og:image:alt"': imageAlts.en,
      'property="og:image"': `${origin}${shareImagePath}`,
      'property="og:locale"': openGraphLocales.en,
      'property="og:title"': title,
      'property="og:url"': url
    }
  })
  // By hand: the root is in its homes' set only as their `x-default`, which
  // `writeLanguageVersions` refuses for a page that is not one of them.
  for (const { href, hreflang } of [
    ...languageVersionsOf('home'),
    { href: url, hreflang: 'x-default' }
  ]) {
    const alternate = document.createElement('link')

    alternate.setAttribute('rel', 'alternate')
    alternate.setAttribute('hreflang', hreflang)
    alternate.setAttribute('href', href)
    document.head.append(alternate)
  }

  const redirect = document.createElement('script')

  redirect.textContent = rootRedirectScript
  document.head.append(redirect)

  const main = document.createElement('main')
  const heading = document.createElement('h1')
  const list = document.createElement('ul')

  heading.textContent = SITE_NAME
  for (const home of homes) {
    const item = document.createElement('li')
    const link = document.createElement('a')
    const pitch = document.createElement('p')

    item.setAttribute('lang', home.locale)
    link.setAttribute('href', home.path)
    link.setAttribute('hreflang', home.locale)
    link.textContent = languageNames[home.locale]
    pitch.textContent = pageHeads[home.locale].home.description
    item.append(link, pitch)
    list.append(item)
  }
  main.append(heading, list)
  document.body.replaceChildren(main)
  appendStructuredData({
    data: {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      description,
      name: SITE_NAME,
      url
    },
    document
  })

  return serializeDocument(document)
}

const manifest: { file: string; url: string }[] = []

await writeFile(join(CLIENT_DIR, ROOT_FILE), rootDocument(), 'utf8')
manifest.push({ file: ROOT_FILE, url: '/' })

for (const page of prerenderedPages) {
  const file = htmlFileForPath(page.path)
  const destination = join(CLIENT_DIR, file)

  await mkdir(dirname(destination), { recursive: true })
  await writeFile(destination, await documentFor(page), 'utf8')

  manifest.push({ file, url: page.path })
}

await writeFile(
  join(CLIENT_DIR, MANIFEST_FILE),
  `${JSON.stringify(manifest, null, 2)}\n`,
  'utf8'
)

console.info(
  `prerendered ${manifest.length} documents into ${CLIENT_DIR} at ${origin}`
)
