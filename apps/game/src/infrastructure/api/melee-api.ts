import { Result } from '@adrienlcp/result'
import type { z } from 'zod'

import {
  type AdminLiveRoomsResponse,
  type AdminReportResponse,
  type AdminReportsQuery,
  type AdminReportsResponse,
  type AdminTableDetail,
  type FlaggedContent,
  adminLiveRoomsResponseSchema,
  adminReportResponseSchema,
  adminReportsResponseSchema,
  adminTableDetailSchema
} from '@melee/protocol/admin'
import type { Difficulty } from '@melee/protocol/difficulty'
import type { OpenableGame } from '@melee/protocol/game'
import {
  type BugReport,
  type CatalogueTrack,
  type CoverQuery,
  type CreateRoomRequest,
  type CreateRoomResponse,
  createRoomResponseSchema,
  type ErrorReport,
  type HealthResponse,
  healthResponseSchema,
  type OpenWallPairingResponse,
  openWallPairingResponseSchema,
  type PairWallRequest,
  type PlaylistPreviewQuery,
  roomExistsResponseSchema,
  type SoundCheckResponse,
  soundCheckResponseSchema,
  type TrackSearchRequest,
  trackListResponseSchema,
  type WallPairingCode,
  type WallPairingPollRequest,
  type WallPairingPollResponse,
  wallPairingPollResponseSchema
} from '@melee/protocol/http'
import type { RoomCode } from '@melee/protocol/identifiers'
import {
  LEDGER_PAGE_ROWS,
  type LedgerCursor,
  type LedgerRound,
  type LedgerTable,
  ledgerRoundsPageSchema,
  ledgerTablesPageSchema
} from '@melee/protocol/ledger'
import type { Locale } from '@melee/protocol/locale'
import { API_ROUTES, fillRoute } from '@melee/protocol/routes'

import { BUILD_FILE, buildFileSchema } from './build-file'

/** A failure the user is told about, through `apiErrorKey`. */
export type ApiError =
  | 'unreachable'
  | 'unexpected_response'
  | 'rejected'
  | 'rate_limited'

/**
 * `aborted` is the caller's own signal answering, so it is kept out of
 * `ApiError`: a superseded request is dropped without a word, and rendering it
 * would blame the network for a request nobody wanted any more.
 */
export type ApiFailure = ApiError | 'aborted'

type Cancellable = {
  /** Aborts the request, which then fails with `aborted`. */
  signal?: AbortSignal
}

const TOO_MANY_REQUESTS = 429
const SERVER_FAULT = 500

/**
 * Fire and forget: `sendBeacon` survives the page unloading under it, which is
 * when an error screen's tab is closed; `fetch` with `keepalive` stands in on a
 * browser that refuses the beacon. Nobody reads the answer.
 */
export const sendErrorReport = (report: ErrorReport): void => {
  const body = JSON.stringify(report)

  if (
    navigator.sendBeacon?.(
      API_ROUTES.reports,
      new Blob([body], { type: 'application/json' })
    )
  ) {
    return
  }

  void fetch(API_ROUTES.reports, {
    body,
    headers: { 'content-type': 'application/json' },
    keepalive: true,
    method: 'POST'
  }).catch(() => undefined)
}

/**
 * A report somebody pressed _Send_ on, so unlike an error report it is
 * awaited: the menu says it went, or offers to send it again.
 */
export const sendBugReport = async (
  report: BugReport
): Promise<Result<void, ApiError>> => {
  try {
    const response = await fetch(API_ROUTES.bugReports, {
      body: JSON.stringify(report),
      headers: { 'content-type': 'application/json' },
      method: 'POST'
    })

    if (response.status === TOO_MANY_REQUESTS) {
      return Result.failure('rate_limited')
    }

    return response.ok ? Result.success() : Result.failure('rejected')
  } catch {
    return Result.failure('unreachable')
  }
}

/**
 * The whole HTTP surface of the app. Everything that happens during a game goes
 * through the socket instead — see `infrastructure/messaging`.
 */
