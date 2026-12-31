import { Result } from '@adrienlcp/result'

import type { BlindtestSettings } from '@melee/protocol/game'
import type {
  HostTrack,
  TrackIdentity,
  TrackSource
} from '@melee/protocol/track'

import {
  heardOnce,
  isUnheard,
  offeredAsDecoys,
  workOf
} from '@melee/core/blindtest/track-variety'
import { pickRandom, shuffled } from '@melee/core/helpers/random'

import type { PoolAsk, Room } from '@/domain/room/room'
import {
  fetchHostTrack,
  fetchTracksFor
} from '@/infrastructure/music/deezer-client'
import {
  type CataloguePool,
  isOutage,
  type MusicSourceFailure,
  type MusicSourceFault,
  NOTHING_PLAYABLE
} from '@/infrastructure/music/music-source'
import { previewExpiresAt } from '@/infrastructure/music/preview-expiry'

/**
 * A drawn candidate can still turn out to have no preview in this country, and
 * the answer to that is another draw rather than a dead round. Bounded so a
 * source that is entirely unplayable fails instead of walking its whole pool.
 */
const MAX_DRAW_ATTEMPTS = 5

/**
 * How long a draw Deezer refused waits before it asks again: its refusals come
 * and go within a second, and five requests in the same instant are one.
 */
const REFUSED_PAUSE_MS = 400

/**
 * What an address must still have to live for a round to open on it: the
 * countdown, the round, and a reveal the host holds.
 */
const PLAYED_WITHIN_MS = 3 * 60_000

/** The same for a candidate counted as ready ahead, which rounds come before. */
const STOCKED_FOR_MS = 8 * 60_000

/**
 * How many candidates a table keeps ready to play while Deezer refuses it. On
 * 31 December 2026 it refused one for three minutes, which is four rounds.
 */
export const READY_TRACKS = 6

/** The most addresses kept from one fill: the whole room is stored at every change. */
const MOST_READY_TRACKS = 20

/** Below this many candidates, a pool is topped up before a round empties it. */
const LOW_POOL = 12

const pause = (ms: number): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, ms)
  })

export const drawPlayableTrack = async ({
  now,
  room,
  settings
}: {
  now: number
  room: Room
  settings: BlindtestSettings
}): Promise<
  Result<
    { faults: readonly MusicSourceFault[]; track: HostTrack },
    MusicSourceFailure
  >
> => {
  const faults: MusicSourceFault[] = []
  let isRefused = false

  dropPoolOfAnotherSource({ room, settings })

  for (let attempt = 0; attempt < MAX_DRAW_ATTEMPTS; attempt++) {
    room.trackPool = room.trackPool.filter((track) =>
      isFresh({ room, settings, track })
    )

    const refilled = await refillWhenEmpty({ now, room, settings })

    if (refilled.status === 'failure') {
      return Result.failure({
        ...refilled.error,
        faults: [...faults, ...refilled.error.faults]
      })
    }

    faults.push(...refilled.data)

    const ready = readyTracks({ livesFor: PLAYED_WITHIN_MS, now, room })
    const candidate = answerDrawnFrom({
      among: isRefused && ready.size > 0 ? ready : new Set(room.trackPool),
      ready,
      room
    })

    if (candidate === null) {
      return Result.failure({ ...NOTHING_PLAYABLE, faults })
    }

    const readyUrl = ready.has(candidate)
      ? room.trackPreviews.get(candidate.id)
      : undefined
    const resolved =
      readyUrl === undefined
        ? await fetchHostTrack(candidate.id)
        : Result.success({ ...candidate, previewUrl: readyUrl })

    if (resolved.status === 'success') {
      spend({ room, track: candidate })
      room.trackHistory = heardOnce({
        history: room.trackHistory,
        track: candidate
      })

      // The film is a fact about how the track was *found*, not about the
      // track: `/track/{id}` is asked for the preview URL and knows nothing of
      // the composer table the pool was drawn from.
      return Result.success({
        faults,
        track: { ...resolved.data, film: candidate.film }
      })
    }

    faults.push(...resolved.error.faults)
    isRefused = isOutage(resolved.error.faults)

    // Nobody heard a track Deezer would not answer for: it stays in the pool.
    if (isRefused) {
      await pause(REFUSED_PAUSE_MS)
    } else {
      spend({ room, track: candidate })
    }
  }

  return Result.failure({
    code: isRefused ? 'music_source_unavailable' : NOTHING_PLAYABLE.code,
    faults
  })
}

/** Takes a track out of the pool for the evening, heard or unplayable. */
const spend = ({ room, track }: { room: Room; track: TrackIdentity }): void => {
  room.trackPool = room.trackPool.filter(({ id }) => id !== track.id)
  room.playedContentIds.add(track.id)
  room.trackPreviews = new Map(
    [...room.trackPreviews].filter(([id]) => id !== track.id)
  )
}

