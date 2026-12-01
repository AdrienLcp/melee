const GOOGLE_OPT_OUT = 'meta[name="google"][content="notranslate"]'

/**
 * Tells a browser's translator to leave the document as written, the way the
 * shell is served: the standard's attribute on the root, and the tag Chrome's
 * translator reads before it offers anything.
 *
 * A room matches words. A phone told the page was English "translated" a
 * French table's question into a sentence nobody wrote, beside a country
 * respelled into an answer the server refuses.
 */
export const forbidTranslation = (document: Document): void => {
  document.documentElement.setAttribute('translate', 'no')

  if (document.head.querySelector(GOOGLE_OPT_OUT) !== null) {
    return
  }

  const optOut = document.createElement('meta')

  optOut.setAttribute('content', 'notranslate')
  optOut.setAttribute('name', 'google')
  document.head.append(optOut)
}

/**
 * Hands the document back to a reader's translator: a page of the site — the
 * shelf, a game's rules, the credits — is read by people who may not read the
 * three languages it is written in.
 */
export const allowTranslation = (document: Document): void => {
  document.documentElement.removeAttribute('translate')
  document.head.querySelector(GOOGLE_OPT_OUT)?.remove()
}
