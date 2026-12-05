import type { MiddlewareHandler } from 'hono'
import { bodyLimit } from 'hono/body-limit'

import type { ApiErrorResponse } from '@melee/protocol/http'

/** Every JSON body a screen posts outside the reports: a room's games, a secret, a typed search. */
export const SMALL_BODY_MAX_BYTES = 4096

/**
 * The create-room request, which carries what the console's last tables
 * played: `RECENT_CONTENT_MAX` ids at their longest, quoted, beside a small body.
 */
export const ROOM_CREATION_BODY_MAX_BYTES = 131_072

/** A JSON-RPC call, whose arguments carry an evening's whole line-up. */
export const MCP_BODY_MAX_BYTES = 65_536

const tooLarge = (maxBytes: number): ApiErrorResponse => ({
  code: 'invalid_input',
  message: `A body fits in ${maxBytes} bytes`
})

/**
 * Refuses a body over `maxBytes` with 413 before it is read: a declared length
 * at once, a streamed one as soon as it passes, so no route holds more in
 * memory than its own ceiling. Placed after the route's limiter, so a refused
 * body is still counted.
 */
export const limitBody = ({
  maxBytes,
  refusal = tooLarge(maxBytes)
}: {
  maxBytes: number
  /** What the 413 says, where a route answers its refusals in a shape of its own. */
  refusal?: ApiErrorResponse
}): MiddlewareHandler =>
  bodyLimit({
    maxSize: maxBytes,
    onError: (context) => context.json(refusal, 413)
  })
