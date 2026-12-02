import type { MiddlewareHandler } from 'hono'

import type { ApiErrorResponse } from '@melee/protocol/http'

/** The shape of a Workers Rate Limiting binding, so a test can stand in for it. */
export type RateLimiter = {
  limit: (options: { key: string }) => Promise<{ success: boolean }>
}

const IPV6_GROUPS = 8
const IPV6_PREFIX_GROUPS = 4

/**
 * The key an address is counted under: an IPv4 address whole, an IPv6 one by
 * its /64, because one line is handed a whole /64 and rotating inside it
 * would otherwise be a fresh allowance per request.
 */
export const limitedAddress = (address: string | undefined): string => {
  if (address === undefined) {
    return 'unknown'
  }

  if (!address.includes(':')) {
    return address
  }

  const [head = '', tail] = address.toLowerCase().split('::')
  const headGroups = head === '' ? [] : head.split(':')
  const tailGroups = tail === undefined || tail === '' ? [] : tail.split(':')
  const zeros = Array.from(
    {
      length: Math.max(0, IPV6_GROUPS - headGroups.length - tailGroups.length)
    },
    () => '0'
  )

  return `${[...headGroups, ...zeros, ...tailGroups].slice(0, IPV6_PREFIX_GROUPS).join(':')}::/64`
}

/**
 * A screen in a room is counted by the room, so a table whose every screen
 * hits the same bug spends one allowance; a screen in none by its address,
 * which is the limiter's key and never written anywhere.
 */
export const reportLimitKey = ({
  address,
  roomCode
}: {
  address: string | undefined
  roomCode: string | null
}): string =>
  roomCode === null ? `address:${limitedAddress(address)}` : `room:${roomCode}`

/**
 * The platform's counter rather than one process's: an isolate holds nothing
 * between two requests. Its window is a minute at most, so each limit is set
 * in `wrangler.jsonc` per minute rather than per ten.
 */
const limitPerAddressWith =
  ({
    limiter,
    refusal
  }: {
    limiter: RateLimiter
    refusal: ApiErrorResponse
  }): MiddlewareHandler =>
  async (context, next) => {
    const { success } = await limiter.limit({
      key: limitedAddress(context.req.header('CF-Connecting-IP'))
    })

    if (!success) {
      return context.json(refusal, 429)
    }

    await next()
  }

export const limitRoomCreationWith = (
  limiter: RateLimiter
): MiddlewareHandler =>
  limitPerAddressWith({
    limiter,
    refusal: {
      code: 'rate_limited',
      message: 'Too many rooms created from this address'
    }
  })

/**
 * Counted before the body is read: the report routes' own keys come from the
 * report's room code, which the sender writes, so one address sending a
 * different code each time was never counted twice. Each route takes its own
 * limiter, so a table whose screens loop on a crash still sends a bug report.
 */
export const limitReportsPerAddressWith = (
  limiter: RateLimiter
): MiddlewareHandler =>
  limitPerAddressWith({
    limiter,
    refusal: {
      code: 'rate_limited',
      message: 'Too many reports from this address'
    }
  })

/** Each check spends a Deezer request, so a held-down press cannot drain the quota. */
export const limitSoundChecksWith = (limiter: RateLimiter): MiddlewareHandler =>
  limitPerAddressWith({
    limiter,
    refusal: {
      code: 'rate_limited',
      message: 'Too many sound checks from this address'
    }
  })

/**
 * A sent report is counted per screen as near as the server can tell one
 * without an identifier of its own: the address within the room, so a whole
 * table on one Wi-Fi does not share two reports a minute with a table across
 * town. The address is the limiter's key and is never written.
 */
export const bugReportLimitKey = ({
  address,
  roomCode
}: {
  address: string | undefined
  roomCode: string | null
}): string =>
  `${roomCode === null ? 'no-room' : `room:${roomCode}`}:address:${limitedAddress(address)}`