/** The candidates whose clip can be loaded for `livesFor` more without asking Deezer. */
const readyTracks = ({
  livesFor,
  now,
  room
}: {
  livesFor: number
  now: number
  room: Room
}): Set<TrackIdentity> =>
  new Set(
    room.trackPool.filter((track) => {
      const previewUrl = room.trackPreviews.get(track.id)
      const expiresAt =
        previewUrl === undefined ? null : previewExpiresAt(previewUrl)

      return expiresAt !== null && expiresAt - now > livesFor
    })
  )

/**
 * Gets a table ahead of its rounds: a pool filled before one empties it, and
 * `READY_TRACKS` candidates that open a round with Deezer refusing everything.
 * It stops at the first refusal, which its caller tries again later. Whether
 * it got there is `isStocked`.
 */
export const stockPool = async ({
  canTopUp,
  isStillWanted,
  now,
  room,
  settings
}: {
  /** Whether a pool merely low may ask for its lists again: a narrow source lists the same tracks each time. */
  canTopUp: boolean
  /** Read after every answer: the host may have chosen another source meanwhile. */
  isStillWanted: () => boolean
  now: number
  room: Room
  settings: BlindtestSettings
}): Promise<{
  faults: readonly MusicSourceFault[]
  hasFilled: boolean
  isStocked: boolean
}> => {
  const faults: MusicSourceFault[] = []
  let hasFilled = false

  dropPoolOfAnotherSource({ room, settings })

  const left = room.trackPool.filter((track) =>
    isFresh({ room, settings, track })
  ).length

  if (left === 0 || (canTopUp && left < LOW_POOL)) {
    const fetched = await fetchTracksFor(settings)

    if (!isStillWanted()) {
      return { faults, hasFilled, isStocked: true }
    }

    if (fetched.status === 'failure') {
      return {
        faults: fetched.error.faults,
        hasFilled,
        isStocked: !isOutage(fetched.error.faults)
      }
    }

    faults.push(...fetched.data.faults)
    hasFilled = true
    addToPool({ found: fetched.data, now, room, settings })
  }

  for (let asked = 0; asked < READY_TRACKS; asked++) {
    const ready = readyTracks({ livesFor: STOCKED_FOR_MS, now, room })
    const waiting = new Set(
      room.trackPool.filter(
        (track) => !ready.has(track) && isFresh({ room, settings, track })
      )
    )
    const candidate =
      ready.size >= READY_TRACKS
        ? null
        : answerDrawnFrom({ among: waiting, ready, room })

    if (candidate === null) {
      break
    }

    const resolved = await fetchHostTrack(candidate.id)

    if (!isStillWanted()) {
      break
    }

    if (resolved.status === 'success') {
      room.trackPreviews = new Map(room.trackPreviews).set(
        candidate.id,
        resolved.data.previewUrl
      )
    } else if (isOutage(resolved.error.faults)) {
      return {
        faults: [...faults, ...resolved.error.faults],
        hasFilled,
        isStocked: false
      }
    } else {
      spend({ room, track: candidate })
    }
  }

  return { faults, hasFilled, isStocked: true }
}

/** Adds what a source listed to the pool, and the addresses of a few it listed. */
const addToPool = ({
  found,
  now,
  room,
  settings
}: {
  found: CataloguePool
  now: number
  room: Room
  settings: BlindtestSettings
}): void => {
  const held = new Set(room.trackPool.map((track) => track.id))

  room.trackPool = [
    ...room.trackPool,
    ...found.tracks.filter(
      (track) => !held.has(track.id) && isFresh({ room, settings, track })
    )
  ]
  room.trackPoolAsk = poolAskOf(settings)
  room.trackPreviews = new Map([...room.trackPreviews, ...found.previews])
  // What the console's last tables played comes last, as it does in the draw.
  room.trackPreviews = new Map(
    shuffled([...readyTracks({ livesFor: PLAYED_WITHIN_MS, now, room })])
      .toSorted(
        (left, right) =>
          Number(room.recentContentIds.has(left.id)) -
          Number(room.recentContentIds.has(right.id))
      )
      .flatMap((track): [string, string][] => {
        const previewUrl = room.trackPreviews.get(track.id)

        return previewUrl === undefined ? [] : [[track.id, previewUrl]]
      })
      .slice(0, MOST_READY_TRACKS)
  )
}

/**
 * A work the evening has not shown as a decoy first. A table that read a
 * title among four picks and hears it as the answer rounds later says it had
 * the same song again: drawn from the whole pool, nine seventies evenings in
 * ten of twelve rounds did, measured 1 December 2026. Then a track the
 * console's last tables did not play, which the pool itself cannot leave out:
 * emptied, it would refill on the next round.
 */