export const createRoom = async ({
  console,
  door,
  games,
  isDriven,
  isOwnDevice,
  locale,
  recentContentIds,
  signal
}: Cancellable &
  Pick<
    CreateRoomRequest,
    'console' | 'door' | 'isDriven' | 'isOwnDevice' | 'recentContentIds'
  > & {
    /** The games ticked: none opens a room on nothing chosen, several a line-up. */
    games: readonly OpenableGame[]
    /** What the host reads, which is what a quiz opens on until they say otherwise. */
    locale: Locale
  }): Promise<Result<CreateRoomResponse, ApiFailure>> =>
  request(API_ROUTES.rooms, createRoomResponseSchema, {
    body: JSON.stringify({
      console,
      door,
      games: [...games],
      isDriven,
      isOwnDevice,
      locale,
      recentContentIds
    } satisfies CreateRoomRequest),
    headers: { 'content-type': 'application/json' },
    method: 'POST',
    signal
  })

export const fetchHealth = async ({ signal }: Cancellable = {}): Promise<
  Result<HealthResponse, ApiFailure>
> => request(API_ROUTES.health, healthResponseSchema, { signal })

/** A sample the console plays to check the room hears it, signed afresh. */
/** The build online now, read from a file the asset server answers for free. */
export const fetchOnlineBuild = async ({ signal }: Cancellable = {}): Promise<
  Result<string, ApiFailure>
> => {
  const file = await request(`/${BUILD_FILE}`, buildFileSchema, {
    cache: 'no-cache',
    signal
  })

  return file.status === 'failure' ? file : Result.success(file.data.build)
}

export const fetchSoundCheck = async ({ signal }: Cancellable = {}): Promise<
  Result<SoundCheckResponse, ApiFailure>
> => request(API_ROUTES.soundCheck, soundCheckResponseSchema, { signal })

type AdminRequest = Cancellable & {
  /** `ADMIN_TOKEN`; a wrong one fails with `rejected`, as the server answers 404. */
  adminKey: string
}

const asAdmin = ({ adminKey, signal }: AdminRequest): RequestInit => ({
  headers: { Authorization: `Bearer ${adminKey}` },
  signal
})

export const fetchAdminRooms = async (
  admin: AdminRequest
): Promise<Result<AdminLiveRoomsResponse, ApiFailure>> =>
  request(API_ROUTES.adminRooms, adminLiveRoomsResponseSchema, asAdmin(admin))

export const fetchAdminReports = async ({
  query,
  ...admin
}: AdminRequest & {
  query: Partial<AdminReportsQuery>
}): Promise<Result<AdminReportsResponse, ApiFailure>> =>
  request(
    withQuery(
      API_ROUTES.adminReports,
      Object.fromEntries(
        Object.entries(query)
          .filter(([, value]) => value !== undefined)
          .map(([name, value]) => [name, String(value)])
      )
    ),
    adminReportsResponseSchema,
    asAdmin(admin)
  )

/** The rounds and the closed tables of a window, as the database kept them. */
export type Ledger = { rounds: LedgerRound[]; tables: LedgerTable[] }

/** Every row of the window, a page after the other until one comes short. */
const everyRow = async <Row>({
  cursorOf,
  from,
  route,
  schema,
  to,
  ...admin
}: AdminRequest & {
  cursorOf: (row: Row) => LedgerCursor
  from: number
  route: string
  schema: z.ZodType<Row[]>
  to: number
}): Promise<Result<Row[], ApiFailure>> => {
  const rows: Row[] = []
  let after: LedgerCursor | null = null

  for (;;) {
    const query: Record<string, string> = {
      from: String(from),
      to: String(to),
      ...(after === null
        ? {}
        : { afterAt: String(after.at), afterId: after.id })
    }
    const page = await request(withQuery(route, query), schema, asAdmin(admin))

    if (page.status === 'failure') {
      return page
    }

    rows.push(...page.data)

    const last = page.data.at(-1)

    if (last === undefined || page.data.length < LEDGER_PAGE_ROWS) {
      return Result.success(rows)
    }

    after = cursorOf(last)
  }
}

