import type { MiddlewareHandler } from 'hono'

import type { ApiErrorResponse } from '@melee/protocol/http'

const READING_METHODS = new Set(['GET', 'HEAD', 'OPTIONS'])

const foreignOrigin: ApiErrorResponse = {
  code: 'foreign_origin',
  message: 'This server only answers the pages it serves'
}

/**
 * A request with no `Origin` is not a browser page acting on a visitor's
 * behalf — a server, `curl`, `sendBeacon` from the same origin in an older
 * browser — and passes; one naming the server's own origin, or one of
 * `ALLOWED_ORIGINS`, passes too.
 */
export const isForeignOrigin = ({
  allowedOrigins,
  origin,
  url
}: {
  allowedOrigins: readonly string[]
  origin: string | undefined
  url: string
}): boolean =>
  origin !== undefined &&
  origin !== new URL(url).origin &&
  !allowedOrigins.includes(origin)

/**
 * CORS only decides whether a foreign page may _read_ an answer: a "simple"
 * POST — `text/plain`, no body at all — is still processed. Nothing here is
 * an ambient credential a foreign page could ride, so what this refuses is a
 * foreign page spending its visitors' rate-limit allowance and the server's
 * work. `reads` says whether a GET is checked too: a socket upgrade is one,
 * and a browser always names its origin on it.
 */
export const refuseForeignOrigins =
  ({
    allowedOrigins,
    reads
  }: {
    allowedOrigins: readonly string[]
    /** `true` on the socket upgrade, a GET; `false` lets every reading request through. */
    reads: boolean
  }): MiddlewareHandler =>
  async (context, next) => {
    const isChecked = reads || !READING_METHODS.has(context.req.method)

    if (
      isChecked &&
      isForeignOrigin({
        allowedOrigins,
        origin: context.req.header('Origin'),
        url: context.req.url
      })
    ) {
      return context.json(foreignOrigin, 403)
    }

    await next()
  }
