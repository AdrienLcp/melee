import type React from 'react'
import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { Form } from 'react-aria-components'

import type { BlindtestSettings } from '@melee/protocol/game'
import {
  decadesOfGenres,
  EVERY_STRAND,
  GENRE_IDS,
  type GenreId,
  type TrackDecade,
  type TrackSource,
  trackDecades
} from '@melee/protocol/track'

import { tickedShown, tickedStored } from '@/helpers/none-means-every'
import { Button } from '@/presentation/components/button'
import { SegmentedControl } from '@/presentation/components/segmented-control'
import { TextField } from '@/presentation/components/text-field'
import { TextLink } from '@/presentation/components/text-link'
import { ToggleGroup } from '@/presentation/components/toggle-group'
import { useLastShown } from '@/presentation/components/use-last-shown'
import { useI18n, useTranslate } from '@/presentation/i18n/i18n-provider'
import {
  asGenreId,
  CATALOGUE_STRANDS,
  type CatalogueStrand,
  decadeLabelKey,
  genreLabelKey,
  STRAND_LABEL_KEYS,
  strandsOf
} from '@/presentation/i18n/track-labels'
import type {
  PlainTranslationKey,
  Translate
} from '@/presentation/i18n/translation'
import { DEEZER_HREF } from '@/presentation/site-credits'

import { useCrossFadeOnReshape } from './use-cross-fade-on-reshape'
import { usePlaylistPreview } from './use-playlist-preview'

import './playlist-picker.sass'

/** Where the tracks come from: the curated catalogue, or a list the host names. */
type Place = TrackSource['kind']

const PLACE_LABELS: Record<Place, PlainTranslationKey> = {
  catalogue: 'blindtest.source.catalogue',
  playlist: 'blindtest.source.playlist',
  search: 'blindtest.source.search'
}

const isPlace = (value: string | number): value is Place =>
  typeof value === 'string' && value in PLACE_LABELS

/**
 * What the closed setup says of a source: a list the host named by its kind,
 * a catalogue by the strands it mixes.
 */
export const sourceSummary = ({
  source,
  translate
}: {
  source: TrackSource
  translate: Translate
}): string => {
  if (source.kind !== 'catalogue') {
    return translate(PLACE_LABELS[source.kind])
  }

  const strands = strandsOf(source)
  const labelOf = (strand: CatalogueStrand): string =>
    translate(STRAND_LABEL_KEYS[strand])

  const genres = source.genres.flatMap((value) => {
    const genreId = asGenreId(value)

    return genreId === undefined ? [] : [translate(genreLabelKey(genreId))]
  })

  // The genres narrow the charts and the decades, so a catalogue narrowed to
  // them is never the whole of it: said first, then every strand.
  if (
    genres.length > 0 &&
    (source.crossesGenres || !source.hasCharts) &&
    (source.hasCharts || source.decades !== null)
  ) {
    return `${genres.join(', ')} · ${strands.map(labelOf).join(' + ')}`
  }

  // The classics are the decades' best known, so the strands a room opens on
  // are already the whole catalogue whether they are ticked or not. The
  // children's songs are no part of it, so they are said beside it.
  return EVERY_STRAND_A_ROOM_OPENS_ON.every((strand) =>
    strands.includes(strand)
  )
    ? [
        translate('blindtest.source.wholeCatalogue'),
        ...(source.hasChildrenSongs ? [labelOf('childrenSongs')] : [])
      ].join(' + ')
    : strands.map(labelOf).join(' + ')
}

const EVERY_STRAND_A_ROOM_OPENS_ON = CATALOGUE_STRANDS.filter(
  (strand) => strand !== 'classics' && strand !== 'childrenSongs'
)

/**
 * Everything every place needs, all at once, so moving between them keeps what
 * was typed, and unticking a strand keeps its picks for when it comes back.
 */
type Draft = {
  crossesGenres: boolean
  decades: TrackDecade[]
  genres: GenreId[]
  place: Place
  playlistId: string
  query: string
  strands: CatalogueStrand[]
}

/**
 * The room's settings are the truth on mount, so the picker opens on the source
 * the room is actually running — genres chosen before a `play again` are still
 * the selected ones when the lobby comes back.
 */
