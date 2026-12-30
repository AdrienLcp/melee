import { useCallback, useEffect, useEffectEvent, useRef, useState } from 'react'

import type { ClipPlayback, RoomPhase, RoundView } from '@melee/protocol/room'
import type { ClipFault, SoundCheckOutcome } from '@melee/protocol/sound'

import {
  armingOutcomeOf,
  type Blessing,
  type ClipRefusal,
  clipRecoveryFor,
  clipRefusalFor,
  hasPlayedClipWindow,
  isClipStalled,
  isClipUnheard,
  isClipWindowOpen,
  loneDeckRefusalFor,
  seekTargetMs
} from '@melee/core/blindtest/clip-audio'
import {
  type ClockEstimate,
  millisecondsUntil
} from '@melee/core/time/clock-sync'

import { blindtestContent } from '@/helpers/round-content'
import { nowMs } from '@/infrastructure/clock'
import { noteArmingRefusal, noteMediaError } from '@/infrastructure/diagnostics'
import { MUSIC_SHARE } from '@/presentation/audio/ambient-music'

/**
 * `setTimeout` is only accurate to a handful of milliseconds under load, which
 * is the wrong order of magnitude for a countdown a room watches together. It
 * wakes this early and the last stretch is spun on `requestAnimationFrame`,
 * which is the clock the compositor is already keeping.
 */
const SPIN_LEAD_MS = 200

/** What a round with no clip of its own reads: nothing to start late or stop early. */
const WHOLE_CLIP = { startMs: 0, windowMs: null } as const

/**
 * Silence, so the element can be blessed inside the press that starts the game.
 * Autoplay policy attaches permission to the element, not to the source — and it
 * cannot be granted later, when the preview URL finally arrives over the socket.
 */
const SILENCE =
  'data:audio/wav;base64,UklGRiwAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQgAAACAgICAgICAgA=='

/**
 * The browser's own name for a rejection, and `null` when it did not give one —
 * which `clipRefusalFor` reads as telling the room nothing.
 */
const nameOf = (refusal: unknown): string | null =>
  refusal instanceof DOMException ? refusal.name : null

/**
 * A rejected `play()` means this screen is not armed after all, whatever the
 * reason: the console has to say which and offer the press again, or the tab is
 * mute for the rest of the evening with a message that never changes.
 */
const play = (
  audio: HTMLAudioElement,
  onRefused: (refusal: ClipRefusal) => void
): void => {
  const { src } = audio

  void audio.play().catch((refusal: unknown) => {
    const refused = clipRefusalFor(nameOf(refusal))
    // A file that fails under a play fires `error` first, whose handler has
    // already loaded the clip from elsewhere: the rejection is old news, and
    // heard as a second failure it told the room the clip was silent.
    const isOldNews = refused === 'unsupported' && audio.src !== src

    if (refused !== null && !isOldNews) {
      onRefused(refused)
    }
  })
}

/** How long the reveal plays the clip at full volume before it sinks. */
const REVEAL_DUCK_AFTER_MS = 3_000

/** How long the clip takes to sink to the soundtrack's level: a fade, never a cut. */
const REVEAL_DUCK_RAMP_MS = 1_500

/**
 * The element is React state, which the compiler holds immutable inside the
 * hook: the effects change it through these instead of assigning to it.
 */
const setVolume = (audio: HTMLAudioElement, volume: number): void => {
  audio.volume = volume
}

const loadClip = (audio: HTMLAudioElement, url: string): void => {
  audio.src = url
  audio.load()
}

const moveTo = (audio: HTMLAudioElement, positionMs: number): void => {
  audio.currentTime = positionMs / 1_000
}

/**
 * Stops a deck the round on screen no longer plays and hands it back the
 * silence it was blessed on. A paused deck still holds its clip, and a
 * television that sounds one element at a time may resume the one it cut off:
 * what it would play then is an earlier round's track, under every round after.
 */
const emptyDeck = (deck: HTMLAudioElement): void => {
  deck.pause()

  if (!deck.src.startsWith('data:')) {
    loadClip(deck, SILENCE)
  }
}

/**
 * How long a blessing `play()` may go unanswered: silence starts at once, and
 * a play a television cut off for another element may never settle at all.
 */
const BLESSING_ANSWER_MS = 2_000

