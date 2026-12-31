import {
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useSyncExternalStore
} from 'react'
import {
  generatePath,
  matchPath,
  type NavigateOptions,
  type PathParam,
  type To,
  useLocation,
  useNavigate,
  useNavigationType,
  useParams,
  useSearchParams
} from 'react-router'

import type { ShelvedGame } from '@melee/protocol/game'
import {
  type WallPairingCode,
  wallPairingCodeSchema
} from '@melee/protocol/http'
import {
  type HostToken,
  hostTokenSchema,
  type RoomCode
} from '@melee/protocol/identifiers'
import { isLocale, type Locale } from '@melee/protocol/locale'
import {
  ADMIN_PAGE_ROUTE,
  ADMIN_REPORT_PARAM,
  EVENING_PAGE_ROUTE,
  MCP_ROUTE
} from '@melee/protocol/routes'

import { eveningFragmentOf } from '@melee/core/room/evening-link'
import {
  type ReadyMadeLineUpId,
  readyMadeLineUpIds
} from '@melee/core/room/ready-made-line-ups'
import { renamedGameKindOf } from '@melee/core/room/renamed-game-kinds'
import { normalizeRoomCode } from '@melee/core/room/room-code'
import type { SavedEvening } from '@melee/core/room/saved-evening'
import { cardOfFormat } from '@melee/core/room/shelf-cards'
import { isShelvedGame } from '@melee/core/room/shelved-game'

import { savedEveningSchema } from '@/infrastructure/storage/preferences-storage'

/**
 * Every page a crawler is meant to reach names the language it is written in,
 * because a search index holds one document per URL and does not vary
 * `Accept-Language`: an app that decides its language at runtime has exactly one
 * of them indexed, whatever a visitor sees.
 *
 * `/:game` sits on the segment after it, and the namespace it shares moved with
 * it. A page added beside `credits` takes that word out of the shelf's reach for
 * good, and nothing would say so: `isShelvedGame` would still answer yes, the
 * static route would still win, and that game's front door would simply be
 * unreachable with no error anywhere. Adding a page under a locale means reading
 * `shelvedGames` first, and adding a game means reading this.
 */
export const localizedPaths = {
  assistant: '/:locale/assistant',
  credits: '/:locale/credits',
  evening: EVENING_PAGE_ROUTE,
  game: '/:locale/:game',
  home: '/:locale',
  legal: '/:locale/legal'
} as const

/**
 * The page a front door links to, which opens the table on arrival and takes
 * its room's address in its place. A static segment, so it outranks
 * `/host/:roomCode`, and no room code is three letters long.
 */
const NEW_TABLE_PATH = '/host/new'

/**
 * The page that composes an evening before any room exists. Beside the
 * new-table page it opens, and static for the same reason.
 */
export const COMPOSE_PATH = '/host/compose'

const EDITED_EVENING_PARAM = 'evening'

/**
 * The compose page opened on an evening the host kept, by its name: in the
 * address rather than the router's state, so it holds through a reload and a
 * new tab.
 */
export const composePathFor = (name: string): string =>
  `${COMPOSE_PATH}?${new URLSearchParams({ [EDITED_EVENING_PARAM]: name })}`

/** The name of the kept evening the compose page was opened on, or `null`. */
export const useEditedEveningName = (): string | null =>
  useSearchParams()[0].get(EDITED_EVENING_PARAM)

/**
 * A room is addressed by its code and nothing else. Nobody indexes an evening —
 * both of these are served `noindex` — so a locale segment would buy no
 * language back and would lengthen the two things a room is passed around by:
 * what the QR code encodes, and what somebody reads out across the table. They
 * keep negotiating at runtime, which is correct precisely because no crawler is
 * watching.
 */
export const roomPaths = {
  compose: COMPOSE_PATH,
  host: '/host/:roomCode',
  invite: '/invite/:roomCode',
  newTable: NEW_TABLE_PATH,
  play: '/play/:roomCode',
  wall: '/wall/:roomCode'
} as const

/**
 * The two ends of pairing a wall, which name no room yet: the screen waiting
 * to be told which one, and the host's device telling it. Unprefixed for the
 * reason a room is — nobody indexes a pairing code.
 */
