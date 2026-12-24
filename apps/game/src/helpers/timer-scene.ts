import type { RoundView } from '@melee/protocol/room'

/** Danced while a clip plays, so only a round with music draws one. */
export const MUSIC_SCENES = [
  'dance-floor',
  'turntables',
  'conga',
  'boombox',
  'choir'
] as const

/** Played while the table thinks. */
export const THINKING_SCENES = [
  'juggler',
  'rope',
  'shapes',
  'ball',
  'seesaw',
  'cradle'
] as const

export type TimerScene =
  | (typeof MUSIC_SCENES)[number]
  | (typeof THINKING_SCENES)[number]

/**
 * The scene a round's clock runs under: the next of its kind at each round, so
 * a table sees every one before any comes back, starting where its room code
 * says so two evenings do not open on the same.
 */
export const timerSceneOf = ({
  roomCode,
  round
}: {
  roomCode: string
  round: Pick<RoundView, 'content' | 'index'>
}): TimerScene => {
  const scenes =
    round.content.kind === 'blindtest' ? MUSIC_SCENES : THINKING_SCENES
  const start = [...roomCode].reduce(
    (sum, letter) => sum + letter.charCodeAt(0),
    0
  )

  return scenes[(start + round.index) % scenes.length] ?? scenes[0]
}