export const fetchAdminLedger = async (
  window: AdminRequest & { from: number; to: number }
): Promise<Result<Ledger, ApiFailure>> => {
  const [rounds, tables] = await Promise.all([
    everyRow({
      ...window,
      cursorOf: ({ endedAt, roundId }) => ({ at: endedAt, id: roundId }),
      route: API_ROUTES.adminRounds,
      schema: ledgerRoundsPageSchema
    }),
    everyRow({
      ...window,
      cursorOf: ({ closedAt, tableId }) => ({ at: closedAt, id: tableId }),
      route: API_ROUTES.adminTables,
      schema: ledgerTablesPageSchema
    })
  ])

  if (rounds.status === 'failure') {
    return rounds
  }

  return tables.status === 'failure'
    ? tables
    : Result.success({ rounds: rounds.data, tables: tables.data })
}

/** What the ledger's pages leave out of a table: its settings, and what each round paid. */
export const fetchAdminTable = async ({
  id,
  ...admin
}: AdminRequest & { id: string }): Promise<
  Result<AdminTableDetail, ApiFailure>
> =>
  request(
    fillRoute(API_ROUTES.adminTable, { id }),
    adminTableDetailSchema,
    asAdmin(admin)
  )

export const fetchAdminReport = async ({
  id,
  ...admin
}: AdminRequest & { id: number }): Promise<
  Result<AdminReportResponse, ApiFailure>
> =>
  request(
    fillRoute(API_ROUTES.adminReport, { id: String(id) }),
    adminReportResponseSchema,
    asAdmin(admin)
  )

/** Erases one report for good: a 404 means it was already gone, and reads as `rejected`. */
export const deleteAdminReport = async ({
  id,
  ...admin
}: AdminRequest & { id: number }): Promise<Result<void, ApiFailure>> => {
  try {
    const response = await fetch(
      fillRoute(API_ROUTES.adminReport, { id: String(id) }),
      { ...asAdmin(admin), method: 'DELETE' }
    )

    return response.ok ? Result.success() : Result.failure('rejected')
  } catch {
    return Result.failure(admin.signal?.aborted ? 'aborted' : 'unreachable')
  }
}

const eraseAsAdmin = async ({
  body,
  route,
  ...admin
}: AdminRequest & { body: object; route: string }): Promise<
  Result<void, ApiFailure>
> => {
  try {
    const { headers, ...init } = asAdmin(admin)
    const response = await fetch(route, {
      ...init,
      body: JSON.stringify(body),
      headers: { ...headers, 'Content-Type': 'application/json' },
      method: 'DELETE'
    })

    return response.ok ? Result.success() : Result.failure('rejected')
  } catch {
    return Result.failure(admin.signal?.aborted ? 'aborted' : 'unreachable')
  }
}

/** Erases the reports of one fault in one request; one already gone is no failure. */
export const deleteAdminReports = async ({
  ids,
  ...admin
}: AdminRequest & { ids: readonly number[] }): Promise<
  Result<void, ApiFailure>
> => eraseAsAdmin({ ...admin, body: { ids }, route: API_ROUTES.adminReports })

/** Takes the flags off these contents, on every round that dealt them. */
export const clearAdminFlags = async ({
  contents,
  ...admin
}: AdminRequest & { contents: readonly FlaggedContent[] }): Promise<
  Result<void, ApiFailure>
> =>
  eraseAsAdmin({ ...admin, body: { contents }, route: API_ROUTES.adminFlags })

export const roomExists = async ({
  code,
  signal
}: Cancellable & { code: RoomCode }): Promise<Result<boolean, ApiFailure>> => {
  const answer = await request(
    fillRoute(API_ROUTES.room, { code }),
    roomExistsResponseSchema,
    { signal }
  )

  return answer.status === 'failure'
    ? answer
    : Result.success(answer.data.exists)
}

export const openWallPairing = async ({ signal }: Cancellable = {}): Promise<
  Result<OpenWallPairingResponse, ApiFailure>
> =>
  request(API_ROUTES.walls, openWallPairingResponseSchema, {
    method: 'POST',
    signal
  })