export const pairingPaths = {
  pairWall: '/pair/:pairingCode',
  wallPairing: '/wall'
} as const

/** The back office, read by its owner alone, never indexed and never translated into a path. */
export const adminPaths = {
  admin: `${ADMIN_PAGE_ROUTE}/:view?/:itemId?/:roundId?`,
  timerScenes: '/admin/scenes'
} as const

/**
 * `root` carries no language and is the one URL that cannot: it is what
 * `hreflang="x-default"` points at, so it answers by negotiating and redirecting
 * rather than by rendering.
 */
export const paths = {
  ...localizedPaths,
  ...roomPaths,
  ...pairingPaths,
  ...adminPaths,
  root: '/'
} as const

/**
 * The names a route pattern carries — what a path below is built from, and what
 * `useParams` is narrowed by.
 *
 * `PathParam` rather than react-router's own `ParamParseKey`, which is this
 * with an escape hatch: it answers `string` for a pattern carrying no
 * parameter, so a pattern that lost its `:` buys an index signature and every
 * name still reads as `string | undefined` with nothing to say it stopped
 * matching. This one answers `never`, and the name stops compiling.
 *
 * More than one pattern asks for the names they *share*, which is exactly what
 * a hook read from either route is entitled to.
 */
type RouteParamOf<TPath extends string> = PathParam<TPath>

/**
 * `generatePath`'s own params type intersects an index signature over every
 * string, so a name the pattern does not carry type-checks and is dropped in
 * silence, and the argument stays optional where the pattern needs one. A plain
 * record over the names shuts both, at the cost of making an optional
 * `:param?` mandatory — which no pattern here has.
 *
 * `<string>` collapses that loose type to the index signature alone, which is
 * what the record satisfies with no cast.
 */
const pathFor = <TPath extends string>(
  path: TPath,
  params: Record<RouteParamOf<TPath>, string>
): string => generatePath<string>(path, params)

export const homePathFor = (locale: Locale): string =>
  pathFor(paths.home, { locale })

export const creditsPathFor = (locale: Locale): string =>
  pathFor(paths.credits, { locale })

export const assistantPathFor = (locale: Locale): string =>
  pathFor(paths.assistant, { locale })

/**
 * The origin `index.html` names as canonical, which `canonical-origin.test.ts`
 * holds equal to it. Staging serves the same build, so this is also what a
 * staging document is written with until the app swaps in its own origin.
 */
export const CANONICAL_ORIGIN = 'https://melee.adrienlcp.com'

const originNeverChanges = (): (() => void) => () => undefined

/**
 * The address an assistant is given for `/mcp`, on the origin the page is
 * served from — staging's on staging. A prerendered document is written with
 * no `location`, so it carries the canonical origin's instead.
 */
export const useMcpUrl = (): string =>
  useSyncExternalStore(
    originNeverChanges,
    () => `${location.origin}${MCP_ROUTE}`,
    () => `${CANONICAL_ORIGIN}${MCP_ROUTE}`
  )

/**
 * A kept evening as a link anybody can open: the page that lays it out, with
 * the evening in the fragment, which no request carries to a server.
 */
export const eveningUrlFor = ({
  eveningFragment,
  locale
}: {
  eveningFragment: string
  locale: Locale
}): string =>
  `${location.origin}${pathFor(paths.evening, { locale })}#${eveningFragment}`

/**
 * The host a room's code is typed on, as an invitation prints it: the page's
 * own, so staging names staging. A prerendered document is written with no
 * `location` and carries the canonical one.
 */
export const useJoinHost = (): string =>
  useSyncExternalStore(
    originNeverChanges,
    () => location.host,
    () => new URL(CANONICAL_ORIGIN).host
  )

const CRASH_REHEARSAL_PARAM = 'crash'

/**
 * Whether the address asks to rehearse the error screen with `?crash`, which
 * every origin but production honours: there each crash files a report, and
 * the reports table is where real ones are read.
 */
