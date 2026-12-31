import type { Result } from '@adrienlcp/result'
import { zValidator } from '@hono/zod-validator'
import type { Context, Hono } from 'hono'
import { cors } from 'hono/cors'

import type {
  ApiErrorResponse,
  CreateRoomResponse,
  HealthResponse,
  OpenWallPairingResponse,
  RoomExistsResponse,
  SoundCheckResponse,
  TrackListResponse,
  WallPairingPollResponse
} from '@melee/protocol/http'
import {
  BUG_REPORT_BODY_MAX_BYTES,
  bugReportSchema,
  coverQuerySchema,
  createRoomRequestSchema,
  errorReportSchema,
  pairWallRequestSchema,
  playlistParamsSchema,
  playlistPreviewQuerySchema,
  REPORT_BODY_MAX_BYTES,
  soundCheckResponseSchema,
  trackSearchRequestSchema,
  wallPairingCodeSchema,
  wallPairingPollRequestSchema
} from '@melee/protocol/http'
import { API_PREFIX, API_ROUTES, MCP_ROUTE } from '@melee/protocol/routes'
import { PROTOCOL_VERSION } from '@melee/protocol/version'

import { normalizeRoomCode } from '@melee/core/room/room-code'
import { refusesTrialGames } from '@melee/core/room/trial-games'

import { env } from '@/env'
import { nowMs } from '@/infrastructure/clock'
import { registerAdminRoutes } from '@/infrastructure/http/admin-routes'
import {
  limitBody,
  MCP_BODY_MAX_BYTES,
  ROOM_CREATION_BODY_MAX_BYTES,
  SMALL_BODY_MAX_BYTES
} from '@/infrastructure/http/body-limit'
import { refuseCrawlers } from '@/infrastructure/http/crawler-guard'
import { registerCspReportRoute } from '@/infrastructure/http/csp-reports'
import { invalidInput } from '@/infrastructure/http/error-responses'
import type { RoomDoor, WallPairings } from '@/infrastructure/http/http-ports'
import { refuseForeignOrigins } from '@/infrastructure/http/origin-guard'
import {
  type AddressLimits,
  bugReportLimitKey,
  type RateLimiter,
  reportLimitKey
} from '@/infrastructure/http/rate-limit'
import { requestCityOf } from '@/infrastructure/http/request-city'
import { logger } from '@/infrastructure/logging/logger'
import { answerMcp } from '@/infrastructure/mcp/mcp-endpoint'
import {
  fetchClip,
  fetchCover,
  fetchHostTrack,
  fetchTracksFor
} from '@/infrastructure/music/deezer-client'
import {
  type CataloguePool,
  isOutage,
  type MusicSourceFailure
} from '@/infrastructure/music/music-source'
import type { BugReportMailer } from '@/infrastructure/reports/bug-report-mail'
import {
  type ReportStore,
  storedBugReport,
  storedClientReport
} from '@/infrastructure/reports/report-store'

/**
 * A catalogue that matched nothing well-known enough to guess is an empty
 * result, not a broken gateway — the caller renders "nothing here", and 502 is
 * reserved for the catalogue actually being down.
 */
const respondWithTracks = (
  context: Context,
  found: Result<CataloguePool, MusicSourceFailure>
) => {
  const faults =
    found.status === 'failure' ? found.error.faults : found.data.faults

  if (faults.length > 0) {
    const log = isOutage(faults) ? logger.error : logger.warn

    log(
      found.status === 'failure'
        ? 'Could not list tracks'
        : 'Listed tracks past failing catalogue paths',
      { faults, path: context.req.path }
    )
  }

  if (
    found.status === 'failure' &&
    found.error.code === 'no_content_available'
  ) {
    const empty: TrackListResponse = { tracks: [] }

    return context.json(empty)
  }

  if (found.status === 'failure') {
    const error: ApiErrorResponse = {
      code: found.error.code,
      message: 'The music catalogue is unavailable right now'
    }

    return context.json(error, 502)
  }

  const body: TrackListResponse = { tracks: found.data.tracks }

  return context.json(body)
}

