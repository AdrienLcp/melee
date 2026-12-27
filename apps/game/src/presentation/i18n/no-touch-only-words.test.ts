import { expect, it } from 'vite-plus/test'

import { EN_DICTIONARY } from './dictionary-en'
import { FR_DICTIONARY } from './dictionary-fr'

// cspell:words doigt

/** Half a table may be on a laptop: a seat is told what to choose, never to touch it. */
it.each([
  {
    dictionary: FR_DICTIONARY,
    locale: 'fr',
    touchOnly: /\b(?:touche[rz]?|doigt)/i
  },
  {
    dictionary: EN_DICTIONARY,
    locale: 'en',
    touchOnly: /\b(tap|tapping|fingers?)\b/i
  }
])(
  '[i18n] asks for no touch screen in $locale',
  ({ dictionary, touchOnly }) => {
    const lines = JSON.stringify(dictionary, null, 1).split('\n')

    expect(lines.length).toBeGreaterThan(1_000)
    expect(
      lines.filter((line) => touchOnly.test(line.replace(/^\s*"\w+": /, '')))
    ).toEqual([])
  }
)
