import { type FailureResult, Result } from '@adrienlcp/result'
import { z } from 'zod'

import type { CountryCode } from '@melee/protocol/country-code'
import type { Difficulty } from '@melee/protocol/difficulty'
import type { HomeContent } from '@melee/protocol/home-content'
import type { CatalogueTrack } from '@melee/protocol/http'
import {
  deezerCdnUrlSchema,
  type HostTrack,
  previewUrlSchema,
  type TrackDecade,
  type TrackSource,
  decadesOfGenres,
  GENRE_IDS,
  type GenreId,
  trackDecades
} from '@melee/protocol/track'

import {
  filmNamedBy,
  filmsScoredIn,
  isScoredByOneOf
} from '@melee/core/blindtest/film-score'
import { variedPool } from '@melee/core/blindtest/track-variety'
import { shuffled } from '@melee/core/helpers/random'

import { env } from '@/env'
import {
  type CataloguePool,
  type MusicSourceFailure,
  type MusicSourceFault,
  NOTHING_PLAYABLE
} from '@/infrastructure/music/music-source'

/**
 * A fault names its path without the query: a search's query is what the
 * host typed, and every fault ends up in a log line, which keeps no typed
 * search (`.claude/rules/privacy.md`).
 */
const failed = (fault: MusicSourceFault): FailureResult<MusicSourceFailure> =>
  Result.failure({
    code:
      fault.kind === 'not_found'
        ? 'no_content_available'
        : 'music_source_unavailable',
    faults: [{ ...fault, path: fault.path.split('?')[0] ?? fault.path }]
  })

const REQUEST_TIMEOUT_MS = 6_000
const POOL_SIZE = 100

/**
 * Deezer's popularity score runs to about a million, and it is the one field
 * that separates a song a room will recognise from the AI-generated lo-fi and
 * bedroom uploads that free-text search is full of. Measured against the
 * catalogue: charting hits and classics sit at 830k–990k (Bohemian Rhapsody
 * 958k, Dancing Queen 946k), while the junk sits at 25k–405k.
 *
 * `hard` therefore still holds a floor. A blind test nobody can answer is
 * not a hard blind test, it is a broken one, and below about 50k the catalogue
 * stops being music anyone chose to release.
 */
const MINIMUM_RANK_BY_DIFFICULTY: Record<Difficulty, number> = {
  easy: 500_000,
  hard: 50_000,
  mixed: 250_000
}

/** Deezer's name for "that id resolves to nothing", whatever was asked for. */
const RESOURCE_NOT_FOUND = 'DataException'

/**
 * Deezer answers a bad request with HTTP 200 and an `error` object, so the
 * status code alone never tells you whether the call worked.
 */
const deezerErrorSchema = z.object({
  error: z.object({
    code: z.number().optional(),
    message: z.string(),
    type: z.string()
  })
})

/**
 * A cover served from anywhere but Deezer's CDN is dropped rather than sent
 * on: the track still plays, with the placeholder in the cover's place.
 */
const coverSchema = deezerCdnUrlSchema.nullish().catch(null)

const deezerTrackSchema = z.object({
  album: z
    .object({ cover_medium: coverSchema, title: z.string().nullish() })
    .nullish(),
  artist: z.object({ name: z.string() }),
  /** Read by the children's songs alone, and absent on some endpoints. */
  explicit_lyrics: z.boolean().nullish(),
  id: z.union([z.number(), z.string()]).transform(String),
  /** Empty on tracks Deezer will not stream in this country — unplayable, so unusable. */
  preview: z.string(),
  /** Absent on some endpoints, and a missing score must not silently pass the floor. */
  rank: z.number().nullish(),
  title: z.string()
})

/** Deezer wraps every list in `{ data: [...] }`; the envelope stops here. */
const deezerListSchema = z
  .object({ data: z.array(deezerTrackSchema) })
  .transform(({ data }) => data)

/**
 * An album answers with its tracks inside it, and only there do they carry the
 * album's title — `/album/{id}/tracks` leaves it out, and a soundtrack's title
 * is where its film is named. Deezer serves the first 25, which on a dubbed
 * soundtrack are its songs, the score cues coming after.
 */
const deezerAlbumSchema = z
  .object({
    cover_medium: coverSchema,
    title: z.string(),
    tracks: z.object({ data: z.array(deezerTrackSchema) })
  })
  .transform(({ cover_medium, title, tracks }) =>
    tracks.data.map((track) => ({
      ...track,
      album: {
        cover_medium: track.album?.cover_medium ?? cover_medium,
        title: track.album?.title ?? title
      }
    }))
  )

const deezerTracksSchema = z.union([deezerListSchema, deezerAlbumSchema])

type DeezerTrack = z.infer<typeof deezerTrackSchema>

/**
 * The one module in the repo that knows Deezer exists. Everything above it
 * speaks `TrackSource`, `CatalogueTrack` and `HostTrack`; swapping the
 * catalogue means rewriting this file and nothing else.
 *
 * The browser cannot call Deezer itself: `api.deezer.com` answers without an
 * `Access-Control-Allow-Origin` header, so every catalogue read is proxied
 * here. Audio playback is unaffected — an `<audio src>` is not a CORS request.
 */
