import { z } from 'zod'

import type { CountryCode } from './country-code'

/**
 * What a table does with its own country's content — a French table's Veil
 * law, its own hits, its departments' areas: `beside` everyone's,
 * `only` its own, or `none` of it.
 */
export const homeContents = ['beside', 'only', 'none'] as const

export const homeContentChoiceSchema = z.enum(homeContents)

export type HomeContent = z.infer<typeof homeContentChoiceSchema>

/**
 * Whether a row tagged with `rowCountry`, `null` for everyone's, is dealt to
 * a table sat in `homeCountry` that chose `homeContent`. A table with no
 * country of its own is dealt everyone's alone, whatever it chose.
 */
export const isDealtHome = ({
  homeContent,
  homeCountry,
  rowCountry
}: {
  homeContent: HomeContent
  homeCountry: CountryCode | null
  rowCountry: CountryCode | null
}): boolean => {
  if (homeCountry === null) {
    return rowCountry === null
  }

  if (rowCountry === null) {
    return homeContent !== 'only'
  }

  return rowCountry === homeCountry && homeContent !== 'none'
}