const draftFromSource = (source: TrackSource): Draft => {
  const catalogue = source.kind === 'catalogue' ? source : EVERY_STRAND

  return {
    crossesGenres: catalogue.crossesGenres,
    decades: catalogue.decades ?? [],
    genres: catalogue.genres.map(asGenreId).filter((id) => id !== undefined),
    place: source.kind,
    playlistId: source.kind === 'playlist' ? source.playlistId : '',
    query: source.kind === 'search' ? source.query : '',
    strands: strandsOf(catalogue)
  }
}

/** `null` while the chosen place is still missing what it needs. */
const sourceFromDraft = ({
  crossesGenres,
  decades,
  genres,
  place,
  playlistId,
  query,
  strands
}: Draft): TrackSource | null => {
  switch (place) {
    case 'catalogue':
      return strands.length === 0
        ? null
        : {
            // With the charts out, the genres narrow the decades or nothing.
            crossesGenres: crossesGenres || !strands.includes('charts'),
            decades: strands.includes('decades') ? decades : null,
            genres,
            hasCharts: strands.includes('charts'),
            hasChildrenSongs: strands.includes('childrenSongs'),
            hasClassics: strands.includes('classics'),
            hasFilmScores: strands.includes('filmScores'),
            kind: 'catalogue'
          }
    case 'playlist':
      return playlistId.trim().length === 0
        ? null
        : { kind: 'playlist', playlistId: playlistId.trim() }
    case 'search':
      return query.trim().length === 0
        ? null
        : { kind: 'search', query: query.trim() }
  }
}

/**
 * A label read inside a sentence: *rock*, not *Rock*, but *R&B* as it is
 * spelled, since a label with no lower-case letter after its first is a name.
 */
const inSentence = ({
  label,
  locale
}: {
  label: string
  locale: string
}): string =>
  /^.\p{Ll}/u.test(label)
    ? label.charAt(0).toLocaleLowerCase(locale) + label.slice(1)
    : label

/**
 * What the two ways of reading the genres beside the decades deal, said with
 * the host's own picks: *only rock tracks from the 80s*, or *a rock track from
 * today's charts, or any track from the 80s*.
 */
const mixingHintOf = ({
  crossesGenres,
  decades,
  genres,
  locale,
  translate
}: {
  crossesGenres: boolean
  decades: readonly TrackDecade[]
  genres: readonly GenreId[]
  locale: string
  translate: Translate
}): string => {
  const either = new Intl.ListFormat(locale, { type: 'disjunction' })
  const named = {
    decades: either.format(
      decades.map((decade) =>
        inSentence({ label: translate(decadeLabelKey(decade)), locale })
      )
    ),
    genres: either.format(
      genres.map((genreId) =>
        inSentence({ label: translate(genreLabelKey(genreId)), locale })
      )
    )
  }
  const isEveryDecade = decades.length === 0

  if (crossesGenres) {
    return isEveryDecade
      ? translate('blindtest.mixing.crossedHintEvery', named)
      : translate('blindtest.mixing.crossedHint', named)
  }

  return isEveryDecade
    ? translate('blindtest.mixing.mixedHintEvery', named)
    : translate('blindtest.mixing.mixedHint', named)
}

type PlaylistPickerProps = {
  /**
   * Saves a source the host finished choosing: a strand, a genre or a decade
   * as it is pressed, a playlist id or a query once its field is left or
   * submitted, never per keystroke. Called once per source that differs
   * from the last one saved, the entry's own counting as the first.
   */
  onSourceChange: (source: TrackSource) => void
  settings: BlindtestSettings
}

/**
 * A blind test with the wrong decade is a wasted evening, so the pool is chosen
 * rather than discovered on the first round.
 *
 * Two levels, because the catalogue's strands mix and a named list does not:
 * one strip holding both would untick three strands the moment a search was
 * pressed, and say nothing about it.
 *
 * Every choice is saved as it is made, like every other setting on the page,
 * and lands on the round after the one on screen. The preview only looks, at a
 * playlist id or a query alone: the catalogue's lists are curated and never
 * come back empty, and neither an id nor a query is finished until the typing
 * stops, so both wait for a press.
 */