export const fetchTracksFor = async ({
  difficulty,
  homeContent = 'beside',
  homeCountry = null,
  signal,
  source
}: {
  difficulty: Difficulty
  /** Whether the country's own lists play beside the world's, alone, or not at all. */
  homeContent?: HomeContent
  /** The table's own country, whose hits the charts, a decade and the classics deal beside the world's: `null` for the world's alone. */
  homeCountry?: CountryCode | null
  /**
   * The browser's own request, so a preview the host has already moved past
   * stops spending the Deezer quota on every path of its fan-out.
   */
  signal?: AbortSignal
  source: TrackSource
}): Promise<Result<CataloguePool, MusicSourceFailure>> => {
  const fetched = await Promise.all(
    sharesOf({
      homeCountry: { content: homeContent, country: homeCountry },
      source
    }).map(async (share) => ({
      ...share,
      lists: await Promise.all(
        share.paths.map(async ({ path, rankShare }) => ({
          rankShare,
          tracks: await requestList(path, signal)
        }))
      )
    }))
  )
  const lists = fetched.flatMap((strand) =>
    strand.lists.map(({ tracks }) => tracks)
  )
  const reached = lists.filter((list) => list.status === 'success')
  const failures = lists.flatMap((list) =>
    list.status === 'failure' ? [list.error] : []
  )
  const faults = failures.flatMap((failure) => failure.faults)

  // One chart of several failing is a thinner pool, not a dead game. Only a
  // source that answered nothing at all is worth refusing the round over.
  if (reached.length === 0) {
    const everyPathHeldNothing = failures.every(
      (failure) => failure.code === 'no_content_available'
    )

    return Result.failure({
      code: everyPathHeldNothing
        ? 'no_content_available'
        : 'music_source_unavailable',
      faults
    })
  }

  const isCurated = source.kind === 'catalogue'
  const varied = (tracks: CatalogueTrack[]): CatalogueTrack[] =>
    isCurated ? variedPool(tracks) : tracks
  const playable = varied(
    withoutRepeats(
      weighed(
        fetched.map((share) => ({
          tracks: varied(
            withoutRepeats(
              catalogued({
                difficulty,
                lists: share.lists.flatMap(({ rankShare, tracks }) =>
                  tracks.status === 'success'
                    ? [{ rankShare, tracks: tracks.data }]
                    : []
                ),
                strand: share.strand
              })
            )
          ),
          weight: share.weight
        }))
      )
    )
  )

  return playable.length === 0
    ? Result.failure({ ...NOTHING_PLAYABLE, faults })
    : Result.success({
        faults,
        previews: previewsOf(
          lists.flatMap((list) => (list.status === 'success' ? list.data : []))
        ),
        tracks: playable
      })
}

/** The address each track was listed with, by id, those Deezer's CDN serves alone. */
const previewsOf = (tracks: DeezerTrack[]): Map<string, string> =>
  new Map(
    tracks.flatMap((track) => {
      const previewUrl = previewUrlSchema.safeParse(track.preview)

      return previewUrl.success ? [[track.id, previewUrl.data]] : []
    })
  )

/**
 * Each share of a mix pays in tracks in proportion to its weight, measured
 * against the thinnest that answered, so a round comes from each as often as
 * its weight says. Left whole, three composers' tops outweighed the chart and
 * three decades: six rounds in seven were a score cue, measured 27 October
 * 2026. A source of one share keeps everything.
 */
const weighed = (
  shares: { tracks: CatalogueTrack[]; weight: number }[]
): CatalogueTrack[] => {
  const answered = shares.filter((share) => share.tracks.length > 0)

  if (answered.length <= 1) {
    return answered.flatMap((share) => share.tracks)
  }

  const perUnitOfWeight = Math.min(
    ...answered.map((share) => share.tracks.length / share.weight)
  )

  // A share that answered is never weighed down to nothing: a thin film
  // strand still deals its one cue.
  return answered.flatMap((share) =>
    shuffled(share.tracks).slice(
      0,
      Math.max(1, Math.round(perUnitOfWeight * share.weight))
    )
  )
}

/**
 * Deezer's editors put the same track on more than one genre's playlist, so a host who picked
 * both rock and pop would otherwise get a pool where the overlap is twice as
 * likely to be drawn.
 */
const withoutRepeats = (tracks: CatalogueTrack[]): CatalogueTrack[] => [
  ...new Map(tracks.map((track) => [track.id, track])).values()
]

/**
 * One track with its clip's address as Deezer signs it now. An address lives a
 * quarter of an hour (`preview-expiry.ts`), so one a pool was listed with is
 * asked for again here once it has run out.
 */
export const fetchHostTrack = async (
  trackId: string,
  signal?: AbortSignal
): Promise<Result<HostTrack, MusicSourceFailure>> => {
  const body = await requestJson(
    `/track/${encodeURIComponent(trackId)}`,
    signal
  )

  if (body.status === 'failure') {
    return body
  }

  const parsed = deezerTrackSchema.safeParse(body.data)

  // The rank is not re-checked here: the pool already applied the floor, and a
  // single-track lookup is Deezer's own `/track` endpoint, which reports a
  // different score than the list did.
  if (!parsed.success) {
    return Result.failure(NOTHING_PLAYABLE)
  }

  // Empty on a track Deezer will not stream here, and never another host's.
  const previewUrl = previewUrlSchema.safeParse(parsed.data.preview)

  if (!previewUrl.success) {
    return Result.failure(NOTHING_PLAYABLE)
  }

  return Result.success({
    ...toCatalogueTrack(parsed.data),
    previewUrl: previewUrl.data
  })
}

/** Ten times a medium cover's weight: a body past it is not an album cover. */
const COVER_MAX_BYTES = 512 * 1024

/**
 * Raster formats only: an SVG is a document, and served from this origin it
 * would run its scripts as the app.
 */
const COVER_TYPES: ReadonlySet<string> = new Set([
  'image/avif',
  'image/jpeg',
  'image/png',
  'image/webp'
])

/**
 * The body, read no further than `maxBytes`: a body past it is cancelled as
 * soon as it crosses the line, whether or not it declared its length.
 */
const bodyWithin = async (
  response: Response,
  maxBytes: number
): Promise<ArrayBuffer | null> => {
  if (response.body === null) {
    return new ArrayBuffer(0)
  }

  const reader = response.body.getReader()
  const chunks: Uint8Array[] = []
  let length = 0

  for (;;) {
    const { done, value } = await reader.read()

    if (done) {
      break
    }

    length += value.byteLength

    if (length > maxBytes) {
      await reader.cancel()

      return null
    }

    chunks.push(value)
  }

  const body = new Uint8Array(length)
  let offset = 0

  for (const chunk of chunks) {
    body.set(chunk, offset)
    offset += chunk.byteLength
  }

  return body.buffer
}

export type Cover = {
  body: ArrayBuffer
  /** What Deezer said the browser may keep it for, passed on unchanged. */
  cacheControl: string | null
  contentType: string
}

/**
 * Fetches one album cover from Deezer's CDN for a screen that must not reach
 * Deezer itself. The address is already held to the CDN by `coverQuerySchema`;
 * a redirect is refused rather than followed, because the CDN answering with
 * another host is the one way this could fetch something else. Nothing is
 * kept: Deezer's terms forbid a local copy (III.4), so the bytes go straight
 * back to the screen that asked.
 */
