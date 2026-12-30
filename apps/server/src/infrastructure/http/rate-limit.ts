import type { Context, MiddlewareHandler } from 'hono'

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

const isWithinAllowance = async ({
  context,
  limiter
}: {
  context: Context
  limiter: RateLimiter
}): Promise<boolean> => {
  const { success } = await limiter.limit({
    key: limitedAddress(context.req.header('CF-Connecting-IP'))
  })

  return success
}

/**
 * The platform's counter rather than one process's: an isolate holds nothing
 * between two requests. Its window is a minute at most, so each limit is set
 * in `cloudflare.config.ts` per minute rather than per ten.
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
    if (!(await isWithinAllowance({ context, limiter }))) {
      return context.json(refusal, 429)
    }

    await next()
  }

const ADDRESS_REFUSALS = {
  adminRequests: 'Too many admin requests from this address',
  bugReports: 'Too many reports from this address',
  catalogueReads: 'Too many catalogue searches from this address',
  clipReads: 'Too many clips from this address',
  coverReads: 'Too many covers from this address',
  cspReports: 'Too many content policy reports from this address',
  errorReports: 'Too many reports from this address',
  mcpCalls: 'Too many assistant calls from this address',
  roomCreation: 'Too many rooms created from this address',
  roomLookups: 'Too many room lookups from this address',
  soundChecks: 'Too many sound checks from this address',
  wallPairings: 'Too many screen pairings from this address',
  wallPolls: 'Too many screen code checks from this address'
} as const

/** Every HTTP route counted per address, each against a limiter of its own. */
export type AddressLimitedRoute = keyof typeof ADDRESS_REFUSALS

export type AddressLimits = Record<AddressLimitedRoute, MiddlewareHandler>

/**
 * One limiter per route, so a table spending one allowance never spends
 * another's: screens looping on a crash still send a bug report, and a wall
 * polling for its code never stops the host from opening the room. The report
 * routes are counted before the body is read, because their own keys come
 * from the room code the sender writes.
 */
export const addressLimitsWith = (
  limiters: Record<AddressLimitedRoute, RateLimiter>
): AddressLimits => {
  const limitFor = (route: AddressLimitedRoute): MiddlewareHandler =>
    limitPerAddressWith({
      limiter: limiters[route],
      refusal: { code: 'rate_limited', message: ADDRESS_REFUSALS[route] }
    })

  return {
    adminRequests: limitFor('adminRequests'),
    bugReports: limitFor('bugReports'),
    catalogueReads: limitFor('catalogueReads'),
    clipReads: limitFor('clipReads'),
    coverReads: limitFor('coverReads'),
    cspReports: limitFor('cspReports'),
    errorReports: limitFor('errorReports'),
    mcpCalls: limitFor('mcpCalls'),
    roomCreation: limitFor('roomCreation'),
    roomLookups: limitFor('roomLookups'),
    soundChecks: limitFor('soundChecks'),
    wallPairings: limitFor('wallPairings'),
    wallPolls: limitFor('wallPolls')
  }
}

/**
 * Refused with a bare 429 before the room's Durable Object is asked: every
 * upgrade wakes one, and a code that names no room wakes one too.
 */
export const limitRoomSocketsWith =
  (limiter: RateLimiter): MiddlewareHandler =>
  async (context, next) => {
    if (!(await isWithinAllowance({ context, limiter }))) {
      return context.text('Too many connections from this address', 429)
    }

    await next()
  }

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
