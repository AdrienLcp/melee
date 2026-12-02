import type { MiddlewareHandler } from 'hono'

/**
 * Sent on every answer the Worker gives: API, shell and hashed assets alike.
 * The content policy is not here yet; it has to name the tracker, the cover
 * and clip hosts and the prerendered inline scripts first.
 */
export const SECURITY_HEADERS = {
  'Permissions-Policy':
    'camera=(), geolocation=(), microphone=(), payment=(), usb=()',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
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
