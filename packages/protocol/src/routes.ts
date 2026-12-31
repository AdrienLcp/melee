export const API_PREFIX = '/api'
export const SOCKET_PREFIX = '/ws'

/**
 * Every path either end of the wire names. The server registers the pattern and
 * the client fills it in with `fillRoute`, so a renamed route is one edit and a
 * missing parameter is a type error rather than a 404.
 */
export const API_ROUTES = {
  adminFlags: `${API_PREFIX}/admin/flags`,
  adminReport: `${API_PREFIX}/admin/reports/:id`,
  adminReports: `${API_PREFIX}/admin/reports`,
  adminRooms: `${API_PREFIX}/admin/rooms`,
  adminRounds: `${API_PREFIX}/admin/rounds`,
  adminTable: `${API_PREFIX}/admin/tables/:id`,
  adminTables: `${API_PREFIX}/admin/tables`,
  bugReports: `${API_PREFIX}/bug-reports`,
  cover: `${API_PREFIX}/covers`,
  cspReports: `${API_PREFIX}/csp-reports`,
  health: `${API_PREFIX}/health`,
  playlistTracks: `${API_PREFIX}/playlists/:playlistId/tracks`,
  reports: `${API_PREFIX}/reports`,
  room: `${API_PREFIX}/rooms/:code`,
  roomClip: `${API_PREFIX}/rooms/:code/clips/:clipId`,
  rooms: `${API_PREFIX}/rooms`,
  soundCheck: `${API_PREFIX}/sound-check`,
  trackSearch: `${API_PREFIX}/tracks/search`,
  wall: `${API_PREFIX}/walls/:pairingCode`,
  wallPair: `${API_PREFIX}/walls/:pairingCode/pair`,
  walls: `${API_PREFIX}/walls`
} as const

export const ROOM_SOCKET_ROUTE = `${SOCKET_PREFIX}/rooms/:code` as const

/** Where an assistant reaches the Model Context Protocol endpoint. */
export const MCP_ROUTE = '/mcp'

/**
 * The page a shared evening opens on. The evening rides in the fragment, which
 * no request carries, so the server that wrote the link never reads it back.
 */
export const EVENING_PAGE_ROUTE = '/:locale/evening'

/** The back office, and the parameter that opens it on one report. */
export const ADMIN_PAGE_ROUTE = '/admin'
export const ADMIN_REPORT_PARAM = 'report'

/** The address a sent report's mail carries. */
export const adminReportPathFor = (id: number): string =>
  `${ADMIN_PAGE_ROUTE}?${ADMIN_REPORT_PARAM}=${id}`

/**
 * The first segment of every page whose address names no language: a room's
 * screens, the two ends of pairing a wall, the back office. The app routes
 * them, and the Worker serves their document in the language the request asks
 * for, so both ends read this one list.
 */
export const LOCALE_FREE_PAGES = [
  'admin',
  'host',
  'invite',
  'pair',
  'play',
  'wall'
] as const

type RouteParam<TRoute extends string> =
  TRoute extends `${string}:${infer Param}/${infer Rest}`
    ? Param | RouteParam<Rest>
    : TRoute extends `${string}:${infer Param}`
      ? Param
      : never

export const fillRoute = <TRoute extends string>(
  route: TRoute,
  params: Readonly<Record<RouteParam<TRoute>, string>>
): string => {
  const values: Readonly<Record<string, string>> = params

  return route.replace(/:(\w+)/g, (_, name: string) =>
    encodeURIComponent(values[name] ?? '')
  )
}
