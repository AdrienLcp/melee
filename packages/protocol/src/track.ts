import { z } from 'zod'

import { type Difficulty, difficultySchema } from './difficulty'

/**
 * Deezer's CDN over `https`, and no other address: a cover, a clip and a sound
 * check name nothing else, so a frame naming another host is refused before
 * any screen fetches it, and the browser loads from no third party but this one.
 */
const isOnDeezerCdn = (url: string): boolean => {
  if (!URL.canParse(url)) {
    return false
  }

  const { hostname, password, port, username } = new URL(url)

  return (
    hostname.endsWith('.dzcdn.net') &&
    port === '' &&
    username === '' &&
    password === ''
  )
}

export const deezerCdnUrlSchema = z
  .url({ protocol: /^https$/ })
  .refine(isOnDeezerCdn, { message: "Only Deezer's CDN is fetched from" })

/**
 * A clip from Deezer's CDN, or one carried whole in its own address — a
 * `data:audio/` URL reaches no host at all, which is how the end-to-end
 * catalogue stub plays without the network.
 */
export const previewUrlSchema = z.union([
  deezerCdnUrlSchema,
  z.string().regex(/^data:audio\/[\w.+-]+;base64,[\w+/=]+$/)
])

/**
 * What the players are trying to guess. It exists on the wire in exactly two
 * situations: inside a host-only message, and inside `round.revealed` once the
 * round is over. A player socket that receives it earlier has been handed the
 * answer — see `host-message.ts` for how the type system prevents that.
 */
export const trackIdentitySchema = z.object({
  artist: z.string(),
  /** Shown on screens through the Worker's cover route, never fetched from Deezer by a player. */
  coverUrl: deezerCdnUrlSchema.nullable(),
  /**
   * The film or the series the track was written for, and `null` on every
   * source but the one that goes looking for composers.
   *
   * Where it is set it is the half the round asks for **in the title's place**,
   * and the reveal shows all three. A score cue's own title is `Cornfield
   * Chase`, `Day One`, `Concerning Hobbits` — the one thing at the table nobody
   * can produce, where the film is what the room shouts.
   */
  film: z.string().nullable(),
  id: z.string(),
  title: z.string()
})

/**
 * The identity plus the audio the host browser plays. Deezer signs preview URLs
 * with an expiry (~24h), so this is resolved when the round starts, never when
 * the track pool is built — a pool assembled at lobby time and played an hour
 * later would 403 on a stale signature.
 */
export const hostTrackSchema = trackIdentitySchema.extend({
  previewUrl: previewUrlSchema
})

export const trackDecades = [
  '1970s',
  '1980s',
  '1990s',
  '2000s',
  '2010s',
  '2020s'
] as const

/**
 * The generations a table is made of. Deezer cannot filter by year — its
 * advanced search takes an artist, an album, a label and a duration, and no
 * date — so a decade resolves to curated playlists, and which ones is a
 * catalogue fact only `deezer-client.ts` may hold. Named the way the room says
 * it for the same reason the track difficulty is: a catalogue that *could* filter
 * by year would keep these six words.
 */
export const trackDecadeSchema = z.enum(trackDecades)

/**
 * Deezer's own genre ids, hand-picked down to the ones a party actually asks
 * for. Each is a hundred charting tracks, so the whole list is a few thousand
 * songs a room will recognise — see the rank floor in `deezer-client.ts`.
 *
 * Deezer's all-genres chart is id `0`, and it is deliberately not here: picking
 * nothing already means everything, and a stamp that says "all" beside the rest
 * is a second way to express the same state.
 *
 * Twelve, not eleven: the strip is a grid whose column count follows the width,
 * and twelve divides by two, three, four and six. Eleven left a dead cell
 * showing the strip's own ground at every width that is not a factor of it.
 */
export const GENRE_IDS = [
  132, 116, 152, 113, 165, 106, 52, 169, 464, 144, 197, 129
] as const

export type GenreId = (typeof GENRE_IDS)[number]

/**
 * The genres a decade can be narrowed to, and the decades each holds. Deezer
 * has no date on a chart and no genre on a decade playlist worth filtering by
 * — measured 14 December 2026, its album genres file four decade hits in five
 * under pop, leaving 26 rock tracks in the eighties and no rap at all — so a
 * genre's decade is its editors' own playlist of it, and a cell they keep no
 * playlist for is not offered. Which playlists is a catalogue fact only
 * `deezer-client.ts` may hold; that they exist is what the picker needs.
 */
export const GENRE_DECADES = {
  52: ['1970s', '1980s', '1990s', '2000s', '2010s', '2020s'],
  106: ['1980s', '1990s', '2000s', '2010s', '2020s'],
  113: ['1970s', '1980s', '1990s', '2000s', '2010s', '2020s'],
  116: ['1980s', '1990s', '2000s', '2010s', '2020s'],
  129: [],
  132: ['1970s', '1980s', '1990s', '2000s', '2010s', '2020s'],
  144: ['1970s', '1980s', '2000s'],
  152: ['1970s', '1980s', '1990s', '2000s', '2010s', '2020s'],
  165: ['1980s', '1990s', '2000s', '2010s', '2020s'],
  169: ['1970s', '1980s', '2020s'],
  197: ['1990s', '2000s', '2010s', '2020s'],
  464: ['1970s', '1980s', '1990s', '2000s', '2010s', '2020s']
} as const satisfies Record<GenreId, readonly TrackDecade[]>