export const fetchCover = async (
  url: string,
  signal?: AbortSignal
): Promise<Result<Cover, 'unavailable'>> => {
  const timeout = AbortSignal.timeout(REQUEST_TIMEOUT_MS)

  try {
    const { origin, pathname } = new URL(url)
    const response = await fetch(`${origin}${pathname}`, {
      headers: { accept: [...COVER_TYPES].join(', ') },
      redirect: 'manual',
      signal:
        signal === undefined ? timeout : AbortSignal.any([signal, timeout])
    })
    const contentType =
      response.headers.get('content-type')?.split(';')[0]?.trim() ?? ''
    const declaredLength = Number(response.headers.get('content-length') ?? 0)

    if (
      response.status !== 200 ||
      !COVER_TYPES.has(contentType) ||
      declaredLength > COVER_MAX_BYTES
    ) {
      await response.body?.cancel()

      return Result.failure('unavailable')
    }

    const body = await bodyWithin(response, COVER_MAX_BYTES)

    if (body === null) {
      return Result.failure('unavailable')
    }

    return Result.success({
      body,
      cacheControl: response.headers.get('cache-control'),
      contentType
    })
  } catch {
    return Result.failure('unavailable')
  }
}

export type Clip = {
  body: ReadableStream<Uint8Array>
  /** Only what a player needs to seek: an `etag` or an `x-` header could name the file. */
  headers: Record<string, string>
  status: 200 | 206
}

const CLIP_HEADERS = [
  'accept-ranges',
  'content-length',
  'content-range',
  'content-type'
] as const

const BYTE_RANGE = /^bytes=\d*-\d*$/

/**
 * Streams one clip from Deezer's CDN to a screen that must not learn its
 * address. The clock runs until the CDN answers and no longer: the body goes
 * out at the pace of the phone reading it. Safari plays nothing from a server
 * that ignores its `Range`, so that one header goes through.
 */
export const fetchClip = async ({
  range,
  signal,
  url
}: {
  range: string | null
  signal: AbortSignal
  url: string
}): Promise<Result<Clip, 'unavailable'>> => {
  const slow = new AbortController()
  const timer = setTimeout(() => slow.abort(), REQUEST_TIMEOUT_MS)

  try {
    const response = await fetch(url, {
      cache: 'no-store',
      headers:
        range !== null && BYTE_RANGE.test(range)
          ? { accept: 'audio/mpeg', range }
          : { accept: 'audio/mpeg' },
      redirect: 'manual',
      signal: AbortSignal.any([signal, slow.signal])
    })
    const { body, status } = response

    if (
      body === null ||
      (status !== 200 && status !== 206) ||
      !response.headers.get('content-type')?.startsWith('audio/')
    ) {
      await body?.cancel()

      return Result.failure('unavailable')
    }

    const headers: Record<string, string> = {}

    for (const name of CLIP_HEADERS) {
      const value = response.headers.get(name)

      if (value !== null) {
        headers[name] = value
      }
    }

    return Result.success({ body, headers, status })
  } catch {
    return Result.failure('unavailable')
  } finally {
    clearTimeout(timer)
  }
}

/**
 * What a strand lets into a pool, which every strand but one answers with the
 * room's difficulty and nothing else.
 *
 * The film scores answer it three times over and **overrule the room's
 * difficulty** doing it. Deezer's rank scores the recording, and a score cue
 * carries almost none of a single's: `Son Of A Preacher Man` as it appears on
 * *Pulp Fiction* ranks 8k where `easy` demands 500k, and the whole
 * composer table holds 135 tracks above that floor against 1 155 above this
 * one. So the strand pins its own, and a track still has to name a film and be
 * credited to a composer to get in — `film-score.ts` holds why each of those is
 * a refusal rather than a preference.
 */
const catalogued = ({
  difficulty,
  lists,
  strand
}: {
  difficulty: Difficulty
  lists: { rankShare: number; tracks: DeezerTrack[] }[]
  strand: Strand
}): CatalogueTrack[] => {
  if (strand.kind === 'classics') {
    return lists.flatMap(({ rankShare, tracks }) =>
      tracks
        .filter((track) =>
          clearsFloor({ floor: CLASSICS_FLOOR * rankShare, track })
        )
        .map((track) => toCatalogueTrack(track))
    )
  }

  if (strand.kind === 'children') {
    return lists.flatMap(({ rankShare, tracks }) =>
      tracks
        .filter(
          (track) =>
            clearsFloor({ floor: CHILDREN_FLOOR * rankShare, track }) &&
            isChildrensSong(track)
        )
        .map((track) =>
          toCatalogueTrack(
            track,
            filmNamedBy({
              albumTitle: track.album?.title ?? '',
              artist: track.artist.name,
              trackTitle: track.title
            })
          )
        )
    )
  }

  if (strand.kind !== 'film') {
    return lists.flatMap(({ rankShare, tracks }) =>
      tracks
        .filter((track) =>
          clearsFloor({
            floor: MINIMUM_RANK_BY_DIFFICULTY[difficulty] * rankShare,
            track
          })
        )
        .map((track) => toCatalogueTrack(track))
    )
  }

  const composers = Object.keys(FILM_COMPOSER_IDS)
  const tracks = lists.flatMap((list) => list.tracks)

  // Every release is read for a game's name, those under the floor too: a
  // game is refused by its name, and its sequel only shares the name.
  return filmsScoredIn(
    tracks.map((track) => ({
      albumTitle: track.album?.title ?? '',
      artist: track.artist.name,
      track,
      trackTitle: track.title
    }))
  ).flatMap(({ film, release: { track } }) =>
    track.preview.length > 0 &&
    (track.rank ?? 0) >= FILM_SCORE_FLOOR &&
    isScoredByOneOf({ artist: track.artist.name, composers })
      ? [toCatalogueTrack(track, film)]
      : []
  )
}

const clearsFloor = ({
  floor,
  track
}: {
  floor: number
  track: DeezerTrack
}): boolean => track.preview.length > 0 && (track.rank ?? 0) >= floor

