import { createI18n } from '@adrienlcp/i18n'

import { DEFAULT_LOCALE, type Locale } from '@melee/protocol/locale'
import { LOCALE_FREE_PAGES } from '@melee/protocol/routes'

/**
 * The app's own negotiation, reached through the one door the library opens on
 * it: a registry of the locales this product ships, holding no string, because
 * a document's language is all the server decides.
 */
const { negotiate } = createI18n({
  defaultLocale: DEFAULT_LOCALE,
  dictionaries: { en: {}, fr: {}, pt: {} } satisfies Record<Locale, unknown>
})

const WEIGHT = /^\s*q\s*=(.*)$/i

/**
 * `fr-CH, fr;q=0.9, en;q=0.8` as the tags `navigator.languages` holds on the
 * same device, most wanted first. A language refused with `q=0` is not asked
 * for, and neither is one weighted with something that is no number.
 */
const tagsByPreference = (acceptLanguage: string): string[] =>
  acceptLanguage
    .split(',')
    .map((range) => {
      const [tag = '', ...parameters] = range.split(';')
      const weight = parameters
        .map((parameter) => WEIGHT.exec(parameter)?.[1])
        .find((written) => written !== undefined)

      return {
        tag: tag.trim(),
        weight: weight === undefined ? 1 : Number(weight)
      }
    })
    .filter(({ weight }) => weight > 0)
    .toSorted((one, other) => other.weight - one.weight)
    .map(({ tag }) => tag)

/**
 * The language the shell is served in at `pathname`, or `null` at an address
 * the Worker has no shell to dress: a prerendered document keeps the `lang`
 * the build wrote, and an unknown API path stays a 404.
 *
 * A room's address names no language, so the app opens it in the one this
 * device chose last, else the first its browser asks for that the app speaks.
 * The Worker cannot read the first and answers with the second, by the same
 * rule — which is what the app lands on for a screen that never chose. The
 * segment is read in any case, because a QR code encodes its link in upper
 * case.
 */
export const shellLocaleFor = ({
  acceptLanguage,
  pathname
}: {
  /** The request's `Accept-Language`, or `null` when it sent none. */
  acceptLanguage: string | null
  pathname: string
}): Locale | null => {
  const page = pathname.split('/')[1]?.toLowerCase()

  return LOCALE_FREE_PAGES.some((localeFree) => localeFree === page)
    ? negotiate(tagsByPreference(acceptLanguage ?? ''))
    : null
}

/** What lives under these is a file or an endpoint: missing, it is a 404. */
const NON_PAGE_SEGMENTS: readonly string[] = ['api', 'assets', 'mcp', 'ws']

/** Whether an address nothing else answers is the app's to draw, its not-found page included. */
export const isAppPage = (pathname: string): boolean =>
  !NON_PAGE_SEGMENTS.includes(pathname.split('/')[1] ?? '')

const ROOT_LANGUAGE = /(<html\b[^>]*?\slang=")[^"]*"/i

/** The shell with `locale` as its root's `lang`, and nothing else moved. */
export const shellWrittenIn = ({
  html,
  locale
}: {
  html: string
  locale: Locale
}): string => html.replace(ROOT_LANGUAGE, `$1${locale}"`)

const isTheShell = (response: Response): boolean =>
  response.ok &&
  response.headers.get('Content-Type')?.startsWith('text/html') === true

/**
 * The shell the asset server answered with, as the document of one language.
 *
 * Its bytes now depend on the request, so a cache keeps a copy per
 * `Accept-Language` and asks again before using one. The asset's `ETag` goes:
 * it names the file, not the language written into it, and a 304 on it would
 * hand a French screen back the English document. It says `noindex` itself
 * rather than counting on the asset server's `_headers` to reach a response
 * the Worker rebuilt. Whatever is not the shell — a failure of the asset
 * server — is passed on as it came.
 */
export const shellServedIn = async ({
  locale,
  shell
}: {
  locale: Locale
  shell: Response
}): Promise<Response> => {
  if (!isTheShell(shell)) {
    return shell
  }

  const headers = new Headers(shell.headers)

  headers.delete('Content-Length')
  headers.delete('ETag')
  headers.set('Cache-Control', 'no-cache')
  headers.append('Vary', 'Accept-Language')
  headers.set('X-Robots-Tag', 'noindex')

  return new Response(shellWrittenIn({ html: await shell.text(), locale }), {
    headers,
    status: shell.status
  })
}