export const useIsCrashRehearsalAsked = (): boolean => {
  const isProduction = useSyncExternalStore(
    originNeverChanges,
    () => location.origin === CANONICAL_ORIGIN,
    () => true
  )
  const { search } = useLocation()

  return !isProduction && new URLSearchParams(search).has(CRASH_REHEARSAL_PARAM)
}

/** What the address holds from its `#` on, or nothing. */
export const useLocationHash = (): string => useLocation().hash

export const legalPathFor = (locale: Locale): string =>
  pathFor(paths.legal, { locale })

export const gameHomePathFor = ({
  game,
  locale
}: {
  game: ShelvedGame
  locale: Locale
}): string => pathFor(paths.game, { game, locale })

export const hostPathFor = (code: RoomCode): string =>
  pathFor(paths.host, { roomCode: code })

/**
 * What a front door asks the new-table page to open: a game from its own page,
 * the games ticked on the home shelf — none for an empty lobby — a ready-made
 * line-up, or an evening, which rides in the fragment as a shared one does.
 */
export type NewTable =
  | { door: 'game'; game: ShelvedGame }
  | { door: 'lineUp'; eveningFragment: string }
  | { door: 'lobby'; games: readonly ShelvedGame[] }
  | { door: 'readyMade'; readyMade: ReadyMadeLineUpId }

const NEW_TABLE_GAME_PARAM = 'game'
const NEW_TABLE_GAMES_PARAM = 'games'
const NEW_TABLE_READY_MADE_PARAM = 'readyMade'
const GAMES_SEPARATOR = ','

/**
 * The link a front door is: a link rather than a press, so it opens in a new
 * tab as well, and the table opens on the page it lands on.
 */
export const newTablePathFor = (table: NewTable): string => {
  switch (table.door) {
    case 'game':
      return `${NEW_TABLE_PATH}?${new URLSearchParams({ [NEW_TABLE_GAME_PARAM]: table.game })}`
    case 'lineUp':
      return `${NEW_TABLE_PATH}#${table.eveningFragment}`
    case 'lobby':
      return table.games.length === 0
        ? NEW_TABLE_PATH
        : `${NEW_TABLE_PATH}?${new URLSearchParams({ [NEW_TABLE_GAMES_PARAM]: table.games.join(GAMES_SEPARATOR) })}`
    case 'readyMade':
      return `${NEW_TABLE_PATH}?${new URLSearchParams({ [NEW_TABLE_READY_MADE_PARAM]: table.readyMade })}`
    default:
      return table satisfies never
  }
}

/** The link that opens a table on `evening`, once its fragment is written. */
export const newTablePathForEvening = async (
  evening: SavedEvening
): Promise<string> =>
  newTablePathFor({
    door: 'lineUp',
    eveningFragment: await eveningFragmentOf(evening)
  })

/**
 * The table the new-table page was linked to, or `null` for an address no
 * front door writes.
 */
export const useNewTableParam = (): NewTable | null => {
  const [searchParams] = useSearchParams()
  const { hash } = useLocation()
  const game = searchParams.get(NEW_TABLE_GAME_PARAM)
  const readyMade = searchParams.get(NEW_TABLE_READY_MADE_PARAM)
  const games = searchParams.get(NEW_TABLE_GAMES_PARAM)

  if (hash.length > 1) {
    return { door: 'lineUp', eveningFragment: hash.slice(1) }
  }

  if (game !== null) {
    return isShelvedGame(game) ? { door: 'game', game } : null
  }

  if (readyMade !== null) {
    const id = asReadyMadeLineUpId(readyMade)

    return id === null ? null : { door: 'readyMade', readyMade: id }
  }

  const ticked = games === null ? [] : games.split(GAMES_SEPARATOR)

  return ticked.every(isShelvedGame) ? { door: 'lobby', games: ticked } : null
}

const FROM_WALL_PARAM = 'from'
const FROM_WALL_VALUE = 'wall'

/**
 * The console a wall becomes when it takes the room over. Marked in the address
 * rather than in memory, so a reload keeps it folding its answers and stepping
 * back when the host's own screen returns.
 */
export const hostFromWallPathFor = (code: RoomCode): string =>
  `${hostPathFor(code)}?${new URLSearchParams({ [FROM_WALL_PARAM]: FROM_WALL_VALUE })}`