/**
 * The floor the classics pin in the room's place, over the decade playlists
 * alone. Measured 24 November 2026: past 800k the rank no longer tells one hit
 * from another — the editors' lists are hits already — and 900k cuts _Freed
 * From Desire_, _Rocket Man_ and _Plus près des étoiles_ for nothing. Here a
 * world table keeps 226 tracks by 164 artists and a French one 297 by 219,
 * and Portugal's own playlists, measured at their fifth like every decade's,
 * clear 200k with Xutos, GNR, Variações and Abrunhosa: 457 by 294.
 *
 * The charts stay out: this week's releases rank 866k to a million, so no
 * floor tells them from a classic.
 */
const CLASSICS_FLOOR = 850_000

/** `0` stands for every genre, which is what an empty selection means. */
const EVERY_GENRE = 0

type ChartGenre = GenreId | typeof EVERY_GENRE

/**
 * What charts today, a genre or all of them, as playlists Deezer's editors keep
 * current. Never `/chart/{genre}`: Deezer answers it with the chart of the
 * caller's country, and the caller is this server, so French and Portuguese
 * tables were dealt German rap in December 2026. A playlist is the same
 * wherever it is asked from. Picked 30 December 2026, two where one holds too
 * few tracks for an evening. Every genre is the pop and dance ones together:
 * Deezer's _Top Worldwide_ was sixty American Christmas songs in a hundred.
 */
const CHART_PLAYLIST_IDS: Record<ChartGenre, readonly string[]> = {
  0: ['1282483245', '1386208615', '706093725'],
  52: ['1189520191', '788022051'],
  106: ['1902101402'],
  113: ['706093725', '1291471565'],
  116: ['1677006641', '10335983602'],
  129: ['1615514485', '1721215521'],
  132: ['1282483245', '1386208615'],
  144: ['1503415633', '2448918882'],
  152: ['752286631', '1306931615'],
  165: ['1999466402', '5014647904'],
  169: ['1257789321', '3798795702'],
  197: ['178699142'],
  464: ['1388965575', '2655390504']
}

/**
 * What a decade costs, in the only vocabulary that knows: Deezer has no date
 * dimension anywhere — not on a chart, not in advanced search — so a generation
 * is a curated playlist and nothing else.
 *
 * Deezer's **own** editors keep both series, which is the most stable thing on
 * offer for something this product does not own; a label's playlist can be
 * withdrawn on a marketing calendar. Two per decade rather than one, and they
 * pay for themselves twice: a hundred tracks is comfortable for an evening and
 * thin for two, and a playlist that disappears thins the pool instead of ending
 * the round — `fetchTracksFor` keeps whatever answered.
 *
 * One of each pair is international and the other the table's own country's,
 * because a table sings along to both and a decade that held only one half
 * would be a different game.
 */
const INTERNATIONAL_DECADE_PLAYLIST_IDS: Record<TrackDecade, string> = {
  '1970s': '1470022445',
  '1980s': '867825522',
  '1990s': '878989033',
  '2000s': '248297032',
  '2010s': '14917741483',
  '2020s': '13650084141'
}

/**
 * A country's own hits per decade, and the share of the rank floor they are
 * measured against. Deezer's editors keep a French series and no Portuguese
 * one, measured 18 November 2026, so Portugal's are listeners' playlists, two
 * a decade so one withdrawn thins the pool rather than emptying it, each
 * chosen for what it holds — Xutos, GNR, Rui Veloso, Mariza — and checked
 * playable in Portugal. Deezer has few listeners there: _Contentores_ ranks
 * near 200k where every _Bleu blanc hits_ track clears 500k, so Portugal's are
 * measured at a fifth of the floor, which keeps two in three at `easy`.
 */
const HOME_DECADE_PLAYLISTS = {
  FRA: {
    playlistIds: {
      '1970s': ['821019291'],
      '1980s': ['791349661'],
      '1990s': ['1051470831'],
      '2000s': ['713806955'],
      '2010s': ['1162725851'],
      '2020s': ['1139670951']
    },
    rankShare: 1
  },
  PRT: {
    playlistIds: {
      '1970s': ['15439872621', '10235941022'],
      '1980s': ['12896990123', '10001442402'],
      '1990s': ['10844022862', '8406992342'],
      '2000s': ['11110106824', '8377776142'],
      '2010s': ['10446485802', '11383452624'],
      '2020s': ['13661474521', '11555475044']
    },
    rankShare: 0.2
  }
} as const satisfies Record<
  string,
  {
    playlistIds: Record<TrackDecade, readonly string[]>
    rankShare: number
  }
>

/**
 * The charts of a table's own country, dealt beside the world's as its decades
 * are: _Top France_ and the genres Deezer's French editors keep a current list
 * of. Portugal's are its 2020s: Deezer's _Top Portugal_, read 30 December 2026,
 * is Brazilian and French hits with a dozen Portuguese ones among them.
 */
const HOME_CHART_PLAYLISTS: Partial<
  Record<
    CountryCode,
    {
      playlistIds: Partial<Record<ChartGenre, readonly string[]>>
      rankShare: number
    }
  >
> = {
  FRA: {
    playlistIds: {
      0: ['1109890291'],
      116: ['3272614282', '1701025601'],
      132: ['764714001'],
      165: ['1384018035']
    },
    rankShare: 1
  },
  PRT: {
    playlistIds: { 0: HOME_DECADE_PLAYLISTS.PRT.playlistIds['2020s'] },
    rankShare: HOME_DECADE_PLAYLISTS.PRT.rankShare
  }
}

/**
 * A genre's decades, each its Deezer editors' own playlist of it — _80s Rock_,
 * _90s R&B_, _Bleu blanc hits 80_ — picked 14 December 2026
 * from the playlists their genre editors sign, two where they keep two, and
 * none where what they keep holds under 25 tracks a room would know: jazz has
 * no decade, soul and funk three. `GENRE_DECADES` is the list of cells, and a
 * test holds the two to each other.
 *
 * The world's alone: a table's own country's are `HOME_GENRE_DECADE_PLAYLIST_IDS`.
 */