const answerDrawnFrom = ({
  among,
  ready,
  room
}: {
  among: ReadonlySet<TrackIdentity>
  /** Drawn first at each step: a track that costs Deezer no request. */
  ready: ReadonlySet<TrackIdentity>
  room: Room
}): TrackIdentity | null => {
  const candidates = [...among]
  const unheard = candidates.filter(
    (track) => !room.trackHistory.decoyWorks.has(workOf(track))
  )
  const notRecent = (tracks: TrackIdentity[]) =>
    tracks.filter((track) => !room.recentContentIds.has(track.id))

  for (const tracks of [
    notRecent(unheard),
    unheard,
    notRecent(candidates),
    candidates
  ]) {
    const drawn =
      pickRandom(tracks.filter((track) => ready.has(track))) ??
      pickRandom(tracks)

    if (drawn !== null && drawn !== undefined) {
      return drawn
    }
  }

  return null
}

/**
 * What a round whose clip would not load opens on instead. A preview URL is
 * signed and expires, so the same track is asked for first; a URL that comes
 * back unchanged is the one that already failed, and another track is drawn.
 */
export const replacementTrackFor = async ({
  now,
  room,
  settings,
  track
}: {
  now: number
  room: Room
  settings: BlindtestSettings
  track: HostTrack
}): Promise<
  Result<
    { faults: readonly MusicSourceFault[]; track: HostTrack },
    MusicSourceFailure
  >
> => {
  const refreshed = await fetchHostTrack(track.id)

  if (
    refreshed.status === 'success' &&
    refreshed.data.previewUrl !== track.previewUrl
  ) {
    return Result.success({
      faults: [],
      track: { ...refreshed.data, film: track.film }
    })
  }

  const drawn = await drawPlayableTrack({ now, room, settings })

  if (refreshed.status === 'success') {
    return drawn
  }

  return drawn.status === 'success'
    ? Result.success({
        ...drawn.data,
        faults: [...refreshed.error.faults, ...drawn.data.faults]
      })
    : Result.failure({
        ...drawn.error,
        faults: [...refreshed.error.faults, ...drawn.error.faults]
      })
}

const poolAskOf = ({
  homeContent,
  homeCountry,
  source
}: BlindtestSettings): PoolAsk => ({ homeContent, homeCountry, source })

/**
 * A pool left over from a source the host has since replaced would keep serving
 * the old catalogue, so it is dropped where a pool is about to be used — and
 * only then: an evening that alternates games comes back to the pool it left
 * rather than asking Deezer for every list again.
 */
export const dropPoolOfAnotherSource = ({
  room,
  settings
}: {
  room: Room
  settings: BlindtestSettings
}): void => {
  if (
    room.trackPoolAsk === null ||
    !isSamePoolAsk(room.trackPoolAsk, settings)
  ) {
    room.trackPool = []
    room.trackPoolAsk = null
    room.trackPreviews = new Map()
  }
}

export const isSamePoolAsk = (left: PoolAsk, right: PoolAsk): boolean =>
  left.homeContent === right.homeContent &&
  left.homeCountry === right.homeCountry &&
  isSameSource(left.source, right.source)

const isSameSource = (left: TrackSource, right: TrackSource): boolean => {
  switch (left.kind) {
    case 'catalogue':
      return (
        right.kind === 'catalogue' &&
        left.hasChildrenSongs === right.hasChildrenSongs &&
        left.hasClassics === right.hasClassics &&
        left.hasFilmScores === right.hasFilmScores &&
        left.hasCharts === right.hasCharts &&
        left.crossesGenres === right.crossesGenres &&
        holdsTheSame(left.genres, right.genres) &&
        holdsTheSameStrand({ left: left.decades, right: right.decades })
      )
    case 'playlist':
      return right.kind === 'playlist' && left.playlistId === right.playlistId
    case 'search':
      return right.kind === 'search' && left.query === right.query
  }
}

const holdsTheSameStrand = <TItem>({
  left,
  right
}: {
  left: readonly TItem[] | null
  right: readonly TItem[] | null
}): boolean =>
  left === null || right === null ? left === right : holdsTheSame(left, right)

/**
 * Order is not part of the question: a strip hands back what is selected in the
 * order it was clicked, and two hosts who picked rock and then pop are asking
 * for what one who picked pop and then rock is asking for.
 */
const holdsTheSame = <TItem>(
  left: readonly TItem[],
  right: readonly TItem[]
): boolean => {
  const held = new Set(left)
  const wanted = new Set(right)

  return (
    held.size === wanted.size && [...wanted].every((item) => held.has(item))
  )
}