/**
 * Moves to another page from code — a reply, a pairing, a displaced console —
 * the way a pressed link moves there: the `<ViewTransition>` around the outlet
 * plays the change of page, keyed on `usePageKey`.
 */
export const usePageNavigation = (): ((
  to: To,
  options?: NavigateOptions
) => void | Promise<void>) => useNavigate()

/**
 * Which page an address shows. The `<ViewTransition>` around the outlet is
 * keyed on it, so a new key lays the next page down while the one left lifts
 * off, and mounts it afresh. The language prefix is left out, because a switch
 * of language keeps the page on screen and plays its own move
 * (`i18n-provider.tsx`) — a remount would drop what is typed on it, and an
 * error already shown. So is a game's old name, which `useGameParam` only
 * corrects in the address.
 */
export const usePageKey = (): string => {
  const pathname = usePathname()
  const [, first, ...rest] = pathname.split('/')

  if (asLocale(first) === null) {
    return pathname
  }

  const [game, ...after] = rest
  const current = game === undefined ? [] : [renamedGameKindOf(game) ?? game]

  return ['', ...current, ...after].join('/') || '/'
}

/**
 * Every page scrolls the document itself, so a page left halfway down handed
 * its place to the next: back to the games from the bottom of the credits
 * opened the shelf at its foot. A page reached by a link or by code now opens
 * at its top. The browser's back and forward keep the place they restore, and
 * a switch of language keeps the page, so it keeps its place too.
 */
export const useNewPageOpensAtTop = (): void => {
  const pageKey = usePageKey()
  const navigationType = useNavigationType()
  const shownPageKey = useRef(pageKey)

  useLayoutEffect(() => {
    if (shownPageKey.current === pageKey) {
      return
    }

    shownPageKey.current = pageKey

    if (navigationType !== 'POP') {
      window.scrollTo({ behavior: 'instant', top: 0 })
    }
  }, [navigationType, pageKey])
}

/**
 * What follows `/admin` in the address: a view, what it has open, and a round
 * of it. A sent report's mail names its report by a parameter instead.
 */
export const useAdminSegments = (): readonly (string | undefined)[] => {
  const { itemId, roundId, view } =
    useParams<RouteParamOf<typeof paths.admin>>()
  const reportId = useAddressParams().get(ADMIN_REPORT_PARAM)

  return reportId === null ? [view, itemId, roundId] : ['reports', reportId]
}

/** Moves within the back office, the period and the filters carried along. */
export const useAdminNavigation = () => {
  const navigate = usePageNavigation()
  const { search } = useLocation()

  return (
    segments: readonly (string | null)[],
    options?: Pick<NavigateOptions, 'replace'>
  ): void => {
    const params = new URLSearchParams(search)
    params.delete(ADMIN_REPORT_PARAM)

    void navigate(
      {
        pathname: [
          ADMIN_PAGE_ROUTE,
          ...segments
            .filter((segment) => segment !== null)
            .map((segment) => encodeURIComponent(segment))
        ].join('/'),
        search: params.toString()
      },
      options
    )
  }
}

/** What the address carries after its `?`. */
export const useAddressParams = (): URLSearchParams => useSearchParams()[0]

/**
 * Writes settings into the address as they change, `undefined` leaving one
 * out, so a reload finds them again. They replace the entry they are set on:
 * the browser's back leaves the page rather than undoing them one by one.
 */
export const useParamsInAddress = (
  settings: Readonly<Record<string, string | undefined>>
): void => {
  const navigate = usePageNavigation()
  const { pathname, search } = useLocation()
  const params = new URLSearchParams(search)
  const carried = params.toString()

  for (const [name, value] of Object.entries(settings)) {
    if (value === undefined) params.delete(name)
    else params.set(name, value)
  }

  const wanted = params.toString()

  useEffect(() => {
    if (wanted !== carried) {
      void navigate({ pathname, search: wanted }, { replace: true })
    }
  }, [carried, navigate, pathname, wanted])
}

export const useCameFromWall = (): boolean => {
  const [searchParams] = useSearchParams()

  return searchParams.get(FROM_WALL_PARAM) === FROM_WALL_VALUE
}