const GENRE_DECADE_PLAYLIST_IDS = {
  52: {
    '1970s': ['821019291'],
    '1980s': ['791349661'],
    '1990s': ['1051470831'],
    '2000s': ['713806955'],
    '2010s': ['1162725851'],
    '2020s': ['1139670951']
  },
  106: {
    '1980s': ['1950353862'],
    '1990s': ['1950632062', '834285741'],
    '2000s': ['5782150322', '943229685'],
    '2010s': ['745674991', '800563431'],
    '2020s': ['13654771041']
  },
  113: {
    '1970s': ['2015058202', '12566903723'],
    '1980s': ['8974688542'],
    '1990s': ['4135981802'],
    '2000s': ['4135818362'],
    '2010s': ['2159765062'],
    '2020s': ['8371309342']
  },
  116: {
    '1980s': ['5172233424'],
    '1990s': ['1724212365'],
    '2000s': ['4676818664'],
    '2010s': ['7662551722'],
    '2020s': ['12547421383']
  },
  129: {},
  132: {
    '1970s': ['756018311'],
    '1980s': ['8512471762'],
    '1990s': ['8311123682'],
    '2000s': ['8326097522'],
    '2010s': ['8282573142'],
    '2020s': ['13650203641']
  },
  144: {
    '1970s': ['8929743342'],
    '1980s': ['2221494902'],
    '2000s': ['8998390102']
  },
  152: {
    '1970s': ['1405240385'],
    '1980s': ['8621268482', '1413309725'],
    '1990s': ['1728093421', '8027597282'],
    '2000s': ['1419215845', '8074584322'],
    '2010s': ['1057779131'],
    '2020s': ['13693489781']
  },
  165: {
    '1980s': ['8802867742'],
    '1990s': ['5014738124'],
    '2000s': ['2021626162'],
    '2010s': ['5411628342'],
    '2020s': ['13692821781']
  },
  169: {
    '1970s': ['8374111862'],
    '1980s': ['8494017822'],
    '2020s': ['13671619861']
  },
  197: {
    '1990s': ['7560677202'],
    '2000s': ['6987556164'],
    '2010s': ['5174094184'],
    '2020s': ['13668653381']
  },
  464: {
    '1970s': ['14787068723'],
    '1980s': ['1294679255'],
    '1990s': ['1471284255'],
    '2000s': ['2004964442'],
    '2010s': ['1045800791'],
    '2020s': ['13693525421']
  }
} as const satisfies Record<
  GenreId,
  Partial<Record<TrackDecade, readonly string[]>>
>

/**
 * A genre's decades in a table's own country, dealt beside the world's as a
 * decade's are: a French table's rap of the nineties is IAM and NTM as much as
 * Dr. Dre. Deezer's French editors keep a rap series and no other genre's that
 * the world's playlists do not already cover — _Bleu blanc hits_ is French
 * song itself, a genre of its own.
 */
const HOME_GENRE_DECADE_PLAYLIST_IDS: Partial<
  Record<
    CountryCode,
    Partial<Record<GenreId, Partial<Record<TrackDecade, readonly string[]>>>>
  >
> = {
  FRA: {
    116: {
      '1990s': ['1182010551'],
      '2000s': ['4676814864'],
      '2010s': ['5175061384'],
      '2020s': ['9563400362']
    }
  }
}

/**
 * The share of the rank floor a genre's decade is measured against. A genre
 * a table narrows to is a genre it knows, and Deezer ranks what is played
 * most: _80s Metal_ holds 14 tracks over the `easy` floor and 30 over half of
 * it, _80s Reggae_ 7 and 51, where _80s Rock_ keeps 34 and 38. The niche
 * genres are measured at half the floor, so `easy` still deals a round.
 */
const GENRE_DECADE_RANK_SHARE: Record<GenreId, number> = {
  52: 1,
  106: 0.5,
  113: 1,
  116: 0.5,
  129: 0.5,
  132: 1,
  144: 0.5,
  152: 1,
  165: 1,
  169: 0.5,
  197: 0.5,
  464: 0.5
}

/** Exported for the test that holds the playlists to the cells the picker offers. */
export const genreDecadeCells = (): {
  decade: TrackDecade
  genreId: GenreId
}[] =>
  GENRE_IDS.flatMap((genreId) =>
    trackDecades
      .filter((decade) => {
        const cells: Partial<Record<TrackDecade, readonly string[]>> =
          GENRE_DECADE_PLAYLIST_IDS[genreId]

        return cells[decade] !== undefined
      })
      .map((decade) => ({ decade, genreId }))
  )

const isOfferedGenre = (genreId: number): genreId is GenreId =>
  GENRE_IDS.some((offered) => offered === genreId)

/**
 * The decade playlists of a table's own country, `null` for a table with none:
 * an English table dealt France's hits was hearing another country's evening.
 */
const homeDecadePlaylistsOf = (homeCountry: CountryCode | null) => {
  switch (homeCountry) {
    case 'FRA':
      return HOME_DECADE_PLAYLISTS.FRA
    case 'PRT':
      return HOME_DECADE_PLAYLISTS.PRT
    default:
      return null
  }
}

/**
 * Where a film's music comes from, and the reason this arm exists at all.
 *
 * Deezer publishes a *Films/Jeux vidéo* genre and 200 editorial soundtrack
 * playlists, and they are the wrong source: measured 19 August 2026, that
 * chart's top twenty is *Shallow*, *Skyfall* and *Eye of the Tiger*. Those are
 * songs used in films, every one of them already playable under `chart` and
 * `decade`, and serving them here would be a label the room catches out on its
 * second round.
 *
 * **Ids, never names.** Searching Deezer for a composer returns a homonym or a
 * tribute act ahead of them — `Danny Elfman` gave 4 tracks, `Vladimir Cosma`
 * gave none — so each of these was resolved by hand once and a name never
 * reaches Deezer at runtime.
 *
 * Who is on it is measured, not curated by taste: each name returns at least
 * six tracks that clear `FILM_SCORE_FLOOR`, name a film and are credited to
 * them. That is what keeps Bernard Herrmann and Henry Mancini off it — their
 * tops are compilations, which `film-score.ts` refuses — and it is why a French
 * table's Cosma, Sarde and Legrand sit beside Williams and Zimmer.
 */
