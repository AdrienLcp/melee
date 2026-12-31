import { afterEach, describe, expect, it, vi } from 'vite-plus/test'

import type { Difficulty } from '@melee/protocol/difficulty'
import {
  catalogueOf,
  decadesOfGenres,
  EVERY_STRAND,
  GENRE_IDS,
  trackDecades
} from '@melee/protocol/track'

import { fetchTracksFor, genreDecadeCells } from './deezer-client'
import { isOutage } from './music-source'

/**
 * The ranks are the ones the floors were measured against, spelled out rather
 * than derived from the table under test: 940k is a classic, 300k is the band
 * between the two upper floors, and 8k is what a free-text search returns when
 * nobody released it on purpose.
 */
const CLASSIC_RANK = 940_000
const MIDDLING_RANK = 300_000
const NOISE_RANK = 8_000

const trackAtRank = (rank: number) => ({
  album: { cover_medium: 'https://example.test/cover.jpg' },
  artist: { name: 'Someone' },
  id: String(rank),
  preview: 'https://example.test/preview.mp3',
  rank,
  title: `Rank ${rank}`
})

const namedTrack = (id: string, title: string) => ({
  ...trackAtRank(CLASSIC_RANK),
  artist: { name: `Artist ${id}` },
  id,
  title
})

const catalogueHolding = (tracks: unknown[]): void => {
  vi.stubGlobal(
    'fetch',
    async () =>
      new Response(JSON.stringify({ data: tracks }), {
        headers: { 'content-type': 'application/json' },
        status: 200
      })
  )
}

/**
 * Answers each catalogue path from the table and 502s anything absent, which is
 * how a chart that is down is expressed. Returns the paths that were asked for,
 * so a test can assert one request per chosen genre and no more.
 */
const catalogueByPath = (
  bodyByPath: Record<string, unknown[]>
): (() => string[]) => {
  const requested: string[] = []

  vi.stubGlobal('fetch', async (url: string) => {
    const path = url.replace(/^https?:\/\/[^/]+/, '')

    requested.push(path)

    const tracks = bodyByPath[path.split('?')[0] ?? '']

    return tracks === undefined
      ? new Response('', { status: 502 })
      : new Response(JSON.stringify({ data: tracks }), {
          headers: { 'content-type': 'application/json' },
          status: 200
        })
  })

  return () => requested
}