/**
 * The decades a choice of genres can be played on: every decade for every
 * genre, which is what an empty choice means, and otherwise each decade at
 * least one of them holds.
 */
export const decadesOfGenres = (
  genreIds: readonly number[]
): readonly TrackDecade[] =>
  genreIds.length === 0
    ? trackDecades
    : trackDecades.filter((decade) =>
        genreIds.some((genreId) => decadesOfGenre(genreId).includes(decade))
      )

const isGenreId = (genreId: number): genreId is GenreId =>
  genreId in GENRE_DECADES

const decadesOfGenre = (genreId: number): readonly TrackDecade[] =>
  isGenreId(genreId) ? GENRE_DECADES[genreId] : []

/**
 * The catalogues this product curates, drawn from side by side: what charts
 * today, its editors' decade playlists, a table of film composers, the
 * classics and the children's songs. Each strand is in or out, and a room
 * opens on the first three, because a host who has not chosen yet has not
 * narrowed anything — and has not asked for nursery rhymes either.
 *
 * **The genres narrow the charts and, crossed, the decades too**: rock and
 * the eighties is the rock of the eighties. Mixed, it is the rock charting
 * today beside every hit of the eighties, which is all it could be before
 * 14 December 2026.
 *
 * At least one strand is in: a catalogue of nothing is not a choice a host can
 * make, and the picker refuses to untick the last.
 */
const catalogueSourceSchema = z
  .object({
    /** `null` leaves the decades out; **empty is every decade** the genres hold. */
    /**
     * Whether the genres narrow the decades too — rock and the eighties as
     * the rock of the eighties — or the charts alone, each round then the
     * rock charting today or any eighties hit. Both are evenings a table
     * asks for. Only the charts can be anything but crossed: with them out,
     * the genres would narrow nothing at all. Defaulted crossed, and a source
     * stored before it existed reads as mixed, the way it always played.
     */
    crossesGenres: z.boolean().default(true),
    decades: z.array(trackDecadeSchema).nullable(),
    /**
     * Deezer's genre ids, as it publishes them at `/genre`. **Empty is every
     * genre** — a host who wants everything is the default state, and
     * lighting twelve stamps to say so would be the wrong way round.
     */
    genres: z.array(z.number().int().nonnegative()),
    /**
     * What charts today, the genres' own or all of them, the table's own
     * country's beside the world's: the cheapest definition of "a song people
     * know", and the only strand that is about now. Read from playlists
     * Deezer's editors keep, never its chart, which follows the server's
     * country.
     */
    hasCharts: z.boolean(),
    /**
     * Songs a child at the table knows: Disney and animated films, nursery
     * rhymes and the hits a ten-year-old hears, in the table's own language
     * where its country has dubs — a French table hears *Libérée, délivrée*,
     * never *Let It Go*. A strand of its own that pins its floor, as the
     * classics do, and never part of a room's default: an evening of adults
     * that opened on everything was not asking for nursery rhymes. Defaulted
     * so a source stored before it existed still parses.
     */
    hasChildrenSongs: z.boolean().default(false),
    /**
     * The songs everyone knows from the first second: the decades and the
     * chart above a popularity floor far higher than any difficulty's, the
     * table's own country's beside the world's. A strand of its own rather
     * than a difficulty, because it pins its floor whatever the room's level
     * says, as the film scores do. Defaulted so a source stored before it
     * existed still parses.
     */
    hasClassics: z.boolean().default(false),
    /**
     * Film and series music, drawn from a table of **composers** and never
     * from the soundtrack charts. A song used in a film is not a film's score:
     * *Shallow* or *Eye of the Tiger* under this name would be a label the
     * room catches out on its second round, and they are already playable
     * under the other strands. Which composers is a catalogue fact only
     * `deezer-client.ts` may hold, and a composer who scores a series does the
     * same job under the same name, so series ride along with no control of
     * their own.
     */
    hasFilmScores: z.boolean(),
    kind: z.literal('catalogue')
  })
  .refine(
    ({ decades, hasCharts, hasChildrenSongs, hasClassics, hasFilmScores }) =>
      hasCharts ||
      decades !== null ||
      hasChildrenSongs ||
      hasClassics ||
      hasFilmScores,
    { message: 'A catalogue draws from at least one strand' }
  )

const NO_STRAND: CatalogueSource = {
  crossesGenres: true,
  decades: null,
  genres: [],
  hasCharts: false,
  hasChildrenSongs: false,
  hasClassics: false,
  hasFilmScores: false,
  kind: 'catalogue'
}