const FILM_COMPOSER_IDS: Record<string, number> = {
  'Alan Silvestri': 791,
  'Alexandre Desplat': 9183,
  'Bear McCreary': 5863,
  'Brian Tyler': 16596,
  'Bruno Coulais': 1075,
  'Carter Burwell': 2732,
  'Christophe Beck': 7461,
  'Cliff Martinez': 5060,
  'Daniel Pemberton': 449167,
  'Danny Elfman': 760,
  'Ennio Morricone': 1536,
  'Francis Lai': 15986,
  'Gabriel Yared': 1047,
  'Georges Delerue': 7956,
  'Gustavo Santaolalla': 1509,
  'Hans Zimmer': 1935,
  'Harry Gregson-Williams': 3170,
  'Howard Shore': 556,
  'James Horner': 184,
  'Jerry Goldsmith': 5980,
  'Joe Hisaishi': 66582,
  'John Barry': 2466,
  'John Powell': 2301,
  'John Williams': 805,
  'Junkie XL': 2152,
  'Justin Hurwitz': 6747671,
  'Jóhann Jóhannsson': 75802,
  'Klaus Badelt': 2791,
  'Kyle Dixon & Michael Stein': 11206178,
  'Lalo Schifrin': 4694,
  'Lorne Balfe': 1199471,
  'Ludwig Göransson': 4553724,
  'Marco Beltrami': 8425,
  'Maurice Jarre': 2901,
  'Michael Giacchino': 4962,
  'Michel Legrand': 8347,
  'Nicholas Britell': 5317330,
  'Nino Rota': 5741,
  'Patrick Doyle': 3639,
  'Philippe Sarde': 134189,
  'Rachel Portman': 1941,
  'Ramin Djawadi': 67835,
  'Randy Newman': 5679,
  'Thomas Newman': 2245,
  'Trent Reznor & Atticus Ross': 1539961,
  Vangelis: 2639,
  'Vladimir Cosma': 17238,
  'Yann Tiersen': 762,
  'Éric Serra': 786
}

/**
 * How many of them one pool is drawn from. The whole table is 49 requests, well
 * past what any other arm asks of Deezer in one fill; a fresh draw each time a
 * pool empties is what keeps the rest of the table reachable over an evening,
 * where a fixed subset would run a room into `no_content_available`.
 */
const COMPOSERS_PER_POOL = 8

/**
 * The floor this arm pins in the room's place. Chosen against what the
 * catalogue actually holds at each height: at 500k the whole table is 135
 * tracks, at 150k the bottom of the range is a documentary and a Disney park
 * restaurant, and here it is *Casablanca*, *Docteur Jivago* and *La Strada* —
 * 1 155 tracks over 455 films.
 */
const FILM_SCORE_FLOOR = 200_000

/**
 * One list a source draws from, filtered on its own rules before any mix: a
 * strand of the catalogue, or the whole of a playlist or a search.
 */
type Strand =
  | Exclude<TrackSource, { kind: 'catalogue' }>
  | { kind: 'children' }
  | { kind: 'classics' }
  | { decades: readonly TrackDecade[]; kind: 'decade' }
  | { kind: 'chart' }
  | { kind: 'film' }

/**
 * What one pool of a catalogue mixing strands asks of each. The decades alone
 * are twelve playlists and the composers forty-nine artists, so a mix samples
 * both afresh on every fill — as the film scores alone already do — rather than
 * asking Deezer for sixty-two lists to serve one evening. The charts are a list
 * or two a genre and go in whole.
 */
const DECADES_PER_MIXED_POOL = 3
const COMPOSERS_PER_MIXED_POOL = 6

/**
 * What the film scores weigh in a mix, where the chart weighs one and the
 * decades one between them. An equal share made a third of every evening a
 * score cue and the table called it unprepared; at this weight, with every
 * strand on, it is one round in six.
 */
const FILM_WEIGHT = 0.4

/**
 * One list of tracks a pool is drawn from, filtered on its own rules and
 * weighed against the others before any mix: a strand of the catalogue — a
 * decade apiece — or the whole of a playlist or a search.
 */
type Share = { paths: SharePath[]; strand: Strand; weight: number }

/** One list a share asks for, and the share of the rank floor its tracks must clear. */
type SharePath = { path: string; rankShare: number }

const atFullFloor = (path: string): SharePath => ({ path, rankShare: 1 })

/**
 * The shares a source is drawn from. They stay apart until each has been
 * filtered on its own rules: a score cue measured against a single's rank
 * floor would never get in, and a single measured against the composer table
 * would never either. Each decade is a share of its own, so the decades weigh
 * one between them whichever playlists a fill happened to sample.
 */
const sharesOf = ({
  homeCountry,
  source
}: {
  homeCountry: HomeTable
  source: TrackSource
}): Share[] => {
  if (source.kind !== 'catalogue') {
    return [
      { paths: pathsFor(source).map(atFullFloor), strand: source, weight: 1 }
    ]
  }

  const {
    crossesGenres,
    decades,
    genres,
    hasCharts,
    hasChildrenSongs,
    hasClassics,
    hasFilmScores
  } = source
  const isMixed =
    [
      hasCharts,
      decades !== null,
      hasChildrenSongs,
      hasClassics,
      hasFilmScores
    ].filter(Boolean).length > 1

  return [
    ...(hasCharts
      ? [
          {
            paths: chartPathsFor({ genres, homeCountry }),
            strand: { kind: 'chart' as const },
            weight: 1
          }
        ]
      : []),
    ...(decades === null
      ? []
      : decadeShares({
          decades,
          // Mixed, the genres are the charts' alone, and the decades deal
          // every genre they hold.
          genres: crossesGenres || !hasCharts ? genres : [],
          homeCountry,
          isMixed
        })),
    ...(hasClassics
      ? [
          {
            paths: trackDecades.flatMap((decade) =>
              decadePathsFor({ decade, homeCountry })
            ),
            strand: { kind: 'classics' as const },
            weight: 1
          }
        ]
      : []),
    ...(hasChildrenSongs
      ? [
          {
            paths: childrenPathsFor(homeCountry.country),
            strand: { kind: 'children' as const },
            weight: 1
          }
        ]
      : []),
    ...(hasFilmScores
      ? [
          {
            paths: pathsFor({ kind: 'film' })
              .slice(0, isMixed ? COMPOSERS_PER_MIXED_POOL : COMPOSERS_PER_POOL)
              .map(atFullFloor),
            strand: { kind: 'film' as const },
            weight: FILM_WEIGHT
          }
        ]
      : [])
  ]
}