/**
 * A wall the console let go goes back to offering a code, by replacing its
 * room's address: left on it, a reload would reconnect on the token it holds.
 */
export const useReturnToWallPairing = (isLetGo: boolean): void => {
  const navigate = usePageNavigation()

  useEffect(() => {
    if (isLetGo) {
      void navigate(paths.wallPairing, { replace: true })
    }
  }, [isLetGo, navigate])
}

export const wallPathFor = (code: RoomCode): string =>
  pathFor(paths.wall, { roomCode: code })

export const pairWallPathFor = (pairingCode: WallPairingCode): string =>
  pathFor(paths.pairWall, { pairingCode })

export const playPathFor = (code: RoomCode): string =>
  pathFor(paths.play, { roomCode: code })

export const invitePathFor = (code: RoomCode): string =>
  pathFor(paths.invite, { roomCode: code })

/**
 * The invitation alone, for a screen that only has to let people in: absolute
 * because the console offers it as a new tab, a document request rather than a
 * client-side navigation.
 */
export const inviteUrlFor = (code: RoomCode): string =>
  `${location.origin}${invitePathFor(code)}`

/**
 * What the QR code encodes. Same origin as the page showing it, so a player who
 * scans it lands on the machine the host is already reachable at — over the LAN
 * in dev, over the public host in production — with no second domain to
 * configure and no CORS to arrange.
 */
export const playUrlFor = (code: RoomCode): string =>
  `${location.origin}${playPathFor(code)}`

/**
 * What a QR code encodes for a link the router reads in any case. Upper case is
 * the QR's alphanumeric mode, a square of 25 modules where the printed link
 * takes 29 — larger modules, scanned from further. Never a link carrying a
 * token, which is case-sensitive.
 */
export const scannedUrlOf = (url: string): string => url.toUpperCase()

/**
 * The room on a screen of its own, opened in a new tab by the console that
 * holds the token — a document request rather than a client-side navigation,
 * so it can be dragged onto the machine wired to the projector.
 */
export const wallUrlFor = (code: RoomCode): string =>
  `${location.origin}${wallPathFor(code)}`

const HANDED_TOKEN_KEY = 'host'

/**
 * The console, handed to whichever device opens it: the room's token rides in
 * the fragment, which no request carries to a server and no log keeps.
 */
export const handOverUrlFor = ({
  hostToken,
  roomCode
}: {
  hostToken: HostToken
  roomCode: RoomCode
}): string =>
  `${location.origin}${hostPathFor(roomCode)}#${new URLSearchParams({ [HANDED_TOKEN_KEY]: hostToken })}`

/**
 * Takes a token handed over in the address, gives it to `keep`, and wipes it
 * from the address so it outlives the page in neither the history nor a shared
 * screenshot of the bar.
 */
export const useHandedHostToken = (keep: (hostToken: HostToken) => void) => {
  const { hash, pathname, search } = useLocation()
  const navigate = useNavigate()
  const onHanded = useEffectEvent(keep)

  useEffect(() => {
    const handed = hostTokenSchema.safeParse(
      new URLSearchParams(hash.slice(1)).get(HANDED_TOKEN_KEY)
    )

    if (handed.success) {
      onHanded(handed.data)
      void navigate({ pathname, search }, { replace: true })
    }
  }, [hash, navigate, pathname, search])
}

/**
 * What the waiting wall's QR code encodes. Scanned by anyone it is harmless: the
 * page it opens pairs only with a token the scanning device already holds.
 */
export const pairWallUrlFor = (pairingCode: WallPairingCode): string =>
  `${location.origin}${pairWallPathFor(pairingCode)}`

/** Where an unprefixed page belongs, once a language has been negotiated for it. */
export const localizedPathFor = ({
  locale,
  pathname
}: {
  locale: Locale
  pathname: string
}): string =>
  pathname === paths.root ? homePathFor(locale) : `/${locale}${pathname}`

/**
 * A room or pairing path written under a language — `/fr/wall` — which would
 * otherwise reach `/:locale/:game` and answer with the 404. Those pages carry
 * no locale, so the prefix is dropped rather than refused.
 */
