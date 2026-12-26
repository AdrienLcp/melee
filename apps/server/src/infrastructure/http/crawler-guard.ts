import type { MiddlewareHandler } from 'hono'

import type { ApiErrorResponse } from '@melee/protocol/http'

/** A crawler signs its user agent with the page that explains it; no browser carries an address there. */
const CRAWLER_SIGNATURE = /\+https?:\/\//i

const crawlerRefused: ApiErrorResponse = {
  code: 'invalid_input',
  message: 'A crawler opens no room'
}

/**
 * `/host/new` opens a room as it loads, and every game's page links to it:
 * Meta's crawler runs scripts, ignores the `Disallow` in `robots.txt` and
 * opened one room per link, 33 on the morning of 26 December 2026.
 */
export const refuseCrawlers: MiddlewareHandler = async (context, next) => {
  if (CRAWLER_SIGNATURE.test(context.req.header('User-Agent') ?? '')) {
    return context.json(crawlerRefused, 403)
  }

  await next()
}