const reportRefused: ApiErrorResponse = {
  code: 'invalid_input',
  message: 'A report holds only the fields its schema names'
}

const tooManyReports: ApiErrorResponse = {
  code: 'rate_limited',
  message: 'Too many reports from this room or address'
}

const tooManyBugReports: ApiErrorResponse = {
  code: 'rate_limited',
  message: 'Too many reports from this screen'
}

/**
 * Lets the Worker answer before `work` settles, through `waitUntil`; a
 * runtime with no execution context, the Node suites, waits for it instead.
 */
const afterAnswering = async (
  context: Context,
  work: Promise<void>
): Promise<void> => {
  try {
    context.executionCtx.waitUntil(work)
  } catch {
    await work
  }
}

const parsedJson = (text: string): unknown => {
  try {
    return JSON.parse(text)
  } catch {
    return undefined
  }
}

/**
 * Daft Punk's _Harder, Better, Faster, Stronger_: on Deezer since its first
 * day, ranked near the top for twenty years, and recognised in the first bar.
 */
export const SOUND_CHECK_TRACK_ID = '3135556'

const soundCheckUnavailable: ApiErrorResponse = {
  code: 'music_source_unavailable',
  message: 'The music catalogue is unavailable right now'
}

const pairingNotFound: ApiErrorResponse = {
  code: 'pairing_not_found',
  message: 'That screen code has expired or was never shown'
}

/**
 * Sixteen routes, and none of them play a game — creating a room, checking one
 * exists, browsing the catalogue, keeping a screen's error report, logging
 * what the content policy would block, reading those reports back on `/admin`. Everything
 * that happens while people are playing is a WebSocket frame.
 */
