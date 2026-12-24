import { describe, expect, it } from 'vitest'

import type { RoundView } from '@melee/protocol/room'

import { MUSIC_SCENES, THINKING_SCENES, timerSceneOf } from './timer-scene'

const clip: RoundView['content'] = {
  asksForAFilm: false,
  choices: [],
  clip: { startMs: 0, windowMs: null },
  clipId: 'clip-1',
  kind: 'blindtest',
  playback: { hasEnded: false, isPaused: false, restarts: 0 },
  revealedTrack: null
}

const scenesOver = ({
  content,
  rounds
}: {
  content: RoundView['content']
  rounds: number
}) =>
  Array.from({ length: rounds }, (_, index) =>
    timerSceneOf({ roomCode: 'KWRH', round: { content, index } })
  )

describe('the scene under the round clock', () => {
  it('[timer-scene] shows every dance before one comes back', () => {
    const scenes = scenesOver({ content: clip, rounds: MUSIC_SCENES.length })

    expect(scenes.toSorted()).toEqual(MUSIC_SCENES.toSorted())
  })

  it('[timer-scene] dances to nothing where no clip plays', () => {
    const scenes = scenesOver({
      content: { kind: 'buzzer' },
      rounds: THINKING_SCENES.length
    })

    expect(scenes.toSorted()).toEqual(THINKING_SCENES.toSorted())
  })
})
