import { useEffect, useEffectEvent } from 'react'

import type { RoomCode } from '@melee/protocol/identifiers'
import type { PlayerRoomView } from '@melee/protocol/room'
import { API_ROUTES, fillRoute } from '@melee/protocol/routes'

import type { ClockEstimate } from '@melee/core/time/clock-sync'

import { type ClipOfferState, useClipNotice } from '@/features/host/clip-offer'
import { type ArmingAsked, useRoundAudio } from '@/features/host/round-audio'
import { blindtestContent } from '@/helpers/round-content'
import { hasPageBeenPressed, onEveryPress } from '@/infrastructure/browser'
import { useAmbientMusic } from '@/presentation/audio/ambient-music'
import { audibleVolume } from '@/presentation/audio/audible-volume'
import { useBuzzCue } from '@/presentation/audio/buzz-cue'
import { unlockCues } from '@/presentation/audio/cue-audio'
import { useOfferOwnSound } from '@/presentation/audio/own-sound'
import { useOwnSoundChoice } from '@/presentation/audio/own-sound-choice'
import { useTimerCue } from '@/presentation/audio/timer-cue'
import { useVolume } from '@/presentation/audio/volume-provider'

/**
 * Everything the room's speaker plays, on a player's own screen once they ask
 * for it, or from the start when the host has every screen sound. The clip comes from the room's route rather than from Deezer, whose
 * address names the track, and nothing is asked for while the sound is off.
 * This screen speaks for nobody: a clip that ends or fails here is not told
 * to the room.
 */
export const usePlayerSound = ({
  clock,
  roomCode,
  view
}: {
  clock: ClockEstimate | null
  roomCode: RoomCode
  view: PlayerRoomView | null
}): void => {
  const { choose, isOn } = useOwnSoundChoice({
    role: 'player',
    roomCode,
    soundsEverywhere: view?.soundsEverywhere === true
  })
  const volume = audibleVolume(useVolume().volume)
  const heard = isOn ? view : null
  const clipId = blindtestContent(heard?.round)?.clipId ?? null
  const { canPlay, fault, refusal, unlock } = useRoundAudio({
    audioUrl:
      clipId === null
        ? null
        : fillRoute(API_ROUTES.roomClip, { clipId, code: roomCode }),
    clock,
    isSounding: isOn,
    joinsReveal: true,
    onClipEnded: () => true,
    view,
    volume
  })

  useBuzzCue({
    buzzedAt: heard?.round?.activeBuzz?.atServerTime ?? null,
    volume
  })
  useTimerCue({ clock, view: heard, volume })
  useAmbientMusic({ isTestingSound: false, view: heard, volume })

  const arm = (asked: ArmingAsked): void => {
    unlock(asked)
    unlockCues()
  }

  useOfferOwnSound(
    view === null
      ? null
      : {
          hasVolume: true,
          isMissed:
            !(isOn && canPlay) &&
            view.phase !== 'lobby' &&
            view.phase !== 'finished' &&
            blindtestContent(view.round) !== null,
          isPlaying: isOn && canPlay,
          play: (isPlaying) => {
            choose(isPlaying)

            if (isPlaying) {
              arm('press')
            }
          }
        }
  )

  // A choice kept through a reload finds the browser asking for a press
  // again: the first one anywhere on the page is enough.
  const armOnArrival = useEffectEvent(() => {
    if (hasPageBeenPressed()) {
      arm('unasked')
    }
  })
  const armOnAnyPress = useEffectEvent(() => {
    arm('press')
  })
  const isWaitingForAPress = isOn && !canPlay

  useEffect(() => {
    if (!isWaitingForAPress) {
      return
    }

    armOnArrival()

    return onEveryPress(armOnAnyPress)
  }, [isWaitingForAPress])

  useClipNotice({
    canPlay,
    offer: isOn ? noticeOf({ fault, hasRefused: refusal !== null }) : null,
    onUnlockAudio: () => {
      arm('press')
    },
    refusal
  })
}

/** An unarmed screen says so only once a press has failed: until then the icon in the corner asks for it. */
const noticeOf = ({
  fault,
  hasRefused
}: {
  fault: ReturnType<typeof useRoundAudio>['fault']
  hasRefused: boolean
}): ClipOfferState | null => {
  if (fault === 'blocked') {
    return hasRefused ? { kind: 'silent' } : null
  }

  return fault === null ? null : { fault, kind: 'fault' }
}
