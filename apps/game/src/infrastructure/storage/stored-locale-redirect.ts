import { DEFAULT_LOCALE, LOCALES } from '@melee/protocol/locale'

import { LOCALE_KEY } from './preferences-storage'

type RootRedirect = {
  fallback: string
  key: string
  locales: readonly string[]
}

/**
 * Sends the bare root to a language before anything paints, in the order the
 * app decides one: the language this device chose last, then the first of the
 * browser's own that the app speaks — `pt-BR` reaching `pt` — then English.
 *
 * A `location.replace` rather than the router's redirect, because a search
 * engine reads the first as a redirect and the second as a page whose address
 * changed under it; the root is the language chooser `hreflang="x-default"`
 * points at, and only a crawler that runs no script ever sees its links.
 *
 * It runs inlined, ahead of every module, so it reads `localStorage` bare and
 * repeats the vendored `negotiateLocale` rather than importing it.
 */
const redirectToLocale = ({ fallback, key, locales }: RootRedirect): void => {
  const storedOrNone = (): string | null => {
    try {
      const stored = localStorage.getItem(key)

      return stored !== null && locales.includes(stored) ? stored : null
    } catch {
      return null
    }
  }

  const negotiated = (): string => {
    for (const tag of navigator.languages ?? [navigator.language]) {
      const parts = tag.toLowerCase().split('-')

      for (let length = parts.length; length > 0; length -= 1) {
        const candidate = parts.slice(0, length).join('-')

        if (locales.includes(candidate)) {
          return candidate
        }
      }
    }

    return fallback
  }

  document.documentElement.hidden = true
  location.replace(
    `/${storedOrNone() ?? negotiated()}${location.search}${location.hash}`
  )
}

const ROOT_REDIRECT: RootRedirect = {
  fallback: DEFAULT_LOCALE,
  key: LOCALE_KEY,
  locales: LOCALES
}

/** Inlined in the root document's head by the prerender. */
export const ROOT_REDIRECT_SCRIPT = `(${redirectToLocale.toString()})(${JSON.stringify(ROOT_REDIRECT)})`