export const localeFreePathUnder = (pathname: string): string | null => {
  const [, first, ...rest] = pathname.split('/')

  if (asLocale(first) === null) {
    return null
  }

  const unprefixed = `/${rest.join('/')}`
  const isLocaleFree = [
    ...Object.values(roomPaths),
    ...Object.values(pairingPaths),
    ...Object.values(adminPaths)
  ].some((path) => matchPath(path, unprefixed) !== null)

  return isLocaleFree ? unprefixed : null
}

/**
 * The locale a path names, read without the router — which is what the entry
 * point needs, because `<html lang>` has to be right before there is any text
 * on the page and the router has not mounted yet.
 */
export const localeInPath = (pathname: string): Locale | null =>
  asLocale(pathname.split('/')[1])

/**
 * Moves the page to the same path in another language, and answers whether it
 * did. A path naming none is left alone: a room's language is state alone, and
 * navigating out of a room path would drop the socket and hand the seat back.
 * Where it moved, the URL decides and `LocalePrefixedRoutes` follows it, so the
 * caller switches nothing itself.
 */
export const useNavigateToLocale = (): ((locale: Locale) => boolean) => {
  const navigate = useNavigate()
  const { pathname } = useLocation()

  return (locale) => {
    const [, first, ...rest] = pathname.split('/')

    if (asLocale(first) === null) {
      return false
    }

    void navigate(['', locale, ...rest].join('/'))

    return true
  }
}

/**
 * Whether the page being drawn is already the one a link points at. The menu is
 * chrome on every screen, including the two pages it offers a way to, and a
 * link to the page it is drawn on is not a way anywhere — it is pressed, and
 * nothing happens.
 */
export const useIsCurrentPath = (path: string): boolean => {
  const { pathname } = useLocation()

  return withoutTrailingSlash(pathname) === withoutTrailingSlash(path)
}

/**
 * The pages away from any room that keep the way back to the games in the
 * corner, beside the menu; a room's screens keep the corner to the menu alone.
 */
const PAGES_WITH_A_HOME_DOOR = [
  ADMIN_PAGE_ROUTE,
  paths.assistant,
  paths.compose,
  paths.credits,
  paths.legal
].map((path) => path.replace('/:locale', ''))

const isOnPathOrChild = ({
  pageKey,
  path
}: {
  pageKey: string
  path: string
}): boolean => {
  const normalized = withoutTrailingSlash(pageKey)

  return normalized === path || normalized.startsWith(`${path}/`)
}

/** Whether `pageKey` keeps the house icon beside the corner menu. */
export const hasHomeDoor = (pageKey: string): boolean =>
  PAGES_WITH_A_HOME_DOOR.some((path) => isOnPathOrChild({ pageKey, path }))

/** Whether `pageKey` belongs to the owner's back office. */
export const isAdminPage = (pageKey: string): boolean =>
  isOnPathOrChild({ pageKey, path: ADMIN_PAGE_ROUTE })

/** The room's own screen, which already is what pairing would make it. */
export const useIsOnWall = (): boolean =>
  matchPath(paths.wall, useLocation().pathname) !== null

/** The screen pairing a waiting wall by its code, on the host's device. */
export const useIsOnPairWall = (): boolean =>
  matchPath(paths.pairWall, useLocation().pathname) !== null

/** The transient route that opens a table and replaces itself with its room. */
export const useIsOnNewTable = (): boolean => useIsCurrentPath(paths.newTable)

/**
 * The path of the page being drawn, which changes with the page. The back
 * office is one page whatever its address has open: taken for another, each of
 * its tabs would replay the page's arrival and lose the focus.
 */
export const usePathname = (): string => pagePathOf(useLocation().pathname)

export const pagePathOf = (pathname: string): string =>
  isAdminPage(pathname) && matchPath(adminPaths.timerScenes, pathname) === null
    ? ADMIN_PAGE_ROUTE
    : pathname

const withoutTrailingSlash = (path: string): string =>
  path.length > 1 && path.endsWith('/') ? path.slice(0, -1) : path