export const registerHttpRoutes = ({
  adminToken,
  app,
  bugReportLimiter,
  limits,
  mailBugReport,
  reportLimiter,
  reports,
  rooms,
  walls
}: {
  /** `ADMIN_TOKEN`, which opens `/api/admin/*`; `null` keeps those routes answering 404. */
  adminToken: string | null
  app: Hono
  /** Counted per address within a room — see `bugReportLimitKey`. */
  bugReportLimiter: RateLimiter
  /**
   * Every route counted per address, in front of anything it wakes: a Durable
   * Object, a Deezer request, a D1 read. Each runtime counts by its own
   * means — one process's memory, or the platform's bindings.
   */
  limits: AddressLimits
  /** Tells the owner of each report sent from the menu, after it is kept; never fails the request. */
  mailBugReport: BugReportMailer
  /** Counted per room, or per address for a screen in none — see `reportLimitKey`. */
  reportLimiter: RateLimiter
  reports: ReportStore
  rooms: RoomDoor
  walls: WallPairings
}): void => {
  // The app and the API share an origin in production, and the Vite dev proxy
  // drops the `Origin` it forwards: only `ALLOWED_ORIGINS` is ever answered.
  app.use(`${API_PREFIX}/*`, cors({ origin: env.allowedOrigins }))
  app.use(
    `${API_PREFIX}/*`,
    refuseForeignOrigins({ allowedOrigins: env.allowedOrigins, reads: false })
  )

  // Open to every origin: it holds no credential and opens no room, and an
  // assistant may run in a browser.
  app.use(MCP_ROUTE, cors({ origin: '*' }))

  registerAdminRoutes({
    adminToken,
    app,
    limitAdmin: limits.adminRequests,
    reports
  })

  app.post(
    MCP_ROUTE,
    limits.mcpCalls,
    limitBody({ maxBytes: MCP_BODY_MAX_BYTES }),
    async (context) => {
      const answer = await answerMcp({
        body: await context.req.text(),
        origin: new URL(context.req.url).origin
      })

      return answer.status === 202
        ? context.body(null, 202)
        : context.json(answer.reply, answer.status)
    }
  )

  app.on(['GET', 'DELETE'], MCP_ROUTE, (context) =>
    context.body(null, 405, { Allow: 'POST' })
  )

  registerCspReportRoute({ app, limit: limits.cspReports })

  app.get(API_ROUTES.health, (context) => {
    const body: HealthResponse = {
      build: env.build,
      committedAt: env.committedAt,
      offersTrialGames: env.TRIAL_GAMES,
      protocolVersion: PROTOCOL_VERSION,
      status: 'ok'
    }

    return context.json(body)
  })

  // Sent with `sendBeacon`, so nobody reads the answer: the body is measured
  // before it is read, and the limit is checked once the room is known.
  app.post(
    API_ROUTES.reports,
    limits.errorReports,
    limitBody({ maxBytes: REPORT_BODY_MAX_BYTES, refusal: reportRefused }),
    async (context) => {
      const text = await context.req.text()
      const report = errorReportSchema.safeParse(parsedJson(text))

      if (!report.success) {
        return context.json(reportRefused, 400)
      }

      const { success } = await reportLimiter.limit({
        key: reportLimitKey({
          address: context.req.header('CF-Connecting-IP'),
          roomCode: report.data.roomCode
        })
      })

      if (!success) {
        return context.json(tooManyReports, 429)
      }

      await reports.record(
        storedClientReport({
          receivedAt: nowMs(),
          report: report.data,
          serverBuild: env.build
        })
      )

      return context.body(null, 204)
    }
  )

  // Sent by a press, so the screen waits for this answer and offers a retry.
  // The log line names the report and never its note or view: those can hold
  // a nickname, and they are read from the store, not from Workers Logs.
  app.post(
    API_ROUTES.bugReports,
    limits.bugReports,
    limitBody({ maxBytes: BUG_REPORT_BODY_MAX_BYTES, refusal: reportRefused }),
    async (context) => {
      const text = await context.req.text()
      const report = bugReportSchema.safeParse(parsedJson(text))

      if (!report.success) {
        return context.json(reportRefused, 400)
      }

      const { success } = await bugReportLimiter.limit({
        key: bugReportLimitKey({
          address: context.req.header('CF-Connecting-IP'),
          roomCode: report.data.roomCode
        })
      })

      if (!success) {
        return context.json(tooManyBugReports, 429)
      }

      const receivedAt = nowMs()
      const id = await reports.record(
        storedBugReport({
          receivedAt,
          report: report.data,
          serverBuild: env.build
        })
      )

      await afterAnswering(context, mailBugReport({ id }))

      logger.info('A screen sent a bug report', {
        browser: `${report.data.browser.name} ${report.data.browser.version}`,
        code: report.data.roomCode,
        events: report.data.events.length,
        game: report.data.game,
        hasNote: report.data.note.length > 0,
        id,
        inAppBrowser: report.data.inAppBrowser,
        phase: report.data.phase,
        receivedAt,
        role: report.data.role,
        route: report.data.route,
        system: report.data.browser.system
      })

      return context.body(null, 204)
    }
  )

  app.post(
    API_ROUTES.rooms,
    refuseCrawlers,
    limits.roomCreation,
    limitBody({ maxBytes: ROOM_CREATION_BODY_MAX_BYTES }),
    zValidator('json', createRoomRequestSchema, invalidInput),
    async (context) => {
      const {
        console,
        door,
        games,
        isDriven,
        isOwnDevice,
        locale,
        recentContentIds
      } = context.req.valid('json')

      if (refusesTrialGames({ games, offersTrialGames: env.TRIAL_GAMES })) {
        const error: ApiErrorResponse = {
          code: 'invalid_input',
          message: 'A game on trial is played on staging alone'
        }

        return context.json(error, 400)
      }

      const opened = await rooms.openRoom({
        games,
        locale,
        marks: {
          // A device that refused audience measurement sends no `console`, and
          // that refusal covers its city too.
          city: console === null ? null : requestCityOf(context.req.raw),
          console,
          door,
          isDriven,
          isOwnDevice,
          recentContentIds
        }
      })

      if (opened === null) {
        const error: ApiErrorResponse = {
          code: 'internal_error',
          message: 'Could not allocate a room code'
        }

        return context.json(error, 503)
      }

      const body: CreateRoomResponse = opened

      return context.json(body, 201)
    }
  )

  // Each lookup wakes the room's Durable Object, and the code space is small
  // enough to walk: counted before either.
  app.get(API_ROUTES.room, limits.roomLookups, async (context) => {
    const code = normalizeRoomCode(context.req.param('code'))
    const body: RoomExistsResponse = {
      exists: code !== null && (await rooms.roomExists(code))
    }

    return context.json(body)
  })

  // A wall asks for a code to show, the host's device vouches for it with the
  // room's token, and the wall collects the token by polling. Rate-limited with
  // room creation: a code is the same cheap allocation a room is.
  app.post(API_ROUTES.walls, limits.roomCreation, async (context) => {
    const opened = await walls.open()

    if (opened === null) {
      const error: ApiErrorResponse = {
        code: 'internal_error',
        message: 'Could not allocate a screen code'
      }

      return context.json(error, 503)
    }

    const body: OpenWallPairingResponse = opened

    return context.json(body, 201)
  })

  // A POST although it reads: the secret rides in the body, because the
  // platform's request log keeps every address and its query.
  app.post(
    API_ROUTES.wall,
    limits.wallPolls,
    limitBody({ maxBytes: SMALL_BODY_MAX_BYTES }),
    zValidator('json', wallPairingPollRequestSchema, invalidInput),
    async (context) => {
      const pairingCode = wallPairingCodeSchema.safeParse(
        context.req.param('pairingCode')
      )

      if (!pairingCode.success) {
        return context.json(pairingNotFound, 404)
      }

      const collected = await walls.collect({
        pairingCode: pairingCode.data,
        secret: context.req.valid('json').secret
      })

      if (collected.status === 'failure') {
        return context.json(pairingNotFound, 404)
      }

      const body: WallPairingPollResponse = collected.data

      return context.json(body)
    }
  )

  // A wrong host token answers 403 where a wrong code answers 404, so the
  // count is what keeps the token from being guessed one answer at a time.
  app.post(
    API_ROUTES.wallPair,
    limits.wallPairings,
    limitBody({ maxBytes: SMALL_BODY_MAX_BYTES }),
    zValidator('json', pairWallRequestSchema, invalidInput),
    async (context) => {
      const pairingCode = wallPairingCodeSchema.safeParse(
        context.req.param('pairingCode')
      )

      // Checked before the room mints a key: a room keeps a handful, and a
      // mistyped code must not push out the key of a wall already paired.
      if (!pairingCode.success || !(await walls.isLive(pairingCode.data))) {
        return context.json(pairingNotFound, 404)
      }

      const { hostToken, roomCode } = context.req.valid('json')

      const wallKey = await rooms.issueWallKey({ code: roomCode, hostToken })

      if (wallKey === null) {
        const error: ApiErrorResponse = {
          code: 'wall_not_paired',
          message: 'Only the device hosting this room can pair a screen to it'
        }

        return context.json(error, 403)
      }

      const paired = await walls.pair({
        pairingCode: pairingCode.data,
        roomCode,
        wallKey
      })

      if (paired.status === 'failure') {
        return context.json(pairingNotFound, 404)
      }

      return context.body(null, 204)
    }
  )

  app.get(API_ROUTES.soundCheck, limits.soundChecks, async (context) => {
    const sample = await fetchHostTrack(
      SOUND_CHECK_TRACK_ID,
      context.req.raw.signal
    )

    if (sample.status === 'failure') {
      const log = isOutage(sample.error.faults) ? logger.error : logger.warn

      log('Could not resolve the sound check sample', {
        faults: sample.error.faults,
        path: context.req.path
      })

      return context.json(soundCheckUnavailable, 502)
    }

    const body = soundCheckResponseSchema.safeParse({
      previewUrl: sample.data.previewUrl
    })

    if (!body.success) {
      logger.error('The sound check sample is served from an unknown host', {
        path: context.req.path,
        previewUrl: sample.data.previewUrl
      })

      return context.json(soundCheckUnavailable, 502)
    }

    const answered: SoundCheckResponse = body.data

    return context.json(answered)
  })

  // A POST although it reads, for the same reason as the wall's poll: what a
  // host typed stays out of the request log (`.claude/rules/privacy.md`).
  app.post(
    API_ROUTES.trackSearch,
    limits.catalogueReads,
    limitBody({ maxBytes: SMALL_BODY_MAX_BYTES }),
    zValidator('json', trackSearchRequestSchema, invalidInput),
    async (context) => {
      const { difficulty, q } = context.req.valid('json')
      const found = await fetchTracksFor({
        difficulty,
        signal: context.req.raw.signal,
        source: { kind: 'search', query: q }
      })

      return respondWithTracks(context, found)
    }
  )

  // A cover fetched here rather than by the screen showing it, so only the
  // speaker, which plays the clip, ever reaches Deezer. Not an open proxy: the
  // address is held to an album cover on Deezer's CDN, a redirect is refused,
  // and only a raster image of a cover's size comes back.
  app.get(
    API_ROUTES.cover,
    limits.coverReads,
    zValidator('query', coverQuerySchema, invalidInput),
    async (context) => {
      const cover = await fetchCover(
        context.req.valid('query').src,
        context.req.raw.signal
      )

      if (cover.status === 'failure') {
        return context.body(null, 502)
      }

      const { body, cacheControl, contentType } = cover.data

      return context.body(body, 200, {
        'cache-control': cacheControl ?? 'public, max-age=86400',
        'content-type': contentType,
        // An <img> of another site sends no Origin, so this is what keeps the
        // route from hosting Deezer's covers for any page, on this Worker's bill.
        'cross-origin-resource-policy': 'same-origin'
      })
    }
  )

  // The clip on screen, for a player who switched the sound on: Deezer's own
  // address names the track, so the room is asked for it by an id that does
  // not. Streamed and never kept, Deezer's terms forbidding a copy (III.4).
  app.get(API_ROUTES.roomClip, limits.clipReads, async (context) => {
    const code = normalizeRoomCode(context.req.param('code'))
    const url =
      code === null
        ? null
        : await rooms.clipUrl({ clipId: context.req.param('clipId'), code })

    if (url === null) {
      return context.body(null, 404)
    }

    const clip = await fetchClip({
      range: context.req.header('range') ?? null,
      signal: context.req.raw.signal,
      url
    })

    return clip.status === 'failure'
      ? context.body(null, 502)
      : context.body(clip.data.body, clip.data.status, {
          ...clip.data.headers,
          'cache-control': 'no-store',
          'cross-origin-resource-policy': 'same-origin'
        })
  })

  // A playlist id is copied out of a Deezer URL, so the host has no way of
  // knowing they pasted the wrong one until the first round comes up empty.
  app.get(
    API_ROUTES.playlistTracks,
    limits.catalogueReads,
    zValidator('param', playlistParamsSchema, invalidInput),
    zValidator('query', playlistPreviewQuerySchema, invalidInput),
    async (context) => {
      const { difficulty } = context.req.valid('query')
      const { playlistId } = context.req.valid('param')
      const found = await fetchTracksFor({
        difficulty,
        signal: context.req.raw.signal,
        source: {
          kind: 'playlist',
          playlistId
        }
      })

      return respondWithTracks(context, found)
    }
  )
}