export const PlaylistPicker: React.FC<PlaylistPickerProps> = ({
  onSourceChange,
  settings
}) => {
  const translate = useTranslate()
  const [draft, setDraft] = useState<Draft>(() =>
    draftFromSource(settings.source)
  )
  const isCatalogue = draft.place === 'catalogue'
  const drawsCharts = isCatalogue && draft.strands.includes('charts')
  const drawsDecades = isCatalogue && draft.strands.includes('decades')
  const drawsGenres = drawsCharts || drawsDecades
  const offersMixing = drawsCharts && drawsDecades && draft.genres.length > 0
  const crossesGenres = draft.crossesGenres || !drawsCharts
  const heldDecades = crossesGenres
    ? decadesOfGenres(draft.genres)
    : trackDecades
  const { locale } = useI18n()
  const mixingHint = mixingHintOf({
    crossesGenres: draft.crossesGenres,
    decades: draft.decades,
    genres: draft.genres,
    locale,
    translate
  })
  const drawsChildrenSongs =
    isCatalogue && draft.strands.includes('childrenSongs')
  const lastTypedPlace =
    useLastShown(isCatalogue ? null : draft.place) ?? 'search'

  const { clear, preview, previewSource } = usePlaylistPreview(
    settings.difficulty
  )
  const draftSource = sourceFromDraft(draft)
  const isRefused = preview.status === 'failed'
  const isReady = preview.status === 'found' && !isCatalogue
  const lastRefusal = useLastShown(
    preview.status === 'failed' ? preview.error : null
  )
  const lastCount =
    useLastShown(preview.status === 'found' ? preview.count : null) ?? 0

  const typedSource = useRef<HTMLDivElement>(null)

  useCrossFadeOnReshape({ box: typedSource, shape: lastTypedPlace })

  const lastSaved = useRef(JSON.stringify(settings.source))

  const save = (saved: Draft): void => {
    const source = sourceFromDraft(saved)
    const written = JSON.stringify(source)

    if (source !== null && written !== lastSaved.current) {
      lastSaved.current = written
      onSourceChange(source)
    }
  }

  // A press that leaves the page need not blur the field first, so whatever
  // the field holds is saved on the way out.
  const saveOnLeave = useEffectEvent(() => {
    save(draft)
  })

  useEffect(
    () => () => {
      saveOnLeave()
    },
    []
  )

  const revise = (patch: Partial<Draft>): Draft => {
    const revised = { ...draft, ...patch }

    setDraft(revised)
    clear()

    return revised
  }

  const choose = (patch: Partial<Draft>): void => {
    save(revise(patch))
  }

  return (
    <section className='playlist-picker'>
      <SegmentedControl
        className='track-place'
        label={translate('blindtest.source.label')}
        onChange={(place) => {
          if (isPlace(place)) {
            choose({ place })
          }
        }}
        options={Object.entries(PLACE_LABELS).map(([value, key]) => ({
          label: translate(key),
          value
        }))}
        value={draft.place}
      />

      <div
        className='fold'
        data-open={isCatalogue || undefined}
        inert={!isCatalogue}
      >
        <div className='catalogue'>
          <ToggleGroup
            className='strands'
            disallowEmptySelection
            label={translate('blindtest.source.strands')}
            onSelectionChange={(keys) => {
              choose({
                strands: CATALOGUE_STRANDS.filter((strand) => keys.has(strand))
              })
            }}
            options={CATALOGUE_STRANDS.map((strand) => ({
              label: translate(STRAND_LABEL_KEYS[strand]),
              value: strand
            }))}
            selectedKeys={draft.strands}
          />

          <div
            className='fold'
            data-open={drawsGenres || undefined}
            inert={!drawsGenres}
          >
            <div className='genres'>
              <ToggleGroup
                label={translate('blindtest.genre.label')}
                tickAll={{
                  every: translate('home.tickAll'),
                  none: translate('home.untickAll')
                }}
                onSelectionChange={(keys) => {
                  const ticked = tickedStored({
                    every: GENRE_IDS.map(String),
                    keys
                  })

                  if (ticked !== null) {
                    const genres = ticked
                      .map(asGenreId)
                      .filter((id) => id !== undefined)
                    const held = crossesGenres
                      ? decadesOfGenres(genres)
                      : trackDecades

                    // A decade the new genres hold no playlist of is let go
                    // of, rather than kept and dealt nothing.
                    choose({
                      decades: draft.decades.filter((decade) =>
                        held.includes(decade)
                      ),
                      genres
                    })
                  }
                }}
                options={GENRE_IDS.map((id) => ({
                  label: translate(genreLabelKey(id)),
                  value: String(id)
                }))}
                selectedKeys={tickedShown({
                  every: GENRE_IDS,
                  ticked: draft.genres
                }).map(String)}
              />
            </div>
          </div>

          <div
            className='fold'
            data-open={drawsDecades || undefined}
            inert={!drawsDecades}
          >
            <div className='decades'>
              <ToggleGroup
                label={translate('blindtest.decade.label')}
                tickAll={{
                  every: translate('home.tickAll'),
                  none: translate('home.untickAll')
                }}
                onSelectionChange={(keys) => {
                  const decades = tickedStored({ every: heldDecades, keys })

                  if (decades !== null) {
                    choose({ decades })
                  }
                }}
                options={trackDecades.map((decade) => ({
                  isDisabled: !heldDecades.includes(decade),
                  label: translate(decadeLabelKey(decade)),
                  value: decade
                }))}
                selectedKeys={tickedShown({
                  every: heldDecades,
                  ticked: draft.decades
                })}
              />
            </div>
          </div>

          <div
            className='fold'
            data-open={offersMixing || undefined}
            inert={!offersMixing}
          >
            <div className='mixing'>
              <SegmentedControl
                label={translate('blindtest.mixing.label')}
                onChange={(value) => {
                  const crosses = value === 'crossed'
                  const held = decadesOfGenres(draft.genres)

                  // Crossed, a decade the genres hold no playlist of goes,
                  // as it does when a genre is pressed.
                  choose({
                    crossesGenres: crosses,
                    decades: crosses
                      ? draft.decades.filter((decade) => held.includes(decade))
                      : draft.decades
                  })
                }}
                options={[
                  {
                    label: translate('blindtest.mixing.crossed'),
                    value: 'crossed'
                  },
                  {
                    label: translate('blindtest.mixing.mixed'),
                    value: 'mixed'
                  }
                ]}
                value={draft.crossesGenres ? 'crossed' : 'mixed'}
              />
              {/* Keyed on what it says, so each new reading swaps in
                  rather than cutting to the next. */}
              <p className='hint' key={mixingHint}>
                {mixingHint}
              </p>
            </div>
          </div>

          <div className='fold' data-open={drawsChildrenSongs || undefined}>
            <p className='hint'>{translate('blindtest.source.childrenHint')}</p>
          </div>
        </div>
      </div>

      <div
        className='fold'
        data-open={!isCatalogue || undefined}
        inert={isCatalogue}
      >
        <Form
          onSubmit={(event) => {
            event.preventDefault()
            save(draft)

            if (draftSource !== null && draftSource.kind !== 'catalogue') {
              void previewSource(draftSource)
            }
          }}
        >
          <div className='typed-source' ref={typedSource}>
            {lastTypedPlace === 'search' ? (
              <>
                <TextField
                  label={translate('blindtest.source.query')}
                  onBlur={() => {
                    save(draft)
                  }}
                  onChange={(query) => {
                    revise({ query })
                  }}
                  value={draft.query}
                />
                {/* What is typed here leaves the site, so the field names
                    where it goes, as the playlist's hint already does. */}
                <p className='hint' key='query'>
                  {translate('blindtest.source.queryHint')}
                </p>
              </>
            ) : (
              <>
                <TextField
                  label={translate('blindtest.source.playlistId')}
                  onBlur={() => {
                    save(draft)
                  }}
                  onChange={(playlistId) => {
                    revise({ playlistId })
                  }}
                  value={draft.playlistId}
                />
                <p className='hint' key='playlist'>
                  {translate('blindtest.source.playlistIdHint')}
                </p>
              </>
            )}
          </div>
          <Button
            isDisabled={draftSource === null}
            isPending={preview.status === 'previewing'}
            type='submit'
            variant='underlined'
          >
            {translate('blindtest.source.preview')}
          </Button>
        </Form>
      </div>

      <div
        className='fold'
        data-open={isRefused || undefined}
        inert={!isRefused}
      >
        <div>
          <p className='error' key={lastRefusal} role='alert'>
            {lastRefusal !== null && translate(lastRefusal)}
          </p>
        </div>
      </div>

      <div className='fold' data-open={isReady || undefined} inert={!isReady}>
        <p className='ready' key={lastCount}>
          {translate('blindtest.source.ready', { count: lastCount })}
        </p>
      </div>

      <p className='music-credit'>
        <TextLink href={DEEZER_HREF} target='_blank'>
          {translate('blindtest.deezerCredit')}
        </TextLink>
      </p>
    </section>
  )
}