/**
 * A catalogue on the strands named and no other: `{ hasFilmScores: true }` is
 * film scores alone, `{ decades: ['1980s'] }` the eighties alone, and
 * `{ decades: ['1980s'], genres: [152] }` the rock of the eighties.
 */
export const catalogueOf = (
  strands: Partial<Omit<CatalogueSource, 'kind'>>
): CatalogueSource => ({ ...NO_STRAND, ...strands })

/**
 * Every chart, every decade and the film scores: what a room opens on. The
 * classics are the decades' best known, and the children's songs are left out
 * on purpose — they are an evening's choice, never a default's.
 */
export const EVERY_STRAND: CatalogueSource = catalogueOf({
  decades: [],
  hasCharts: true,
  hasFilmScores: true
})

/**
 * Whatever the host pasted, which the server writes encoded into a Deezer
 * path. Not held to digits: a setup stored with a pasted address still loads,
 * and comes up empty as it always did. A Deezer id runs to a dozen digits.
 */
export const PLAYLIST_ID_MAX_LENGTH = 200

export const playlistIdSchema = z.string().min(1).max(PLAYLIST_ID_MAX_LENGTH)

/**
 * The four arms the catalogue replaced (protocol 66), read as the strands they
 * drew: a host's setup, a saved line-up and an exported file outlive a deploy,
 * and a blind test stored on `all` is the same evening on all three strands.
 *
 * A catalogue stored before the genres could narrow the decades (protocol
 * 100) held them as `charts`, `null` for no chart: read as the same genres,
 * mixed, so a saved evening plays as it always did.
 */
const asCatalogue = (stored: unknown): unknown => {
  if (typeof stored !== 'object' || stored === null || !('kind' in stored)) {
    return stored
  }

  switch (stored.kind) {
    case 'all':
      return EVERY_STRAND
    case 'catalogue':
      return 'charts' in stored && !('genres' in stored)
        ? asGenres(stored)
        : stored
    case 'chart':
      return {
        ...NO_STRAND,
        genres: 'genreIds' in stored ? stored.genreIds : [],
        hasCharts: true
      }
    case 'decade':
      return {
        ...NO_STRAND,
        decades: 'decades' in stored ? stored.decades : []
      }
    case 'film':
      return { ...NO_STRAND, hasFilmScores: true }
    default:
      return stored
  }
}

const asGenres = ({
  charts,
  ...stored
}: { charts: unknown } & object): object => ({
  ...stored,
  crossesGenres: false,
  genres: Array.isArray(charts) ? charts : [],
  hasCharts: charts !== null
})

/**
 * Where a room's tracks come from. Every variant resolves, server-side, to a
 * list of Deezer track ids; the browser never talks to Deezer directly, because
 * `api.deezer.com` answers without `Access-Control-Allow-Origin`.
 *
 * A playlist or a query is a list somebody named, so it stays an arm of its
 * own and is never mixed with the catalogue.
 */
export const trackSourceSchema = z.preprocess(
  asCatalogue,
  z.discriminatedUnion('kind', [
    catalogueSourceSchema,
    z.object({ kind: z.literal('playlist'), playlistId: playlistIdSchema }),
    z.object({
      kind: z.literal('search'),
      query: z.string().trim().min(1).max(120)
    })
  ])
)

const DIFFICULTY_OF_RETIRED_TRACK_LEVEL: Readonly<Record<string, Difficulty>> =
  { obscure: 'hard', wellKnown: 'easy' }

const asDifficulty = (value: unknown): unknown =>
  typeof value === 'string'
    ? (DIFFICULTY_OF_RETIRED_TRACK_LEVEL[value] ?? value)
    : value

/**
 * How obscure a track may be and still be worth guessing — a popularity
 * floor, not a tier draw, and only `deezer-client.ts` may know what number each
 * level costs. A second catalogue with a different scale keeps these words.
 *
 * Still reads `wellKnown` and `obscure`, the blind test's own words before
 * every game shared one vocabulary, from a host's stored setup and from a tab
 * loaded before the change.
 */
export const trackDifficultySchema = z.preprocess(
  asDifficulty,
  difficultySchema
)

/**
 * What of a round's clip the room hears: from `startMs` into the preview, for
 * `windowMs` or for the whole round when that is `null`. Stamped on the round
 * as it opens, so a speaker reloading mid-round, a wall paired late and a
 * console resumed from a pause all start and stop on the same second, and a
 * setting changed between two rounds reaches only the next.
 */
export const clipSpanSchema = z.object({
  startMs: z.number().int().nonnegative(),
  windowMs: z.number().int().positive().nullable()
})

export type TrackIdentity = z.infer<typeof trackIdentitySchema>
export type HostTrack = z.infer<typeof hostTrackSchema>
export type TrackDecade = z.infer<typeof trackDecadeSchema>
export type TrackSource = z.infer<typeof trackSourceSchema>
export type ClipSpan = z.infer<typeof clipSpanSchema>
export type CatalogueSource = Extract<TrackSource, { kind: 'catalogue' }>

// cspell:words Libérée délivrée