/**
 * Read off the element as well as the promise: Safari 16.6 left every
 * blessing `play()` of an evening unanswered, and silence played to its end
 * is a yes whatever the promise does. Only an end counts, never `playing`: a
 * television fires that for the first deck, then cuts it off for the second,
 * and the deck it cut off never reaches its end.
 */
const blessingOf = (deck: HTMLAudioElement): Promise<Blessing> =>
  new Promise((resolve) => {
    let unanswered = 0

    const settle = (blessing: Blessing): void => {
      window.clearTimeout(unanswered)
      deck.removeEventListener('ended', onPlayed)
      resolve(blessing)
    }
    const onPlayed = (): void => {
      settle({ outcome: 'played' })
    }

    unanswered = window.setTimeout(() => {
      settle(deck.ended ? { outcome: 'played' } : { outcome: 'unsettled' })
    }, BLESSING_ANSWER_MS)
    deck.addEventListener('ended', onPlayed)
    deck.play().then(onPlayed, (refused: unknown) => {
      settle({ name: nameOf(refused), outcome: 'refused' })
    })
  })

/**
 * Blesses each deck alone, the other paused: a television sounds one element
 * at a time. The press is behind this by then, which Chromium's sticky
 * activation allows. A second deck it still refuses leaves one deck doing
 * both jobs, the next clip loading over the last one's reveal, and so does a
 * first deck a press granted without its silence ever playing.
 */
const blessOneAfterTheOther = async ({
  decks: [first, second],
  wasPressed
}: {
  decks: Decks
  /** Whether the decks were first played inside a press. */
  wasPressed: boolean
}): Promise<
  { decks: Decks; kind: 'armed' } | { kind: 'refused'; refusal: ClipRefusal }
> => {
  const firstBlessing = await blessingOf(first)

  first.pause()

  if (firstBlessing.outcome !== 'played') {
    noteArmingRefusal([firstBlessing])

    const refusal = loneDeckRefusalFor({ blessing: firstBlessing, wasPressed })

    return refusal === null
      ? { decks: [first, first], kind: 'armed' }
      : { kind: 'refused', refusal }
  }

  const secondBlessing = await blessingOf(second)

  second.pause()

  return {
    decks:
      secondBlessing.outcome === 'played' ? [first, second] : [first, first],
    kind: 'armed'
  }
}

/** How often a sounding clip's position is looked at to tell it has stalled. */
const STALL_CHECK_MS = 1_000

/**
 * The two blessed elements a round's clip alternates between — the same one
 * twice on a television that would bless only one.
 */
type Decks = readonly [HTMLAudioElement, HTMLAudioElement]

/** A try the browser has not answered yet. */
type Arming = {
  /** `press` as soon as one lands, whoever began the try. */
  asked: ArmingAsked
  /** The decks while they are blessed together, `null` once one goes after the other. */
  together: Decks | null
}

/** A round's clip, on the deck it was loaded into. */
type LoadedClip = { deck: HTMLAudioElement; roundId: string; url: string }

const clipKeyOf = ({ roundId, url }: { roundId: string; url: string }) =>
  `${roundId} ${url}`

/** How long a sample sounds once it is heard, unless it is stopped sooner. */
export const SOUND_CHECK_MS = 5_000

/** How long a sample may load without moving before it is called stalled. */
const SOUND_CHECK_STALL_MS = 8_000

export type SoundCheck = {
  /**
   * Plays `url` through the element blessed when the check was armed, and
   * resolves as soon as the browser has said how it went: `heard` once it
   * moves — then it sounds for `SOUND_CHECK_MS` — or the fault it met. `null`
   * once stopped before that: somebody cut it, which is no news to say.
   */
  play: (url: string) => Promise<SoundCheckOutcome | null>
  stop: () => void
}

/**
 * Blesses an element for a sound check. On a screen with nobody at it, call it
 * from the frame: a tab that was clicked once may sound, and one that was not
 * comes back `blocked`. Anywhere else it MUST be called synchronously inside
 * the press, for the reason `SILENCE` gives.
 */