export const pollWallPairing = async ({
  pairingCode,
  secret,
  signal
}: Cancellable & {
  pairingCode: WallPairingCode
  secret: string
}): Promise<Result<WallPairingPollResponse, ApiFailure>> =>
  request(
    fillRoute(API_ROUTES.wall, { pairingCode }),
    wallPairingPollResponseSchema,
    {
      body: JSON.stringify({ secret } satisfies WallPairingPollRequest),
      headers: { 'content-type': 'application/json' },
      method: 'POST',
      signal
    }
  )

/** Answers nothing on success, so there is no body to parse. */
export const pairWall = async ({
  pairingCode,
  signal,
  ...body
}: Cancellable & PairWallRequest & { pairingCode: WallPairingCode }): Promise<
  Result<void, ApiFailure>
> => {
  try {
    const response = await fetch(
      fillRoute(API_ROUTES.wallPair, { pairingCode }),
      {
        body: JSON.stringify(body satisfies PairWallRequest),
        headers: { 'content-type': 'application/json' },
        method: 'POST',
        signal
      }
    )

    return response.ok ? Result.success() : Result.failure('rejected')
  } catch {
    return Result.failure(signal?.aborted ? 'aborted' : 'unreachable')
  }
}

export const fetchPlaylistTracks = async ({
  difficulty,
  playlistId,
  signal
}: Cancellable & {
  difficulty: Difficulty
  playlistId: string
}): Promise<Result<CatalogueTrack[], ApiFailure>> =>
  requestTracks(
    withQuery(fillRoute(API_ROUTES.playlistTracks, { playlistId }), {
      difficulty
    } satisfies PlaylistPreviewQuery),
    { signal }
  )

export const searchTracks = async ({
  difficulty,
  query,
  signal
}: Cancellable & {
  difficulty: Difficulty
  query: string
}): Promise<Result<CatalogueTrack[], ApiFailure>> =>
  requestTracks(API_ROUTES.trackSearch, {
    body: JSON.stringify({ difficulty, q: query } satisfies TrackSearchRequest),
    headers: { 'content-type': 'application/json' },
    method: 'POST',
    signal
  })

/**
 * Where a screen loads a track's cover from: the Worker, which fetches it from
 * Deezer's CDN on the screen's behalf, so no address but the speaker's ever
 * reaches Deezer.
 */
export const coverSourceOf = (coverUrl: string): string =>
  withQuery(API_ROUTES.cover, { src: coverUrl } satisfies CoverQuery)

const requestTracks = async (
  path: string,
  init: RequestInit
): Promise<Result<CatalogueTrack[], ApiFailure>> => {
  const trackList = await request(path, trackListResponseSchema, init)

  return trackList.status === 'failure'
    ? trackList
    : Result.success(trackList.data.tracks)
}

const withQuery = (
  path: string,
  query: Readonly<Record<string, string>>
): string => `${path}?${new URLSearchParams(query)}`

/**
 * Responses are validated against the same schemas the server builds them from,
 * so a contract drift surfaces here rather than as `undefined` three components
 * deep.
 */
const request = async <TData>(
  path: string,
  schema: z.ZodType<TData>,
  init?: RequestInit
): Promise<Result<TData, ApiFailure>> => {
  let response: Response

  try {
    response = await fetch(path, init)
  } catch {
    return Result.failure(init?.signal?.aborted ? 'aborted' : 'unreachable')
  }

  // Told apart from a plain refusal because it is the one the caller can act
  // on: "wait a moment" is advice, "the server refused that" is not.
  if (response.status === TOO_MANY_REQUESTS) {
    return Result.failure('rate_limited')
  }

  // A server that failed refused nothing: read as a refusal, a crash of the
  // statistics made `/admin` forget the key it had just accepted.
  if (response.status >= SERVER_FAULT) {
    return Result.failure('unreachable')
  }

  if (!response.ok) {
    return Result.failure('rejected')
  }

  // A 200 is not a promise of JSON. A host waking a sleeping instance answers
  // the first request with its own HTML holding page, and parsing that used to
  // throw past this function into whatever was awaiting it.
  let body: unknown

  try {
    body = await response.json()
  } catch {
    return Result.failure(
      init?.signal?.aborted ? 'aborted' : 'unexpected_response'
    )
  }

  const parsed = schema.safeParse(body)

  return parsed.success
    ? Result.success(parsed.data)
    : Result.failure('unexpected_response')
}