/**
 * How many pools a draw may fetch before it gives up on finding one round it
 * has not heard. A pool of the film scores is eight composers out of the
 * table, and late in an evening all eight may have opened their two rounds.
 */
const MAX_REFILL_ATTEMPTS = 3

const refillWhenEmpty = async ({
  now,
  room,
  settings
}: {
  now: number
  room: Room
  settings: BlindtestSettings
}): Promise<Result<readonly MusicSourceFault[], MusicSourceFailure>> => {
  if (room.trackPool.length > 0) {
    return Result.success([])
  }

  const faults: MusicSourceFault[] = []

  for (let attempt = 0; attempt < MAX_REFILL_ATTEMPTS; attempt++) {
    const fetched = await fetchTracksFor(settings)

    // One more try for a source that refused every list, and no more: a table
    // with nothing in hand is waiting on the answer.
    if (
      fetched.status === 'failure' &&
      attempt === 0 &&
      isOutage(fetched.error.faults)
    ) {
      faults.push(...fetched.error.faults)
      await pause(REFUSED_PAUSE_MS)

      continue
    }

    if (fetched.status === 'failure') {
      return Result.failure({
        ...fetched.error,
        faults: [...faults, ...fetched.error.faults]
      })
    }

    faults.push(...fetched.data.faults)

    addToPool({ found: fetched.data, now, room, settings })

    if (room.trackPool.length > 0) {
      return Result.success(faults)
    }
  }

  return Result.failure({ ...NOTHING_PLAYABLE, faults })
}

/**
 * Whether a round may still open on `track`: never one already played, and
 * from the curated catalogue never a work already heard nor an artist heard
 * twice. A host's own playlist or search is theirs to repeat an artist in.
 */
const isFresh = ({
  room,
  settings,
  track
}: {
  room: Room
  settings: BlindtestSettings
  track: TrackIdentity
}): boolean =>
  !room.playedContentIds.has(track.id) &&
  (settings.source.kind !== 'catalogue' ||
    isUnheard({ history: room.trackHistory, track }))

/** Four is the shape of the question: enough to be a guess, few enough to read. */
const CHOICES_PER_ROUND = 4

/**
 * The decoys come from the room's own pool, which is the genres the host chose.
 * Drawing them from anywhere else hands the answer over for free — three
 * seventies soul tracks beside one chart pop song is not a question, it is a
 * spot-the-odd-one-out.
 *
 * The pool is read rather than drained: a decoy is still an unplayed track, and
 * spending it here would burn the catalogue three times as fast. So the same
 * decoy could be offered every round, and a work the evening has not offered
 * yet goes first. None is the round's own work under another release, which
 * would be a second right answer.
 */
export const drawChoices = ({
  room,
  track
}: {
  room: Room
  track: HostTrack
}): { choices: TrackIdentity[]; correctIndex: number } => {
  const answer: TrackIdentity = {
    artist: track.artist,
    coverUrl: track.coverUrl,
    film: track.film,
    id: track.id,
    title: track.title
  }

  const answerWork = workOf(answer)
  const others = shuffled(
    room.trackPool.filter(
      (candidate) =>
        candidate.id !== track.id && workOf(candidate) !== answerWork
    )
  ).toSorted(
    (left, right) =>
      Number(room.trackHistory.decoyWorks.has(workOf(left))) -
      Number(room.trackHistory.decoyWorks.has(workOf(right)))
  )
  // A pool of every catalogue holds score cues beside singles, and one film
  // among three songs is the odd one out. A thin film half lends what it lacks
  // rather than dealing fewer than four.
  const decoys = readingApart([
    answer,
    ...others.filter((candidate) => isFilm(candidate) === isFilm(track)),
    ...others.filter((candidate) => isFilm(candidate) !== isFilm(track))
  ])
    .slice(1)
    .slice(0, CHOICES_PER_ROUND - 1)

  const choices = shuffled([answer, ...decoys])

  room.trackHistory = offeredAsDecoys({
    decoys,
    history: room.trackHistory
  })

  return {
    choices,
    correctIndex: choices.findIndex((choice) => choice.id === track.id)
  }
}

const isFilm = (track: TrackIdentity): boolean => track.film !== null

/**
 * A choice reads as what the round asks for, so two cues of *Interstellar* are
 * the same button twice — and a decoy that reads as the answer is a second
 * right one. The first of each reading is kept, the answer leading.
 */
const readingApart = (tracks: TrackIdentity[]): TrackIdentity[] => [
  ...new Map(
    tracks.map((track) => [
      JSON.stringify([track.film ?? track.title, track.artist]),
      track
    ])
  ).values()
]
