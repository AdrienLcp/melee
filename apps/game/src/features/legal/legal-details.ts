import type { Locale } from '@melee/protocol/locale'

import { AUTHOR } from '@/presentation/site-credits'

/**
 * Who publishes Melee and how to reach him. A non-professional publisher
 * gives a name and a contact, never a postal address or a phone number
 * (LCEN; the 2024 law on the digital space renumbered its articles, so none is
 * cited). The site has no Portuguese page, so Portuguese links to the English
 * one.
 */
export const PUBLISHER = {
  contactHrefFor: {
    en: 'https://adrienlcp.com/en/contact',
    fr: 'https://adrienlcp.com/fr/contact',
    pt: 'https://adrienlcp.com/en/contact'
  } satisfies Record<Locale, string>,
  name: AUTHOR.name
} as const

/** The Worker, its Durable Objects and the custom domain are all Cloudflare's. */
export const HOST = {
  addressLines: ['101 Townsend St', 'San Francisco, CA 94107', 'USA'],
  name: 'Cloudflare, Inc.'
} as const

/** The longest the measurement's raw records are kept, the CNIL's ceiling. */
export const MEASUREMENT_RETENTION_MONTHS = 25

export const CNIL_COMPLAINT_HREF = 'https://www.cnil.fr/fr/plaintes'

export const GOOGLE_TRANSFERS_HREF =
  'https://policies.google.com/privacy/frameworks'

export const DEEZER_PRIVACY_HREF = 'https://www.deezer.com/legal/personal-datas'