const titlesDrawnAt = async (difficulty: Difficulty) => {
  const found = await fetchTracksFor({
    difficulty,
    source: { kind: 'search', query: 'anything' }
  })

  return found.status === 'success'
    ? found.data.tracks.map((track) => track.title)
    : []
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('fetchTracksFor', () => {
  it('[difficulty] widens the pool one floor at a time', async () => {
    catalogueHolding([
      trackAtRank(CLASSIC_RANK),
      trackAtRank(MIDDLING_RANK),
      trackAtRank(NOISE_RANK)
    ])

    await expect(titlesDrawnAt('easy')).resolves.toEqual(['Rank 940000'])
    await expect(titlesDrawnAt('mixed')).resolves.toEqual([
      'Rank 940000',
      'Rank 300000'
    ])
    await expect(titlesDrawnAt('hard')).resolves.toEqual([
      'Rank 940000',
      'Rank 300000'
    ])
  })

  it('[difficulty] keeps a floor even at its most permissive', async () => {
    catalogueHolding([trackAtRank(NOISE_RANK)])

    await expect(titlesDrawnAt('hard')).resolves.toEqual([])
  })

  it('[difficulty] refuses a track whose score the endpoint did not report', async () => {
    catalogueHolding([{ ...trackAtRank(CLASSIC_RANK), rank: null }])

    await expect(titlesDrawnAt('hard')).resolves.toEqual([])
  })

  it('[difficulty] refuses a track with no preview, however popular', async () => {
    catalogueHolding([{ ...trackAtRank(CLASSIC_RANK), preview: '' }])

    await expect(titlesDrawnAt('easy')).resolves.toEqual([])
  })

  it('[genres] merges every chosen chart and keeps a shared track once', async () => {
    const requested = catalogueByPath({
      '/playlist/752286631/tracks': [
        namedTrack('b', 'Rock one'),
        namedTrack('c', 'Both')
      ],
      '/playlist/1282483245/tracks': [
        namedTrack('a', 'Pop one'),
        namedTrack('c', 'Both')
      ]
    })

    const found = await fetchTracksFor({
      difficulty: 'easy',
      source: catalogueOf({ genres: [132, 152], hasCharts: true })
    })

    expect(
      found.status === 'success' && found.data.tracks.map((t) => t.title)
    ).toEqual(['Pop one', 'Both', 'Rock one'])
    expect(requested()).toHaveLength(4)
  })

  it('[genres] reads the all-genres chart when nothing was chosen', async () => {
    const requested = catalogueByPath({
      '/playlist/1282483245/tracks': [namedTrack('a', 'Everything')]
    })

    const found = await fetchTracksFor({
      difficulty: 'easy',
      source: catalogueOf({ hasCharts: true })
    })

    expect(
      found.status === 'success' && found.data.tracks.map((t) => t.title)
    ).toEqual(['Everything'])
    expect(requested()).toEqual([
      '/playlist/1282483245/tracks?limit=200',
      '/playlist/1386208615/tracks?limit=200',
      '/playlist/706093725/tracks?limit=200'
    ])
  })

  it.each([
    [
      'FRA',
      'beside',
      ['1677006641', '10335983602', '3272614282', '1701025601']
    ],
    ['FRA', 'only', ['3272614282', '1701025601']],
    ['FRA', 'none', ['1677006641', '10335983602']],
    ['PRT', 'only', ['1677006641', '10335983602']],
    [null, 'beside', ['1677006641', '10335983602']]
  ] as const)(
    '[charts] deals a table of %s its rap by its own country (%s), never by where the server runs',
    async (homeCountry, homeContent, playlistIds) => {
      const requested = catalogueByPath({})

      await fetchTracksFor({
        difficulty: 'easy',
        homeContent,
        homeCountry,
        source: catalogueOf({ genres: [116], hasCharts: true })
      })

      expect(requested()).toEqual(
        playlistIds.map((id) => `/playlist/${id}/tracks?limit=200`)
      )
    }
  )

  it('[genres] plays on when one chart of several is down', async () => {
    catalogueByPath({
      '/playlist/752286631/tracks': [namedTrack('b', 'Rock one')]
    })

    const found = await fetchTracksFor({
      difficulty: 'easy',
      source: catalogueOf({ genres: [132, 152], hasCharts: true })
    })

    expect(
      found.status === 'success' && found.data.tracks.map((t) => t.title)
    ).toEqual(['Rock one'])
  })

  it('[decades] reads both playlists a decade is made of', async () => {
    const requested = catalogueByPath({
      '/playlist/878989033/tracks': [namedTrack('a', 'Wannabe')],
      '/playlist/1051470831/tracks': [namedTrack('b', 'Alors regarde')]
    })

    const found = await fetchTracksFor({
      difficulty: 'easy',
      homeCountry: 'FRA',
      source: catalogueOf({ decades: ['1990s'] })
    })

    expect(
      found.status === 'success' && found.data.tracks.map((t) => t.title)
    ).toEqual(['Wannabe', 'Alors regarde'])
    expect(requested()).toHaveLength(2)
  })

  it('[genre-decades] plays the rock of the eighties on rock and the eighties, never the rock charting today nor every eighties hit', async () => {
    const requested = catalogueByPath({
      '/playlist/1413309725/tracks': [namedTrack('b', 'Take On Me')],
      '/playlist/8621268482/tracks': [namedTrack('a', 'Here I Go Again')]
    })

    const found = await fetchTracksFor({
      difficulty: 'easy',
      homeCountry: 'FRA',
      source: catalogueOf({ decades: ['1980s'], genres: [152] })
    })

    expect(
      found.status === 'success' && found.data.tracks.map((t) => t.title)
    ).toEqual(['Here I Go Again', 'Take On Me'])
    expect(requested().toSorted()).toEqual([
      '/playlist/1413309725/tracks?limit=200',
      '/playlist/8621268482/tracks?limit=200'
    ])
  })

  it('[genre-decades] plays the rock charting today or any eighties hit when the genres are mixed with the decades', async () => {
    const requested = catalogueByPath({
      '/playlist/752286631/tracks': [namedTrack('a', 'Rock today')],
      '/playlist/867825522/tracks': [namedTrack('b', 'Take On Me')]
    })

    await fetchTracksFor({
      difficulty: 'easy',
      source: catalogueOf({
        crossesGenres: false,
        decades: ['1980s'],
        genres: [152],
        hasCharts: true
      })
    })

    expect(requested().toSorted()).toEqual([
      '/playlist/1306931615/tracks?limit=200',
      '/playlist/752286631/tracks?limit=200',
      '/playlist/867825522/tracks?limit=200'
    ])
  })

  it('[genre-decades] skips a decade the genre holds no playlist for, and deals a French table its own rap beside the world’s', async () => {
    const requested = catalogueByPath({
      '/playlist/1182010551/tracks': [namedTrack('b', 'Je danse le Mia')],
      '/playlist/1724212365/tracks': [namedTrack('a', 'Gin and Juice')]
    })

    await fetchTracksFor({
      difficulty: 'easy',
      homeCountry: 'FRA',
      source: catalogueOf({ decades: ['1970s', '1990s'], genres: [116] })
    })

    expect(requested().toSorted()).toEqual([
      '/playlist/1182010551/tracks?limit=200',
      '/playlist/1724212365/tracks?limit=200'
    ])
  })

  it('[genre-decades] keeps a playlist for every cell the picker offers, and none it does not', () => {
    expect(
      genreDecadeCells().map(({ decade, genreId }) => `${genreId} ${decade}`)
    ).toEqual(
      GENRE_IDS.flatMap((genreId) =>
        decadesOfGenres([genreId]).map((decade) => `${genreId} ${decade}`)
      )
    )
  })

  it('[decades] plays on when one playlist of a decade is withdrawn', async () => {
    catalogueByPath({
      '/playlist/878989033/tracks': [namedTrack('a', 'Wannabe')]
    })

    const found = await fetchTracksFor({
      difficulty: 'easy',
      homeCountry: 'FRA',
      source: catalogueOf({ decades: ['1990s'] })
    })

    expect(
      found.status === 'success' && found.data.tracks.map((t) => t.title)
    ).toEqual(['Wannabe'])
  })

  it('[decades] deals a table with no country of its own the world’s hits alone', async () => {
    const requested = catalogueByPath({
      '/playlist/878989033/tracks': [namedTrack('a', 'Wannabe')],
      '/playlist/1051470831/tracks': [namedTrack('b', 'Alors regarde')]
    })

    const found = await fetchTracksFor({
      difficulty: 'easy',
      homeCountry: null,
      source: catalogueOf({ decades: ['1990s'] })
    })

    expect(
      found.status === 'success' && found.data.tracks.map((t) => t.title)
    ).toEqual(['Wannabe'])
    expect(requested().map((path) => path.split('?')[0])).toEqual([
      '/playlist/878989033/tracks'
    ])
  })

  it('[decades] reads every decade when none was chosen', async () => {
    const requested = catalogueByPath({
      '/playlist/878989033/tracks': [namedTrack('a', 'Wannabe')]
    })

    await fetchTracksFor({
      difficulty: 'easy',
      homeCountry: 'FRA',
      source: catalogueOf({ decades: [] })
    })

    expect(requested()).toHaveLength(trackDecades.length * 2)
  })

  it('[genres] keeps the charts that answered, and names those that did not', async () => {
    catalogueByPath({
      '/playlist/1282483245/tracks': [trackAtRank(CLASSIC_RANK)]
    })

    const found = await fetchTracksFor({
      difficulty: 'easy',
      source: catalogueOf({ genres: [132, 152], hasCharts: true })
    })

    expect(found.status === 'success' && found.data.tracks).toHaveLength(1)
    expect(found.status === 'success' && found.data.faults).toEqual([
      {
        detail: '502',
        kind: 'http_error',
        path: '/playlist/1386208615/tracks'
      },
      {
        detail: '502',
        kind: 'http_error',
        path: '/playlist/752286631/tracks'
      },
      {
        detail: '502',
        kind: 'http_error',
        path: '/playlist/1306931615/tracks'
      }
    ])
  })

  it('[genres] refuses the round when every chart is down', async () => {
    catalogueByPath({})

    const found = await fetchTracksFor({
      difficulty: 'easy',
      source: catalogueOf({ genres: [132, 152], hasCharts: true })
    })

    expect(found).toEqual({
      error: {
        code: 'music_source_unavailable',
        faults: [
          {
            detail: '502',
            kind: 'http_error',
            path: '/playlist/1282483245/tracks'
          },
          {
            detail: '502',
            kind: 'http_error',
            path: '/playlist/1386208615/tracks'
          },
          {
            detail: '502',
            kind: 'http_error',
            path: '/playlist/752286631/tracks'
          },
          {
            detail: '502',
            kind: 'http_error',
            path: '/playlist/1306931615/tracks'
          }
        ]
      },
      status: 'failure'
    })
  })

  it('[preview] hands over the address each track was listed with, beside the tracks', async () => {
    const previewUrl =
      'https://cdnt-preview.dzcdn.net/a.mp3?hdnea=exp=1798752274~acl=x'

    catalogueHolding([
      { ...namedTrack('1', 'Listed'), preview: previewUrl },
      namedTrack('2', 'Elsewhere')
    ])

    const found = await fetchTracksFor({
      difficulty: 'easy',
      source: { kind: 'search', query: 'anything' }
    })

    expect(found.status === 'success' && [...found.data.previews]).toEqual([
      ['1', previewUrl]
    ])
    // A track is also what a browser is sent, and it never carries its clip.
    expect(
      found.status === 'success' && JSON.stringify(found.data.tracks)
    ).not.toContain('preview')
  })

  it('[search] names a failing search by its path, never by what was typed', async () => {
    catalogueByPath({})

    const found = await fetchTracksFor({
      difficulty: 'easy',
      source: { kind: 'search', query: 'something somebody typed' }
    })

    expect(found.status === 'failure' && found.error.faults).toEqual([
      { detail: '502', kind: 'http_error', path: '/search' }
    ])
  })

  it('[playlist] reads an id Deezer does not know as a typo, not an outage', async () => {
    vi.stubGlobal(
      'fetch',
      async () =>
        new Response(
          JSON.stringify({
            error: { code: 800, message: 'no data', type: 'DataException' }
          }),
          { headers: { 'content-type': 'application/json' }, status: 200 }
        )
    )

    const found = await fetchTracksFor({
      difficulty: 'easy',
      source: { kind: 'playlist', playlistId: '404' }
    })

    expect(found).toEqual({
      error: {
        code: 'no_content_available',
        faults: [
          {
            detail: 'DataException',
            kind: 'not_found',
            path: '/playlist/404/tracks'
          }
        ]
      },
      status: 'failure'
    })
    expect(found.status === 'failure' && isOutage(found.error.faults)).toBe(
      false
    )
  })

  it('[abort] cancels every path of the fan-out with the caller', async () => {
    const signals: AbortSignal[] = []

    vi.stubGlobal(
      'fetch',
      async (_url: string, init: RequestInit) =>
        new Promise<Response>((_resolve, reject) => {
          const { signal } = init

          if (signal) {
            signals.push(signal)
            signal.addEventListener('abort', () => reject(signal.reason))
          }
        })
    )

    const caller = new AbortController()
    const found = fetchTracksFor({
      difficulty: 'easy',
      homeCountry: 'FRA',
      signal: caller.signal,
      source: catalogueOf({ decades: [] })
    })

    caller.abort()

    await expect(found).resolves.toMatchObject({ status: 'failure' })
    expect(signals).toHaveLength(trackDecades.length * 2)
    expect(signals.every((signal) => signal.aborted)).toBe(true)
  })
})

/**
 * `Hans Zimmer` and the rank are spelled out rather than read from the table
 * under test: the point of the arm is that those two facts are what let a track
 * in, and a fixture computed the same way as the code cannot disagree with it.
 */
const scoreCue = ({
  album,
  artist = 'Hans Zimmer',
  rank = 400_000,
  title = 'Cornfield Chase'
}: {
  album: string
  artist?: string
  rank?: number
  title?: string
}) => ({
  album: { cover_medium: null, title: album },
  artist: { name: artist },
  id: `${artist}-${title}`,
  preview: 'https://example.test/preview.mp3',
  rank,
  title
})

const filmPoolOf = async (tracks: unknown[]) => {
  catalogueHolding(tracks)

  const found = await fetchTracksFor({
    difficulty: 'easy',
    source: catalogueOf({ hasFilmScores: true })
  })

  return found.status === 'success' ? found.data.tracks : []
}

describe('the film source', () => {
  it('[film] asks a handful of composers rather than the whole table', async () => {
    const requested: string[] = []

    vi.stubGlobal('fetch', async (url: string) => {
      requested.push(url.replace(/^https?:\/\/[^/]+/, ''))

      return new Response(JSON.stringify({ data: [] }), {
        headers: { 'content-type': 'application/json' },
        status: 200
      })
    })

    await fetchTracksFor({
      difficulty: 'mixed',
      source: catalogueOf({ hasFilmScores: true })
    })

    expect(requested).toHaveLength(8)
    expect(new Set(requested).size).toBe(8)

    for (const path of requested) {
      expect(path).toMatch(/^\/artist\/\d+\/top\?limit=\d+$/u)
    }
  })

  it('[film] hands the round the film, keeping the cue beside it', async () => {
    const pool = await filmPoolOf([
      scoreCue({ album: 'Interstellar (Original Motion Picture Soundtrack)' })
    ])

    expect(pool).toEqual([
      {
        artist: 'Hans Zimmer',
        coverUrl: null,
        film: 'Interstellar',
        id: 'Hans Zimmer-Cornfield Chase',
        title: 'Cornfield Chase'
      }
    ])
  })

  // The two halves of the room's own definition: a piece a film composer wrote
  // for the film. A song on a soundtrack is neither, however famous it is.
  it('[film] refuses a track no composer is credited on', async () => {
    const pool = await filmPoolOf([
      scoreCue({
        album: 'Titanic (Original Motion Picture Soundtrack)',
        artist: 'Céline Dion',
        rank: 900_000,
        title: 'My Heart Will Go On'
      })
    ])

    expect(pool).toEqual([])
  })

  it('[film] refuses a cue whose album never names a film', async () => {
    const pool = await filmPoolOf([
      scoreCue({ album: 'The Hans Zimmer Collection, Vol. 2' })
    ])

    expect(pool).toEqual([])
  })

  it('[film] pins its own floor over whatever the room asked for', async () => {
    // 220k passes here and would fail every difficulty above `hard`: Deezer
    // ranks the recording, and a score cue carries almost none of a single's.
    const pool = await filmPoolOf([
      scoreCue({
        album: 'Gladiator - Music From The Motion Picture',
        rank: 220_000,
        title: 'Now We Are Free'
      }),
      scoreCue({
        album: 'Dune (Original Motion Picture Soundtrack)',
        rank: 90_000,
        title: 'Paul’s Dream'
      })
    ])

    expect(pool.map((track) => track.film)).toEqual(['Gladiator'])
  })
})

describe('the classics', () => {
  it('[classics] reads every decade’s playlists, the table’s own beside the world’s, and no chart', async () => {
    const requested = catalogueByPath({})

    await fetchTracksFor({
      difficulty: 'easy',
      homeCountry: 'FRA',
      source: catalogueOf({ hasClassics: true })
    })

    const paths = requested().map((path) => path.split('?')[0])

    expect(paths).not.toContain('/playlist/1109890291/tracks')
    expect(paths).toHaveLength(trackDecades.length * 2)
    expect(paths).toContain('/playlist/867825522/tracks')
    expect(paths).toContain('/playlist/791349661/tracks')
  })

  it.each([
    ['only', 1],
    ['none', 1]
  ] as const)(
    '[home-content] reads the table’s own playlists %s, one a decade',
    async (homeContent, perDecade) => {
      const requested = catalogueByPath({})

      await fetchTracksFor({
        difficulty: 'easy',
        homeContent,
        homeCountry: 'FRA',
        source: catalogueOf({ hasClassics: true })
      })

      const paths = requested().map((path) => path.split('?')[0])

      expect(paths).toHaveLength(trackDecades.length * perDecade)
      expect(paths.includes('/playlist/867825522/tracks')).toBe(
        homeContent === 'none'
      )
      expect(paths.includes('/playlist/791349661/tracks')).toBe(
        homeContent === 'only'
      )
    }
  )

  it('[classics] pins a floor above every difficulty’s, whatever the room asked for', async () => {
    catalogueByPath({
      '/playlist/867825522/tracks': [
        { ...namedTrack('a', 'Take On Me'), rank: 900_000 },
        { ...namedTrack('b', 'A B-side'), rank: 600_000 }
      ]
    })

    const found = await fetchTracksFor({
      difficulty: 'hard',
      homeCountry: null,
      source: catalogueOf({ hasClassics: true })
    })

    expect(
      found.status === 'success' && found.data.tracks.map((t) => t.title)
    ).toEqual(['Take On Me'])
  })

  /** Deezer has few listeners in Portugal, so its own hits are measured at a fifth of the floor. */
  it('[classics] measures a Portuguese table’s own hits against their own floor', async () => {
    catalogueByPath({
      '/playlist/12896990123/tracks': [
        { ...namedTrack('a', 'Contentores'), rank: 200_000 },
        { ...namedTrack('b', 'Nobody knows it'), rank: 120_000 }
      ]
    })

    const found = await fetchTracksFor({
      difficulty: 'easy',
      homeCountry: 'PRT',
      source: catalogueOf({ hasClassics: true })
    })

    expect(
      found.status === 'success' && found.data.tracks.map((t) => t.title)
    ).toEqual(['Contentores'])
  })
})

describe('the children’s songs', () => {
  const FRENCH_LISTS = [
    '/playlist/613860315/tracks',
    '/playlist/14511914743/tracks',
    '/playlist/7548451242/tracks',
    '/playlist/9718814902/tracks',
    '/playlist/2134531422/tracks'
  ]
  const WORLD_LISTS = [
    '/playlist/6098573684/tracks',
    '/playlist/1962379246/tracks'
  ]

  const drawnFor = async (homeCountry: 'FRA' | 'PRT' | null) => {
    const found = await fetchTracksFor({
      difficulty: 'easy',
      homeCountry,
      source: catalogueOf({ hasChildrenSongs: true })
    })

    return found.status === 'success' ? found.data.tracks : []
  }

  it('[deezer] reads a French table’s own lists in place of the world’s', async () => {
    const requested = catalogueByPath({})

    await drawnFor('FRA')

    const paths = requested().map((path) => path.split('?')[0])

    expect(paths.toSorted()).toEqual(FRENCH_LISTS.toSorted())
  })

  it('[deezer] reads the world’s lists for a table with no country of its own', async () => {
    const requested = catalogueByPath({})

    await drawnFor(null)

    expect(
      requested()
        .map((path) => path.split('?')[0])
        .toSorted()
    ).toEqual(WORLD_LISTS.toSorted())
  })

  it('[deezer] pins a floor of its own below the easy one, whatever the room asked for', async () => {
    catalogueByPath({
      '/playlist/6098573684/tracks': [
        { ...namedTrack('a', 'Let It Go'), rank: 300_000 },
        { ...namedTrack('b', 'A forgotten B-side'), rank: 200_000 }
      ]
    })

    expect((await drawnFor(null)).map((track) => track.title)).toEqual([
      'Let It Go'
    ])
  })

  it('[deezer] refuses explicit lyrics, backing tracks and score cues', async () => {
    catalogueByPath({
      '/playlist/6098573684/tracks': [
        namedTrack('a', 'Hakuna Matata'),
        { ...namedTrack('b', 'A rap hit'), explicit_lyrics: true },
        namedTrack('c', 'Mostra-te (Instrumental)'),
        namedTrack('d', 'Home (Outtake)'),
        { ...namedTrack('e', 'Debandada'), artist: { name: 'Hans Zimmer' } }
      ]
    })

    expect((await drawnFor(null)).map((track) => track.title)).toEqual([
      'Hakuna Matata'
    ])
  })

  it('[deezer] names a film’s song by its film, and leaves a nursery rhyme its title alone', async () => {
    catalogueByPath({
      '/playlist/613860315/tracks': [
        {
          ...namedTrack('a', 'Libérée, Délivrée'),
          album: { title: 'La Reine des Neiges (Bande Originale Française)' }
        },
        {
          ...namedTrack('b', 'Un éléphant qui se balançait'),
          album: { title: 'Les plus belles comptines d’Okoo' }
        }
      ]
    })

    const drawn = await drawnFor('FRA')

    expect(
      Object.fromEntries(drawn.map((track) => [track.title, track.film]))
    ).toEqual({
      'Libérée, Délivrée': 'La Reine des Neiges',
      'Un éléphant qui se balançait': null
    })
  })

  /** Deezer has few listeners in Portugal: its own dubs rank a tenth of Brazil’s. */
  it('[deezer] deals a Portuguese table its own dubs from the album, at Portugal’s floor', async () => {
    vi.stubGlobal('fetch', async (url: string) => {
      const path = url.replace(/^https?:\/\/[^/]+/, '').split('?')[0] ?? ''
      const body = path.startsWith('/album/')
        ? {
            cover_medium: 'https://example.test/cover.jpg',
            title:
              'Encanto (Banda Sonora Original em Português/Deluxe Edition)',
            tracks: {
              data: [
                {
                  ...namedTrack('a', 'Não Falamos do Bruno'),
                  album: undefined,
                  rank: 30_000
                },
                {
                  ...namedTrack('b', 'Todos Nós'),
                  album: undefined,
                  rank: 10_000
                }
              ]
            }
          }
        : { data: [] }

      return new Response(JSON.stringify(body), {
        headers: { 'content-type': 'application/json' },
        status: 200
      })
    })

    const drawn = await drawnFor('PRT')

    expect(drawn.map(({ film, title }) => ({ film, title }))).toEqual([
      { film: 'Encanto', title: 'Não Falamos do Bruno' }
    ])
  })
})

describe('a catalogue mixing strands', () => {
  it('[catalogue] samples the decades and the composers beside the whole chart', async () => {
    const requested = catalogueByPath({})

    await fetchTracksFor({ difficulty: 'mixed', source: EVERY_STRAND })

    const paths = requested().map((path) => path.split('?')[0])

    expect(paths).toContain('/playlist/1282483245/tracks')
    expect(paths.filter((path) => path?.startsWith('/playlist/'))).toHaveLength(
      6
    )
    expect(paths.filter((path) => path?.startsWith('/artist/'))).toHaveLength(6)
    expect(paths).toHaveLength(12)
  })

  it('[catalogue] draws from the strands ticked and from no other', async () => {
    const requested = catalogueByPath({})

    await fetchTracksFor({
      difficulty: 'mixed',
      source: catalogueOf({ decades: ['1980s'], hasFilmScores: true })
    })

    const paths = requested().map((path) => path.split('?')[0])

    const playlists = paths.filter((path) => path?.startsWith('/playlist/'))

    expect(playlists).toHaveLength(1)
    expect([
      '/playlist/791349661/tracks',
      '/playlist/867825522/tracks'
    ]).toContain(playlists[0])
    expect(paths.filter((path) => path?.startsWith('/artist/'))).toHaveLength(6)
  })

  it('[catalogue] filters each catalogue on its own rules', async () => {
    // The same cue at 220k: a composer's top lets it in under the film's own
    // floor, a chart holds it to the room's and refuses it.
    const cue = scoreCue({
      album: 'Gladiator - Music From The Motion Picture',
      rank: 220_000,
      title: 'Now We Are Free'
    })
    const single = namedTrack('single', 'A Single')

    vi.stubGlobal('fetch', async (url: string) => {
      const path = url.replace(/^https?:\/\/[^/]+/, '')
      const data = path.startsWith('/artist/')
        ? [cue]
        : path.startsWith('/playlist/1282483245/')
          ? [single, { ...cue, id: 'charted-cue' }]
          : []

      return new Response(JSON.stringify({ data }), {
        headers: { 'content-type': 'application/json' },
        status: 200
      })
    })

    const found = await fetchTracksFor({
      difficulty: 'easy',
      source: EVERY_STRAND
    })
    const pool = found.status === 'success' ? found.data.tracks : []

    expect(
      pool
        .map((track) => ({ film: track.film, id: track.id }))
        .toSorted((left, right) => left.id.localeCompare(right.id))
    ).toEqual([
      { film: 'Gladiator', id: 'Hans Zimmer-Now We Are Free' },
      { film: null, id: 'single' }
    ])
  })
})

/** Six names the composer table holds, one per composer a mixed pool asks. */
const COMPOSERS = [
  'Hans Zimmer',
  'John Williams',
  'Danny Elfman',
  'Howard Shore',
  'Ennio Morricone',
  'Alan Silvestri'
]

/** What every genre's chart is read from, beside the decades' own playlists. */
const CHARTS = ['1282483245', '1386208615', '706093725']

describe('a catalogue mixing strands, weighed', () => {
  it('[catalogue] deals film one round in six and every decade alike', async () => {
    let composersAsked = 0

    vi.stubGlobal('fetch', async (url: string) => {
      const path = url.replace(/^https?:\/\/[^/]+/, '').split('?')[0] ?? ''
      const singles = (prefix: string) =>
        Array.from({ length: 60 }, (_, index) => ({
          ...namedTrack(`${prefix}-${index}`, `Single ${index}`),
          artist: { name: `${prefix} artist ${index}` }
        }))
      const composer = COMPOSERS[composersAsked % COMPOSERS.length] ?? ''
      const data = path.startsWith('/artist/')
        ? Array.from({ length: 2 }, (_, index) =>
            scoreCue({
              album: `Voyage ${composersAsked * 10 + index} (Original Motion Picture Soundtrack)`,
              artist: composer,
              title: `Cue ${index}`
            })
          )
        : singles(path)

      if (path.startsWith('/artist/')) {
        composersAsked += 1
      }

      return new Response(JSON.stringify({ data }), {
        headers: { 'content-type': 'application/json' },
        status: 200
      })
    })

    const found = await fetchTracksFor({
      difficulty: 'easy',
      source: EVERY_STRAND
    })
    const pool = found.status === 'success' ? found.data.tracks : []
    const film = pool.filter((track) => track.film !== null)
    const perPlaylist = Map.groupBy(
      pool.filter(
        (track) =>
          track.id.startsWith('/playlist/') &&
          !CHARTS.some((id) => track.id.startsWith(`/playlist/${id}/`))
      ),
      (track) => track.id.split('-')[0]
    )

    expect(film.length / pool.length).toBeGreaterThan(0.1)
    expect(film.length / pool.length).toBeLessThanOrEqual(0.2)
    expect(perPlaylist.size).toBe(3)
    expect(
      new Set([...perPlaylist.values()].map((one) => one.length)).size
    ).toBe(1)
  })
})
// cspell:words Contentores Debandada Encanto Falamos Hakuna Mostra Português Okoo