export const armSoundCheck = ({
  onEnded,
  volume
}: {
  /** Called once the sample stops sounding, cut or stopped. */
  onEnded: () => void
  /** 0 to 1, the room volume. */
  volume: number
}): SoundCheck => {
  const audio = new Audio(SILENCE)
  let cut: number | undefined
  let isStopped = false
  let settleAsStopped = (): void => {}

  audio.volume = volume

  const blessing = audio.play().then(
    () => null,
    (refused: unknown) => nameOf(refused)
  )

  const stop = (): void => {
    isStopped = true
    window.clearTimeout(cut)
    audio.pause()
    settleAsStopped()
    onEnded()
  }

  const outcomeOf = (url: string) =>
    new Promise<SoundCheckOutcome | null>((resolve) => {
      const settle = (outcome: SoundCheckOutcome | null): void => {
        window.clearTimeout(stalled)
        audio.removeEventListener('error', onError)
        audio.removeEventListener('timeupdate', onMoved)
        resolve(outcome)
      }
      const onError = (): void => {
        noteMediaError(audio.error?.code ?? null)
        settle('unreachable')
      }
      const onMoved = (): void => {
        if (audio.currentTime > 0) {
          settle('heard')
        }
      }
      const stalled = window.setTimeout(() => {
        settle('stalled')
      }, SOUND_CHECK_STALL_MS)

      settleAsStopped = () => {
        settle(null)
      }
      audio.addEventListener('error', onError)
      audio.addEventListener('timeupdate', onMoved)
      audio.pause()
      loadClip(audio, url)
      void audio.play().catch((refused: unknown) => {
        // A source that will not load rejects the play as well, and its
        // error event is the one that says which.
        if (nameOf(refused) === 'NotAllowedError') {
          settle('blocked')
        }
      })
    })

  return {
    play: async (url) => {
      const refused = await blessing

      if (isStopped) {
        return null
      }

      if (refused === 'NotAllowedError') {
        onEnded()

        return 'blocked'
      }

      const outcome = await outcomeOf(url)

      if (outcome === 'heard') {
        cut = window.setTimeout(stop, SOUND_CHECK_MS)
      } else if (outcome !== null) {
        stop()
      }

      return outcome
    },
    stop
  }
}

export type RoundAudio = {
  /**
   * Whether a press has blessed an element on this screen. `false` after a
   * reload, a restored tab or an address pasted into a console mid-round — the
   * three ways of arriving at a running clip with nothing able to play it.
   */
  canPlay: boolean
  /**
   * Why the round on screen's clip is not sounding here, and `null` while it
   * plays, while the browser still owes its answer to a try, or when this
   * screen is not the one meant to sound it. `blocked` is a screen nobody
   * armed — or whose arming was refused — through a round with a clip; the
   * other two are a clip an armed screen could not play.
   */
  fault: ClipFault | null
  /**
   * Why the last attempt to arm or to play was turned down, and `null` while
   * none has been. It is what stops the console offering an identical press
   * forever: the offer stays, because a policy can change between two of them,
   * but the screen says what happened the last time.
   */
  refusal: ClipRefusal | null
  /**
   * MUST be called synchronously inside a user gesture, or `unasked` on a page
   * an earlier press already let play. Called later — from the socket frame
   * that brings the track — it silently does nothing and no audio ever plays.
   */
  unlock: (asked: ArmingAsked) => void
}

/**
 * `press` is somebody asking for sound, whose refusal is said and reported;
 * `unasked` is a try nobody asked for, whose refusal says nothing and leaves
 * the press on offer.
 */
export type ArmingAsked = 'press' | 'unasked'

/** What the clip follows of a room's view, whoever's it is. */
type SoundedView = {
  isPaused: boolean
  phase: RoomPhase
  round: RoundView | null
  roundElapsedMs: number
}