const decadeShares = ({
  decades,
  genres,
  homeCountry,
  isMixed
}: {
  decades: readonly TrackDecade[]
  genres: readonly number[]
  homeCountry: HomeTable
  isMixed: boolean
}): Share[] => {
  const held = decadesOfGenres(genres)
  const chosen =
    decades.length === 0
      ? held
      : decades.filter((decade) => held.includes(decade))
  const drawn = isMixed
    ? shuffled(chosen).slice(0, DECADES_PER_MIXED_POOL)
    : chosen

  return drawn.map((decade) => {
    const paths =
      genres.length === 0
        ? decadePathsFor({ decade, homeCountry })
        : genreDecadePathsFor({ decade, genres, homeCountry })

    return {
      paths: isMixed ? shuffled(paths).slice(0, 1) : paths,
      strand: { decades: [decade], kind: 'decade' },
      weight: 1 / drawn.length
    }
  })
}

/** Every playlist the genres keep for a decade, each at its genre's share of the floor. */
const genreDecadePathsFor = ({
  decade,
  genres,
  homeCountry
}: {
  decade: TrackDecade
  genres: readonly number[]
  homeCountry: HomeTable
}): SharePath[] =>
  genres.filter(isOfferedGenre).flatMap((genreId) => {
    const world: Partial<Record<TrackDecade, readonly string[]>> =
      GENRE_DECADE_PLAYLIST_IDS[genreId]
    const home =
      homeCountry.country === null
        ? undefined
        : HOME_GENRE_DECADE_PLAYLIST_IDS[homeCountry.country]?.[genreId]
    const playlistIds = keptFor({
      home: home?.[decade] ?? [],
      homeContent: homeCountry.content,
      world: world[decade] ?? []
    })

    return playlistIds.map((playlistId) => ({
      path: playlistPath(playlistId),
      rankShare: GENRE_DECADE_RANK_SHARE[genreId]
    }))
  })

/** A table's country and what it does with that country's own lists. */
type HomeTable = {
  content: HomeContent
  country: CountryCode | null
}

/**
 * The lists a table hears: the world's and its country's, its country's
 * alone, or the world's alone — and the world's still when its country keeps
 * none for the cell, since a round must play.
 */
export const keptFor = <TList>({
  home,
  homeContent,
  world
}: {
  home: readonly TList[]
  homeContent: HomeContent
  world: readonly TList[]
}): TList[] => {
  switch (homeContent) {
    case 'beside':
      return [...world, ...home]
    case 'none':
      return [...world]
    case 'only':
      return home.length > 0 ? [...home] : [...world]
  }
}

const pathsFor = (
  strand: Exclude<
    Strand,
    { kind: 'chart' | 'children' | 'classics' | 'decade' }
  >
): string[] => {
  switch (strand.kind) {
    case 'film':
      return shuffled(Object.values(FILM_COMPOSER_IDS))
        .slice(0, COMPOSERS_PER_POOL)
        .map((composerId) => `/artist/${composerId}/top?limit=${POOL_SIZE}`)
    case 'playlist':
      return [
        `/playlist/${encodeURIComponent(strand.playlistId)}/tracks?limit=${POOL_SIZE}`
      ]
    case 'search':
      return [
        `/search?q=${encodeURIComponent(strand.query)}&limit=${POOL_SIZE}`
      ]
  }
}

/**
 * Two of Portugal's decade playlists hold more than a hundred tracks, 126 and
 * 145, and Deezer serves a playlist up to this many in one page.
 */
const DECADE_PLAYLIST_LIMIT = 200

const playlistPath = (playlistId: string): string =>
  `/playlist/${playlistId}/tracks?limit=${DECADE_PLAYLIST_LIMIT}`

/** The playlists of what charts today, for the genres chosen or for all of them. */
const chartPathsFor = ({
  genres,
  homeCountry
}: {
  genres: readonly number[]
  homeCountry: HomeTable
}): SharePath[] => {
  const offered = genres.filter(isOfferedGenre)
  const asked: readonly ChartGenre[] =
    offered.length === 0 ? [EVERY_GENRE] : offered
  const home =
    homeCountry.country === null
      ? undefined
      : HOME_CHART_PLAYLISTS[homeCountry.country]

  return asked.flatMap((genreId) =>
    keptFor({
      home:
        home?.playlistIds[genreId]?.map((playlistId) => ({
          path: playlistPath(playlistId),
          rankShare: home.rankShare
        })) ?? [],
      homeContent: homeCountry.content,
      world: CHART_PLAYLIST_IDS[genreId].map((playlistId) =>
        atFullFloor(playlistPath(playlistId))
      )
    })
  )
}

/** A decade's lists for a table: the world's at the full floor, its country's at that country's share. */
const decadePathsFor = ({
  decade,
  homeCountry
}: {
  decade: TrackDecade
  homeCountry: HomeTable
}): SharePath[] => {
  const home = homeDecadePlaylistsOf(homeCountry.country)

  return keptFor({
    home:
      home?.playlistIds[decade].map((playlistId) => ({
        path: playlistPath(playlistId),
        rankShare: home.rankShare
      })) ?? [],
    homeContent: homeCountry.content,
    world: [
      atFullFloor(playlistPath(INTERNATIONAL_DECADE_PLAYLIST_IDS[decade]))
    ]
  })
}

/**
 * The floor the children's songs pin in the room's place. Measured 28 November
 * 2026: Deezer's editors' French Disney lists sit at a median of 640k and the
 * nursery rhymes of _Okoo_ at 530k, the English lists at 310k–480k, so 250k
 * keeps nine in ten of every list. A ten-year-old's song is not a hard one,
 * whatever level the room is set to.
 */
const CHILDREN_FLOOR = 250_000

/**
 * Portugal's dubs are measured at their own floor, because Deezer has few
 * listeners there: _Muito Mais Além_, Frozen 2's _Into the Unknown_, ranks
 * 101k, and most of a dubbed soundtrack sits between 20k and 50k where the
 * Brazilian dub of the same song clears 500k.
 */
