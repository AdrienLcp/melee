import { describe, expect, it } from 'vite-plus/test'

import {
  decadesOfGenres,
  hostTrackSchema,
  PLAYLIST_ID_MAX_LENGTH,
  trackSourceSchema
} from './track'

describe('trackSourceSchema', () => {
  it('[track-source] reads a source stored before the catalogue as the strands it drew', () => {
    expect(trackSourceSchema.parse({ kind: 'all' })).toEqual({
      crossesGenres: true,
      genres: [],
      hasCharts: true,
      decades: [],
      hasChildrenSongs: false,
      hasClassics: false,
      hasFilmScores: true,
      kind: 'catalogue'
    })
    expect(trackSourceSchema.parse({ genreIds: [152], kind: 'chart' })).toEqual(
      {
        crossesGenres: true,
        genres: [152],
        hasCharts: true,
        decades: null,
        hasChildrenSongs: false,
        hasClassics: false,
        hasFilmScores: false,
        kind: 'catalogue'
      }
    )
    expect(
      trackSourceSchema.parse({ decades: ['1980s'], kind: 'decade' })
    ).toEqual({
      crossesGenres: true,
      genres: [],
      hasCharts: false,
      decades: ['1980s'],
      hasChildrenSongs: false,
      hasClassics: false,
      hasFilmScores: false,
      kind: 'catalogue'
    })
    expect(trackSourceSchema.parse({ kind: 'film' })).toEqual({
      crossesGenres: true,
      genres: [],
      hasCharts: false,
      decades: null,
      hasChildrenSongs: false,
      hasClassics: false,
      hasFilmScores: true,
      kind: 'catalogue'
    })
  })

  it('[track-source] reads a catalogue stored with charts as the genres it named, mixed with its decades as it played', () => {
    expect(
      trackSourceSchema.parse({
        charts: [152],
        decades: ['1980s'],
        hasFilmScores: false,
        kind: 'catalogue'
      })
    ).toEqual({
      crossesGenres: false,
      decades: ['1980s'],
      genres: [152],
      hasCharts: true,
      hasChildrenSongs: false,
      hasClassics: false,
      hasFilmScores: false,
      kind: 'catalogue'
    })
    expect(
      trackSourceSchema.parse({
        charts: null,
        decades: [],
        hasFilmScores: false,
        kind: 'catalogue'
      })
    ).toMatchObject({ genres: [], hasCharts: false })
  })

  it('[track-source] refuses a catalogue that draws from nothing', () => {
    expect(
      trackSourceSchema.safeParse({
        charts: null,
        decades: null,
        hasFilmScores: false,
        kind: 'catalogue'
      }).success
    ).toBe(false)
  })

  it('[track-source] reads a catalogue stored before the classics as drawing none of them', () => {
    expect(
      trackSourceSchema.parse({
        charts: [],
        decades: null,
        hasFilmScores: false,
        kind: 'catalogue'
      })
    ).toEqual({
      crossesGenres: false,
      genres: [],
      hasCharts: true,
      decades: null,
      hasChildrenSongs: false,
      hasClassics: false,
      hasFilmScores: false,
      kind: 'catalogue'
    })
  })

  it('[track-source] takes the classics alone as a catalogue', () => {
    expect(
      trackSourceSchema.safeParse({
        charts: null,
        decades: null,
        hasClassics: true,
        hasFilmScores: false,
        kind: 'catalogue'
      }).success
    ).toBe(true)
  })

  it('[track-source] takes the children’s songs alone as a catalogue, and reads one stored before them as drawing none', () => {
    expect(
      trackSourceSchema.safeParse({
        charts: null,
        decades: null,
        hasChildrenSongs: true,
        hasFilmScores: false,
        kind: 'catalogue'
      }).success
    ).toBe(true)
    expect(
      trackSourceSchema.parse({
        charts: [],
        decades: [],
        hasFilmScores: true,
        kind: 'catalogue'
      })
    ).toMatchObject({ hasChildrenSongs: false })
  })

  it('[track-source] keeps a playlist and a search as they are', () => {
    expect(
      trackSourceSchema.parse({ kind: 'playlist', playlistId: '908622995' })
    ).toEqual({
      kind: 'playlist',
      playlistId: '908622995'
    })
    expect(trackSourceSchema.parse({ kind: 'search', query: 'abba' })).toEqual({
      kind: 'search',
      query: 'abba'
    })
  })
})

describe('hostTrackSchema', () => {
  const track = {
    artist: 'Toto',
    coverUrl:
      'https://cdn-images.dzcdn.net/images/cover/0123456789abcdef/250x250-000000-80-0-0.jpg',
    film: null,
    id: '1',
    previewUrl: 'https://cdnt-preview.dzcdn.net/api/1/1/a/b/c/0/abc.mp3',
    title: 'Africa'
  }

  it('[media-host] takes a cover and a clip from Deezer’s CDN', () => {
    expect(hostTrackSchema.safeParse(track).success).toBe(true)
    expect(
      hostTrackSchema.safeParse({ ...track, coverUrl: null }).success
    ).toBe(true)
  })

  it.each([
    ['another host', 'https://example.com/cover.jpg'],
    ['a host merely ending in the name', 'https://evildzcdn.net/cover.jpg'],
    ['plain http', 'http://cdn-images.dzcdn.net/images/cover/a.jpg'],
    ['an inline picture', 'data:image/png;base64,AAAA']
  ])('[media-host] refuses a cover from %s', (_, coverUrl) => {
    expect(hostTrackSchema.safeParse({ ...track, coverUrl }).success).toBe(
      false
    )
  })

  it.each([
    ['another host', 'https://example.com/clip.mp3'],
    ['plain http', 'http://cdnt-preview.dzcdn.net/api/1/1/a.mp3'],
    ['an inline page', 'data:text/html;base64,PGgxPg==']
  ])('[media-host] refuses a clip from %s', (_, previewUrl) => {
    expect(hostTrackSchema.safeParse({ ...track, previewUrl }).success).toBe(
      false
    )
  })

  it('[media-host] takes a clip carried whole in its address, which reaches no host', () => {
    expect(
      hostTrackSchema.safeParse({
        ...track,
        previewUrl: 'data:audio/wav;base64,AAAA'
      }).success
    ).toBe(true)
  })
})

describe('playlist source', () => {
  it('[track-source] caps a playlist id, and still takes a pasted address', () => {
    const playlist = (playlistId: string) =>
      trackSourceSchema.safeParse({ kind: 'playlist', playlistId }).success

    expect(playlist('https://www.deezer.com/fr/playlist/1306931615')).toBe(true)
    expect(playlist('1'.repeat(PLAYLIST_ID_MAX_LENGTH))).toBe(true)
    expect(playlist('1'.repeat(PLAYLIST_ID_MAX_LENGTH + 1))).toBe(false)
  })
})

describe('decadesOfGenres', () => {
  it('[genre-decades] offers every decade to every genre, and only the decades a genre holds once it is named', () => {
    expect(decadesOfGenres([])).toHaveLength(6)
    expect(decadesOfGenres([129])).toEqual([])
    expect(decadesOfGenres([144])).toEqual(['1970s', '1980s', '2000s'])
    expect(decadesOfGenres([144, 197])).toEqual([
      '1970s',
      '1980s',
      '1990s',
      '2000s',
      '2010s',
      '2020s'
    ])
  })
})