/**
 * `null` when the URL carries something that cannot be a room code, which a
 * page renders as "no such room" rather than opening a socket that would be
 * refused anyway.
 */
export const useRoomCodeParam = (): RoomCode | null => {
  const { roomCode } =
    useParams<
      RouteParamOf<typeof paths.host | typeof paths.play | typeof paths.wall>
    >()

  return roomCode === undefined ? null : normalizeRoomCode(roomCode)
}

export const usePairingCodeParam = (): WallPairingCode | null => {
  const { pairingCode } = useParams<RouteParamOf<typeof paths.pairWall>>()
  const parsed = wallPairingCodeSchema.safeParse(
    pairingCode?.toUpperCase() ?? ''
  )

  return parsed.success ? parsed.data : null
}

/**
 * The game the URL names, and a link shared under a game's old id is sent on to
 * its current one, so the address bar stops spreading the old name — a format
 * that lost its card included, sent on to the card it is played under.
 */
export const useGameParam = (): ShelvedGame | null => {
  const { game, locale } = useParams<RouteParamOf<typeof paths.game>>()
  const navigate = useNavigate()
  const renamed =
    game === undefined ? null : (renamedGameKindOf(game) ?? cardOfFormat(game))
  const current = renamed ?? game

  useEffect(() => {
    if (renamed !== null && locale !== undefined) {
      void navigate(pathFor(paths.game, { game: renamed, locale }), {
        replace: true
      })
    }
  }, [locale, navigate, renamed])

  return current !== undefined && isShelvedGame(current) ? current : null
}

const asLocale = (segment: string | undefined): Locale | null =>
  segment !== undefined && isLocale(segment) ? segment : null

/** The language `pathname` names, or `null` on a page that names none — a room's, its pairing, the compose page. */
export const localeOfPath = (pathname: string): Locale | null =>
  asLocale(pathname.split('/')[1])

/**
 * What a front door hands the console it opens, beside the room code: the
 * ready-made line-up it was asked for, or a line-up this host kept or played.
 * History state rather than the URL, because a room's path names nothing but
 * the room.
 */
export type HostArrival =
  | { evening: SavedEvening }
  | { readyMade: ReadyMadeLineUpId }

/**
 * The navigation state `useHostArrival` reads back, holding the evening's own
 * fields alone: a recent table handed in as an evening leaves its room code
 * and its dates out of the history.
 */
export const hostArrivalState = (arrival: HostArrival): HostArrival => {
  if ('readyMade' in arrival) {
    return { readyMade: arrival.readyMade }
  }

  const {
    decks,
    flow,
    lineUp,
    lineUpDeals,
    lineUpModes,
    lineUpTours,
    name,
    roundCount,
    runningOrder
  } = arrival.evening

  return {
    evening: {
      decks,
      flow,
      lineUp,
      lineUpDeals,
      lineUpModes,
      lineUpTours,
      name,
      roundCount,
      runningOrder
    }
  }
}

const asReadyMadeLineUpId = (value: unknown): ReadyMadeLineUpId | null =>
  readyMadeLineUpIds.find((id) => id === value) ?? null

const asSavedEvening = (value: unknown): SavedEvening | null => {
  const evening = savedEveningSchema.safeParse(value)

  return evening.success ? evening.data : null
}

/**
 * The line-up this console was opened on — a ready-made one, or an evening
 * the host kept or played — and a way to let go of it once applied, so a
 * reload in the lobby does not lay it over whatever the host changed since.
 */
export const useHostArrival = (): {
  /** The evening the front door handed over, or `null`. */
  evening: SavedEvening | null
  forget: () => void
  /** The ready-made line-up the front door asked for, or `null`. */
  readyMade: ReadyMadeLineUpId | null
} => {
  const { pathname, state } = useLocation()
  const navigate = useNavigate()
  const isObject = typeof state === 'object' && state !== null

  return {
    evening:
      isObject && 'evening' in state ? asSavedEvening(state.evening) : null,
    forget: () => {
      void navigate(pathname, { replace: true, state: null })
    },
    readyMade:
      isObject && 'readyMade' in state
        ? asReadyMadeLineUpId(state.readyMade)
        : null
  }
}