export const useRoundAudio = ({
  audioUrl: previewUrl,
  backupUrl = null,
  clock,
  isSounding,
  joinsReveal,
  onClipEnded,
  view: roomView,
  volume
}: {
  /** Where the round's clip is loaded from, and `null` on a round without one. */
  audioUrl: string | null
  /** Where the same clip is loaded from once `audioUrl` would not sound. */
  backupUrl?: string | null
  clock: ClockEstimate | null
  /** Whether this screen plays the clip: the speaker, or one whose sound somebody turned on. */
  isSounding: boolean
  /**
   * Whether a screen turned on under a reveal plays the revealed clip, which
   * the press asked to hear. The speaker does not: the room heard it already.
   */
  joinsReveal: boolean
  /**
   * Told once a revealed clip has played out, and once more after each replay
   * does; `false` when the frame could not go, so the next render says it again.
   */
  onClipEnded: (roundId: string) => boolean
  /**
   * The room's view, sounding or not: a screen turned on mid-round has to
   * know when it last heard how far in the round was.
   */
  view: SoundedView | null
  /** 0 to 1. */
  volume: number
}): RoundAudio => {
  const view = isSounding ? roomView : null
  /**
   * Which deck holds which round's clip. Two decks so the last clip can go on
   * under its reveal and the countdown after it while the next one loads on
   * the other: one element would have to drop the music the room is still
   * listening to, or start the next clip late. Keyed on the URL as well: a
   * clip that would not load before its round is replaced on the same round.
   */
  const loadedRef = useRef<LoadedClip | null>(null)
  /** The clip this screen last loaded again after it would not sound. */
  const retriedRef = useRef<string | null>(null)
  /**
   * Whether clips load from `backupUrl`. Kept from one round to the next: a
   * network that blocks Deezer blocks every clip, and each would open on
   * seconds of silence.
   */
  const usesBackupRef = useRef(false)
  /** When the round's elapsed time was last heard, to tell where it is now. */
  const elapsedSeenAtRef = useRef(0)
  /**
   * The blessed decks are **state**, not a ref, and that is the whole of what
   * makes a mid-round press take: the effect below is what loads, seeks and
   * plays, and a ref changing re-runs nothing. It is also the honest dependency
   * — a boolean beside a ref says the same thing twice and only one of them is
   * in the list.
   */
  /**
   * The host's last word on the revealed clip that this screen has acted on.
   * A pause or a replay is a change to it, never its value: arriving at a
   * reveal already marked paused, there is nothing to pause.
   */
  const steeredRef = useRef<{
    playback: Pick<ClipPlayback, 'isPaused' | 'restarts'>
    roundId: string
  } | null>(null)
  /**
   * Whether the last run silenced the clip for a room the host paused. A
   * reveal only plays on a change of the host's word, so letting go of the
   * pause has to be that change.
   */
  const heldRef = useRef(false)
  /**
   * The try still being answered, `null` when there is none. A television
   * takes seconds to bless its decks one after the other, and a second press
   * meanwhile would bless a second pair: the clip then plays on from the
   * first, which no later round reaches to stop.
   */
  const armingRef = useRef<Arming | null>(null)
  const [isArming, setIsArming] = useState(false)
  const [decks, setDecks] = useState<Decks | null>(null)
  const [refusal, setRefusal] = useState<ClipRefusal | null>(null)
  const [clipFault, setClipFault] = useState<{
    cause: ClipFault
    clip: string
  } | null>(null)

  // `useCallback` for the one reason that survives the compiler: it is a
  // dependency of the effect below, and a fresh identity there would tear the
  // clip down and start it again on every render.
  const disarm = useCallback((refused: ClipRefusal): void => {
    loadedRef.current = null
    setDecks(null)
    setRefusal(refused)
  }, [])

  const loadRoundClip = useEffectEvent(
    (deck: HTMLAudioElement, url: string): void => {
      loadClip(deck, usesBackupRef.current ? (backupUrl ?? url) : url)
    }
  )

  // Every pong moves the clock estimate, and a dependency on it would re-arm
  // the clip — restarting a running one — several times a second.
  const millisecondsUntilStart = useEffectEvent((target: number): number =>
    millisecondsUntil(clock, target, nowMs())
  )

  // On the way out, and on the way to a disarmed screen: an element nobody is
  // going to reach again must not go on sounding, nor keep a clip to sound.
  useEffect(
    () => () => {
      for (const deck of decks ?? []) {
        emptyDeck(deck)
      }
    },
    [decks]
  )

  const phase = view?.phase ?? null
  const round = view?.round ?? null
  const blindtest = blindtestContent(view?.round)
  const isPaused = blindtest?.playback.isPaused ?? false
  const restarts = blindtest?.playback.restarts ?? 0
  const hasEnded = blindtest?.playback.hasEnded ?? false
  const startsAt = round?.startsAt ?? null
  const roundId = round?.id ?? null
  const elapsedMs = view?.roundElapsedMs ?? 0
  const isRoomPaused = view?.isPaused ?? false
  const clip = blindtest?.clip ?? WHOLE_CLIP
  const clipStartMs = clip.startMs
  const clipWindowMs = clip.windowMs
  const currentClip =
    roundId === null || previewUrl === null
      ? null
      : clipKeyOf({ roundId, url: previewUrl })

  const isRevealed = phase === 'revealed'
  const [duckedRoundId, setDuckedRoundId] = useState<string | null>(null)

  // The clip lands the answer, then gives the table back its conversation:
  // a few seconds into the reveal it sinks to the soundtrack's level. A replay
  // is the host asking to hear it again, so it plays on at full volume.
  useEffect(() => {
    if (!isRevealed || roundId === null || restarts > 0) {
      return
    }

    const timer = setTimeout(() => {
      setDuckedRoundId(roundId)
    }, REVEAL_DUCK_AFTER_MS)

    return () => {
      clearTimeout(timer)
    }
  }, [isRevealed, roundId, restarts])

  const isDucked = isRevealed && restarts === 0 && duckedRoundId === roundId

  useEffect(() => {
    const ramped = decks ?? []
    const target = isDucked ? volume * MUSIC_SHARE : volume

    if (!isDucked) {
      for (const deck of ramped) {
        setVolume(deck, target)
      }

      return
    }

    const from = ramped.map((deck) => deck.volume)
    let startedAt: number | null = null
    let frame = 0

    const step = (time: number): void => {
      startedAt ??= time

      const progress = Math.min(1, (time - startedAt) / REVEAL_DUCK_RAMP_MS)

      ramped.forEach((deck, index) => {
        const start = from[index] ?? target

        setVolume(deck, start + (target - start) * progress)
      })

      if (progress < 1) {
        frame = requestAnimationFrame(step)
      }
    }

    frame = requestAnimationFrame(step)

    return () => {
      cancelAnimationFrame(frame)
    }
  }, [decks, volume, isDucked])

  /** The revealed clip, and the replay of it, whose end the room has heard. */
  const endSaidRef = useRef<string | null>(null)

  const sayClipEnded = useEffectEvent((): void => {
    const loaded = loadedRef.current

    if (
      !isRevealed ||
      roundId === null ||
      loaded?.roundId !== roundId ||
      !loaded.deck.ended
    ) {
      return
    }

    const said = `${roundId}:${restarts}`

    if (endSaidRef.current !== said && onClipEnded(roundId)) {
      endSaidRef.current = said
    }
  })

  useEffect(() => {
    if (decks === null) {
      return
    }

    const onEnded = (): void => {
      sayClipEnded()
    }

    for (const deck of decks) {
      deck.addEventListener('ended', onEnded)
    }

    return () => {
      for (const deck of decks) {
        deck.removeEventListener('ended', onEnded)
      }
    }
  }, [decks])

  // A flash past its window is silent on purpose, and a clip that does not
  // move then is neither stalled nor worth loading again.
  const isWindowOpenNow = useEffectEvent((): boolean =>
    isClipWindowOpen({
      elapsedMs: elapsedMs + nowMs() - elapsedSeenAtRef.current,
      span: { startMs: clipStartMs, windowMs: clipWindowMs }
    })
  )

  const isSilentOnPurpose = useEffectEvent(
    (deck: HTMLAudioElement): boolean =>
      clipWindowMs !== null && (deck.paused || !isWindowOpenNow())
  )

  // Reloads only the element, never the page: the press that armed it would
  // be lost with a reload, and the screen would have nothing to show for it.
  const failClip = useEffectEvent(
    (cause: ClipFault, loaded: LoadedClip): void => {
      const clip = clipKeyOf(loaded)

      if (clipFault?.clip === clip) {
        return
      }

      if (
        clipRecoveryFor({ clip, retriedClip: retriedRef.current }) === 'report'
      ) {
        setClipFault({ cause, clip })

        return
      }

      retriedRef.current = clip
      usesBackupRef.current = !usesBackupRef.current
      loadRoundClip(loaded.deck, loaded.url)

      // A countdown's clip is started by its own schedule, which still holds.
      if (
        phase !== 'playing' ||
        isRoomPaused ||
        loadedRef.current !== loaded ||
        !isWindowOpenNow()
      ) {
        return
      }

      moveTo(
        loaded.deck,
        clipStartMs + elapsedMs + nowMs() - elapsedSeenAtRef.current
      )
      play(loaded.deck, (refused) => {
        if (refused === 'unsupported') {
          setClipFault({ cause, clip })
        } else {
          disarm(refused)
        }
      })
    }
  )

  // An element that cannot fetch its file says so here, often before `play()`
  // is even called — a countdown is long enough for a refused URL to fail.
  useEffect(() => {
    if (decks === null) {
      return
    }

    const onError = (event: Event): void => {
      const loaded = loadedRef.current

      // An emptied deck holds silence, which a browser may fail to read: no
      // news of the clip, and loading that one again would play an old round.
      if (
        loaded !== null &&
        event.target === loaded.deck &&
        !loaded.deck.src.startsWith('data:')
      ) {
        noteMediaError(loaded.deck.error?.code ?? null)
        failClip('unreachable', loaded)
      }
    }

    for (const deck of decks) {
      deck.addEventListener('error', onError)
    }

    return () => {
      for (const deck of decks) {
        deck.removeEventListener('error', onError)
      }
    }
  }, [decks])

  // `play()` resolving says nothing about sound: a clip can be "playing" on a
  // second that never moves while it waits for bytes that never come. Its
  // position moving is the one thing that proves it plays.
  useEffect(() => {
    if (
      decks === null ||
      phase !== 'playing' ||
      isRoomPaused ||
      currentClip === null
    ) {
      return
    }

    let position = Number.NaN
    let stillSinceMs = nowMs()

    const timer = window.setInterval(() => {
      const loaded = loadedRef.current

      if (loaded === null || clipKeyOf(loaded) !== currentClip) {
        return
      }

      const now = nowMs()

      if (isSilentOnPurpose(loaded.deck)) {
        stillSinceMs = now

        return
      }

      if (loaded.deck.currentTime !== position) {
        const hasMoved = !Number.isNaN(position)

        position = loaded.deck.currentTime
        stillSinceMs = now

        if (hasMoved) {
          setClipFault((fault) => (fault?.clip === currentClip ? null : fault))
        }

        return
      }

      if (
        isClipStalled({ hasEnded: loaded.deck.ended, nowMs: now, stillSinceMs })
      ) {
        stillSinceMs = now
        failClip('stalled', loaded)
      }
    }, STALL_CHECK_MS)

    return () => {
      window.clearInterval(timer)
    }
  }, [currentClip, decks, isRoomPaused, phase])

  const heardElapsedMs = roomView?.roundElapsedMs ?? 0
  const heardPhase = roomView?.phase ?? null
  const heardRoundId = roomView?.round?.id ?? null
  const isHeardPaused = roomView?.isPaused ?? false

  // Stamped as the room says it, never as the clip is acted on: a sound turned
  // on ten seconds into a round started its clip from the top.
  useEffect(() => {
    elapsedSeenAtRef.current = nowMs()
  }, [heardElapsedMs, heardPhase, heardRoundId, isHeardPaused])

  useEffect(() => {
    if (decks === null) {
      return
    }

    // Refused on a clip this element was already allowed to play silence on,
    // `NotSupportedError` is the file — a refused or expired URL, a dropped
    // connection — and never this screen, which stays armed for the next one.
    const refuse = (refused: ClipRefusal): void => {
      const loaded = loadedRef.current

      if (refused === 'unsupported' && loaded !== null) {
        failClip('unreachable', loaded)
      } else {
        disarm(refused)
      }
    }

    if (phase === 'lobby' || phase === 'finished') {
      loadedRef.current = null

      for (const deck of decks) {
        emptyDeck(deck)
      }

      return
    }

    // Every clock stops with the room, the clip first; it picks up from
    // `roundElapsedMs` below once the room is let go.
    if (isRoomPaused) {
      heldRef.current = true

      for (const deck of decks) {
        deck.pause()
      }

      return
    }

    const wasHeld = heldRef.current

    heldRef.current = false

    // The reveal is not silence: the clip goes on under the answer, which is
    // most of what makes the answer land — until the host pauses or replays it.
    if (phase === 'revealed') {
      const loaded = loadedRef.current
      const steered = steeredRef.current
      const playback = { isPaused, restarts }

      steeredRef.current = roundId === null ? null : { playback, roundId }

      if (
        joinsReveal &&
        loaded === null &&
        previewUrl !== null &&
        roundId !== null
      ) {
        const [deck] = decks

        loadedRef.current = { deck, roundId, url: previewUrl }
        loadRoundClip(deck, previewUrl)
        moveTo(deck, clipStartMs)

        if (!isPaused && !hasEnded) {
          play(deck, refuse)
        }

        return
      }

      if (loaded === null || loaded.roundId !== roundId) {
        return
      }

      // A flash fell silent after its window: the reveal is where the rest of
      // the track is heard.
      if (steered?.roundId !== roundId) {
        if (clipWindowMs !== null && !isPaused) {
          play(loaded.deck, refuse)
        }

        return
      }

      if (wasHeld && !isPaused) {
        play(loaded.deck, refuse)

        return
      }

      if (restarts !== steered.playback.restarts) {
        moveTo(loaded.deck, clipStartMs)
        play(loaded.deck, refuse)
      } else if (isPaused !== steered.playback.isPaused) {
        if (isPaused) {
          loaded.deck.pause()
        } else {
          // A clip that ran out picks up where the round's clip began, as a
          // replay does, rather than from the top of the preview.
          if (loaded.deck.ended) {
            moveTo(loaded.deck, clipStartMs)
          }

          play(loaded.deck, refuse)
        }
      }

      return
    }

    // Past its reveal, a round's clip has had its moment: the next countdown,
    // or a game with no clip at all, must not play under it. Emptied here,
    // before the next clip loads, and never while one sounds: a television
    // may cut the deck that plays for the one that loads.
    for (const deck of decks) {
      if (
        deck !== loadedRef.current?.deck ||
        loadedRef.current.roundId !== roundId
      ) {
        emptyDeck(deck)
      }
    }

    // Turned off mid-round: the deck was emptied above, and the same round
    // turned on again has to load it afresh.
    if (roundId === null) {
      loadedRef.current = null
    }

    if (phase === 'buzzed') {
      loadedRef.current?.deck.pause()

      return
    }

    if (previewUrl === null || roundId === null) {
      return
    }

    const previous = loadedRef.current

    if (previous?.roundId !== roundId) {
      const spare = previous?.deck === decks[0] ? decks[1] : decks[0]

      loadedRef.current = { deck: spare, roundId, url: previewUrl }
      loadRoundClip(spare, previewUrl)
    } else if (previous.url !== previewUrl) {
      loadedRef.current = { ...previous, url: previewUrl }
      loadRoundClip(previous.deck, previewUrl)
    }

    const deck = loadedRef.current?.deck ?? decks[0]
    // None on a screen holding one deck: pausing it would cut the clip it plays.
    const other = decks.find((each) => each !== deck) ?? null

    if (phase === 'playing') {
      const elapsedNowMs = elapsedMs + nowMs() - elapsedSeenAtRef.current

      other?.pause()

      // One hearing: a reload, a resumed pause or a wrong buzz past the
      // window hears nothing more of it, and the reveal picks the track up
      // where the flash stopped rather than from the top of the preview.
      if (
        clipWindowMs !== null &&
        !isClipWindowOpen({
          elapsedMs: elapsedNowMs,
          span: { startMs: clipStartMs, windowMs: clipWindowMs }
        })
      ) {
        deck.pause()

        const flashEndMs = clipStartMs + clipWindowMs

        if (deck.currentTime * 1_000 < flashEndMs) {
          moveTo(deck, flashEndMs)
        }

        return
      }

      // Either the clip was paused by a buzz, or this host just reloaded into a
      // round already running — `roundElapsedMs` is what tells the two apart.
      const seekTo = seekTargetMs({
        elapsedMs: elapsedNowMs,
        playedMs: deck.currentTime * 1_000,
        startMs: clipStartMs
      })

      if (seekTo !== null) {
        moveTo(deck, seekTo)
      }

      play(deck, refuse)

      return
    }

    if (startsAt === null) {
      return
    }

    moveTo(deck, clipStartMs)

    let frame = 0

    const startWhenDue = (): void => {
      if (millisecondsUntilStart(startsAt) <= 0) {
        other?.pause()
        play(deck, refuse)

        return
      }

      frame = requestAnimationFrame(startWhenDue)
    }

    const timer = window.setTimeout(
      startWhenDue,
      Math.max(0, millisecondsUntilStart(startsAt) - SPIN_LEAD_MS)
    )

    return () => {
      window.clearTimeout(timer)
      cancelAnimationFrame(frame)
    }
    // The decks are a dependency because arming happens *during* a round now:
    // a console that reloaded mid-clip presses once, and this has to run again
    // or the decks sit blessed and silent until the next round opens.
  }, [
    clipStartMs,
    clipWindowMs,
    decks,
    disarm,
    elapsedMs,
    hasEnded,
    isPaused,
    isRoomPaused,
    joinsReveal,
    phase,
    previewUrl,
    restarts,
    roundId,
    startsAt
  ])

  // Every render as well as every end: a reveal that lands after the clip ran
  // out has no `ended` left to hear. After the effect above, which a replay
  // has to rewind first, or the replay reads as the end it is undoing.
  useEffect(() => {
    sayClipEnded()
  })

  // A flash closes on the deck's own position, so a clip that started late or
  // waited on its first bytes still sounds for the whole window. A frame is
  // the precise clock, and `timeupdate` the one a hidden tab still keeps.
  useEffect(() => {
    if (
      decks === null ||
      clipWindowMs === null ||
      (phase !== 'countdown' && phase !== 'playing')
    ) {
      return
    }

    const span = { startMs: clipStartMs, windowMs: clipWindowMs }
    let frame = 0

    const closeOncePlayed = (): void => {
      const loaded = loadedRef.current

      if (
        loaded !== null &&
        loaded.roundId === roundId &&
        !loaded.deck.paused &&
        hasPlayedClipWindow({ playedMs: loaded.deck.currentTime * 1_000, span })
      ) {
        loaded.deck.pause()
      }
    }

    const onFrame = (): void => {
      closeOncePlayed()
      frame = requestAnimationFrame(onFrame)
    }

    frame = requestAnimationFrame(onFrame)

    for (const deck of decks) {
      deck.addEventListener('timeupdate', closeOncePlayed)
    }

    return () => {
      cancelAnimationFrame(frame)

      for (const deck of decks) {
        deck.removeEventListener('timeupdate', closeOncePlayed)
      }
    }
  }, [clipStartMs, clipWindowMs, decks, phase, roundId])

  const isUnarmed = isClipUnheard({
    canPlay: decks !== null,
    hasClip: previewUrl !== null,
    isArming,
    phase
  })

  return {
    canPlay: decks !== null,
    fault: isUnarmed
      ? 'blocked'
      : clipFault !== null && clipFault.clip === currentClip
        ? clipFault.cause
        : null,
    refusal,
    unlock: (asked) => {
      if (decks !== null) {
        return
      }

      const running = armingRef.current

      if (running !== null) {
        // A press landing on a try nobody asked for is the gesture Safari was
        // holding that try for: it takes the try over, on the same decks.
        if (asked === 'press' && running.asked === 'unasked') {
          running.asked = 'press'

          for (const deck of running.together ?? []) {
            void deck.play().catch(() => null)
          }
        }

        return
      }

      const blessed: Decks = [new Audio(SILENCE), new Audio(SILENCE)]

      for (const deck of blessed) {
        deck.preload = 'auto'
        deck.volume = volume
      }

      const arming: Arming = { asked, together: blessed }

      armingRef.current = arming
      setIsArming(true)

      // Both are played inside the press: iOS blesses an element only from
      // the gesture itself, and a deck tried after an `await` stays mute there.
      // Kept only once the browser has actually let them play — storing them
      // either way made a refused first press permanent.
      void Promise.all(blessed.map(blessingOf))
        .then(async (blessings) => {
          arming.together = null

          for (const deck of blessed) {
            deck.pause()
          }

          const outcome = armingOutcomeOf(blessings)
          // Outside a press, a play left unanswered may be one Safari holds
          // until somebody touches the page: only a press makes it a yes.
          const isAnsweredByNobody = blessings.every(
            (blessing) => blessing.outcome === 'unsettled'
          )

          if (
            arming.asked === 'unasked' &&
            (outcome.kind === 'refused' || isAnsweredByNobody)
          ) {
            return
          }

          noteArmingRefusal(blessings)

          switch (outcome.kind) {
            case 'armed':
              setDecks(blessed)
              setRefusal(null)

              return
            case 'refused':
              setRefusal(outcome.refusal)

              return
            case 'oneAfterTheOther': {
              const decksOneByOne = await blessOneAfterTheOther({
                decks: blessed,
                wasPressed: arming.asked === 'press'
              })

              if (decksOneByOne.kind === 'refused') {
                if (arming.asked === 'press') {
                  setRefusal(decksOneByOne.refusal)
                }
              } else {
                setDecks(decksOneByOne.decks)
                setRefusal(null)
              }

              return
            }
            default:
              return outcome satisfies never
          }
        })
        .finally(() => {
          armingRef.current = null
          setIsArming(false)
        })
    }
  }
}