const CHILDREN_PORTUGAL_FLOOR = 20_000

/**
 * What a soundtrack holds besides its songs: a sing-along's backing track, a
 * cut song, a demo, a score cue. The title says so for all but the score.
 */
const NOT_A_SONG =
  /\b(?:instrumental|karaok[eé]|playback|outtake|demo|score)\b/iu

/**
 * The composers whose cues a dubbed soundtrack files beside its songs, credited
 * to them and titled like anything else — _Debandada_ under Hans Zimmer, _As
 * Regras_ under Alan Menken. Measured on the lists below and short on purpose:
 * Randy Newman and Danny Elfman sing their own songs there, so the film
 * composers' table would cut _You've Got a Friend in Me_.
 */
const SCORE_COMPOSERS = [
  'Alan Menken',
  'Christophe Beck',
  'Dave Metzger',
  'Germaine Franco',
  'Hans Zimmer',
  'Joseph Trapanese',
  'Mark Mancina',
  'Michael Giacchino',
  'Nicholas Britell'
] as const

/** A song a child may hear at the table: sung, and clean. */
const isChildrensSong = (track: DeezerTrack): boolean =>
  track.explicit_lyrics !== true &&
  !NOT_A_SONG.test(track.title) &&
  !isScoredByOneOf({ artist: track.artist.name, composers: SCORE_COMPOSERS })

/**
 * Where the children's songs come from, a table's own country's in place of
 * the world's: a French table hears Disney in French, never beside it in
 * English. Deezer's own editors keep the French Disney lists, a Filtr list the
 * nursery rhymes of _Okoo_, and _Hits des kids_ is what a ten-year-old dances
 * to. No Portuguese list holds Portugal's own dubs — the ones named so mix in
 * Brazil's and English — so its are the European-Portuguese Walt Disney
 * Records albums themselves, _Banda Sonora_ where Brazil's say _Trilha
 * Sonora_, beside the tops of the children's singers Portugal grew up on.
 */
const CHILDREN_LISTS = {
  FRA: {
    paths: [
      '613860315',
      '14511914743',
      '7548451242',
      '9718814902',
      '2134531422'
    ].map(playlistPath),
    rankShare: 1
  },
  PRT: {
    paths: [
      ...[
        '103051292',
        '119544242',
        '14595562',
        '272974522',
        '442369607',
        '51431212',
        '514884652',
        '672681991',
        '682649481',
        '97535552',
        '170203682'
      ].map((albumId) => `/album/${albumId}`),
      ...['4926425', '94947', '100938', '1310484'].map(
        (artistId) => `/artist/${artistId}/top?limit=${POOL_SIZE}`
      )
    ],
    rankShare: CHILDREN_PORTUGAL_FLOOR / CHILDREN_FLOOR
  },
  world: {
    paths: ['6098573684', '1962379246'].map(playlistPath),
    rankShare: 1
  }
} as const satisfies Record<
  string,
  { paths: readonly string[]; rankShare: number }
>

/**
 * How many of a country's lists one pool asks for. Portugal's are fifteen, a
 * request each, and a fresh draw on every fill keeps all of them reachable.
 */
const CHILDREN_LISTS_PER_POOL = 6

const childrenListsOf = (homeCountry: CountryCode | null) => {
  switch (homeCountry) {
    case 'FRA':
      return CHILDREN_LISTS.FRA
    case 'PRT':
      return CHILDREN_LISTS.PRT
    default:
      return CHILDREN_LISTS.world
  }
}

const childrenPathsFor = (homeCountry: CountryCode | null): SharePath[] => {
  const lists = childrenListsOf(homeCountry)

  return shuffled(lists.paths)
    .slice(0, CHILDREN_LISTS_PER_POOL)
    .map((path) => ({ path, rankShare: lists.rankShare }))
}

const toCatalogueTrack = (
  track: DeezerTrack,
  film: string | null = null
): CatalogueTrack => ({
  artist: track.artist.name,
  coverUrl: track.album?.cover_medium ?? null,
  film,
  id: track.id,
  title: track.title
})

const requestList = async (
  path: string,
  signal?: AbortSignal
): Promise<Result<DeezerTrack[], MusicSourceFailure>> => {
  const body = await requestJson(path, signal)

  if (body.status === 'failure') {
    return body
  }

  const parsed = deezerTracksSchema.safeParse(body.data)

  if (!parsed.success) {
    return failed({ detail: null, kind: 'unexpected_shape', path })
  }

  return Result.success(parsed.data)
}

const requestJson = async (
  path: string,
  signal?: AbortSignal
): Promise<Result<unknown, MusicSourceFailure>> => {
  const timeout = AbortSignal.timeout(REQUEST_TIMEOUT_MS)

  try {
    const response = await fetch(`${env.DEEZER_API_URL}${path}`, {
      signal:
        signal === undefined ? timeout : AbortSignal.any([signal, timeout])
    })

    if (!response.ok) {
      return failed({
        detail: String(response.status),
        kind: 'http_error',
        path
      })
    }

    const body: unknown = await response.json()
    const declaredError = deezerErrorSchema.safeParse(body)

    if (declaredError.success) {
      const { type } = declaredError.data.error

      // An id nobody can look up is a host's typo, not an outage, and the two
      // deserve different answers — on screen, and in the log a real outage
      // has to be findable in. Every other declared type — quota, permission,
      // a malformed query — really is the catalogue refusing us.
      return failed({
        detail: type,
        kind: type === RESOURCE_NOT_FOUND ? 'not_found' : 'declared_error',
        path
      })
    }

    return Result.success(body)
  } catch (cause) {
    // Nobody is waiting for the answer, and nothing is wrong with Deezer.
    if (signal?.aborted) {
      return Result.failure({ code: 'music_source_unavailable', faults: [] })
    }

    return failed({
      detail: cause instanceof Error ? cause.name : null,
      kind: 'request_threw',
      path
    })
  }
}

// cspell:words Xutos Mariza Contentores Variações Abrunhosa Okoo Debandada Regras Mancina Metzger Trapanese Britell Banda Sonora Trilha Além Filtr Menken Muito karaok Childrens
