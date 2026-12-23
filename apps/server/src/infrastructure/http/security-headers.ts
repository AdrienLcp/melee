import type { MiddlewareHandler } from 'hono'

import { API_ROUTES } from '@melee/protocol/routes'

/**
 * The inline scripts the build writes, named by the hash of their exact text:
 * the legacy-stylesheet switch, the audience tracker's loader and the theme in
 * the shell's head, then the landing sequence, the install prompt catcher and
 * the stored-shelves marks on every prerendered page, and the root's language
 * redirect. Whatever changes from one build to the next rides on an attribute,
 * so these move only when a script's source does.
 * `apps/game/scripts/inline-script-hashes.ts` fails the build when they and
 * the built pages disagree, and prints the list to paste here and in
 * `_headers`.
 */
const INLINE_SCRIPT_HASHES = [
  "'sha256-x2DXse43nNpKV5rTNU6sOqCRcY14wsWc5sSsKlZONt8='",
  "'sha256-2BMqqcnolbVI9sApUryZ2gE6aSErSEQUUF2gLoaS2kU='",
  "'sha256-4SmG2DuU1q8FkuEWCnUo6bQIVWFbDfM1o63uXDjjPkg='",
  "'sha256-AZg4p4UEgRmOBlseDd3JpdL9J/dxxR3dn5GZRyT5Kx8='",
  "'sha256-YVG1Nfj+kDpeNjICZ/aCUmMn2JgLRuYxmdCBdLE+9N8='",
  "'sha256-cw+qZq+1ECErC7ynNzH2su0bsPueKmmzpc6/9B4NUqE='",
  "'sha256-ki0XA8fKF++tXfzhdzh9i5uNcmBQfpNMjjoSlAYs/Vg='"
] as const

/** The visit counter's script and the beacons it sends (see the privacy page). */
const TRACKER_ORIGIN = 'https://analytics.adrienlcp.com'

/** Deezer's CDN: an album cover on the reveal, a clip on the speaker. */
const DEEZER_CDN = 'https://*.dzcdn.net'

/**
 * Spelled out beside `'self'`, which a browser older than CSP 3 does not read
 * as covering a socket to the page's own host.
 */
const SOCKET_ORIGINS = [
  'wss://melee.adrienlcp.com',
  'wss://staging.melee.adrienlcp.com'
] as const

/**
 * The endpoint group `report-to` names, declared by `Reporting-Endpoints`.
 * `report-uri` stays beside it for the browsers without the Reporting API —
 * Firefox, Safari before 16.4 — and a browser with it ignores `report-uri`.
 */
const CSP_REPORT_GROUP = 'csp'

/**
 * `style-src` allows inline styles: the prerendered pages carry React's
 * `style` attributes and the critical stylesheet inlined in each head. The
 * silent clip that unlocks audio is a `data:` URL.
 */
const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  `script-src 'self' ${TRACKER_ORIGIN} ${INLINE_SCRIPT_HASHES.join(' ')}`,
  `connect-src 'self' ${SOCKET_ORIGINS.join(' ')} ${TRACKER_ORIGIN}`,
  "img-src 'self' data:",
  `media-src 'self' data: ${DEEZER_CDN}`,
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "frame-ancestors 'none'",
  "form-action 'self'",
  `report-uri ${API_ROUTES.cspReports}`,
  `report-to ${CSP_REPORT_GROUP}`
].join('; ')

/**
 * Sent on every answer the Worker gives: API, shell and hashed assets alike,
 * and held equal to the `/*` block of `apps/game/public/_headers`, which the
 * asset server sends. The content policy only reports for now: it is enforced
 * once a release has run clean against it.
 */
export const SECURITY_HEADERS = {
  'Content-Security-Policy-Report-Only': CONTENT_SECURITY_POLICY,
  'Permissions-Policy':
    'camera=(), geolocation=(), microphone=(), payment=(), usb=()',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Reporting-Endpoints': `${CSP_REPORT_GROUP}="${API_ROUTES.cspReports}"`,
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY'
} as const

const SWITCHING_PROTOCOLS = 101

/**
 * Rebuilds the response before writing to it, because one fetched from the
 * asset server carries immutable headers. A socket upgrade passes untouched:
 * rebuilding it would drop the socket it carries.
 */
export const withSecurityHeaders: MiddlewareHandler = async (context, next) => {
  await next()

  if (context.res.status === SWITCHING_PROTOCOLS) {
    return
  }

  const response = new Response(context.res.body, context.res)

  for (const [name, value] of Object.entries(SECURITY_HEADERS)) {
    response.headers.set(name, value)
  }

  context.res = undefined
  context.res = response
}
