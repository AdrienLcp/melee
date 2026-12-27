import { describe, expect, it } from 'vite-plus/test'

import type { GameKind } from '@melee/protocol/game'
import { READY_HOLD_MS } from '@melee/protocol/room'

import { drawPlayableNumbers } from '@melee/core/makenumber/playable-draw'
import { generateHostToken } from '@melee/core/room/host-token'
import { COUNT_IN_LEAD_MS, RULE_COUNTDOWN_MS } from '@melee/core/time/count-in'

import { newRoom } from '@/domain/room/new-room'
import type { Round } from '@/domain/room/room'
import { joinAsPlayer } from '@/domain/room/room-service'

import {
  MAKE_NUMBER_IN_FLIGHT_GRACE_MS,
  makeNumberContent
} from './make-number-round'
import {
  advanceDueAt,
  closeRound,
  controlClip,
  elapsedRoundMs,
  flipsAtOf,
  holdRoundClock,
  markClipEnded,
  openRound,
  pauseRound,
  registerLean,
  remainingRoundMs,
  resumeRoundClock,
  roundCountdownMs,
  revealRound,
  settleReadyHold,
  startRoundClock,
  TRACK_DRAW_LEAD_MS
} from './round-service'
import { hidesAtOf } from './swatch-round'

const OPENED_AT = 1_000_000
const COUNTDOWN_MS = 3_000
/** The countdown phase: the room's count and the silent beat before it. */
const COUNT_IN_MS = COUNTDOWN_MS + COUNT_IN_LEAD_MS
/** The same on a game's first round, counted in long enough to read its rule. */
const FIRST_COUNT_IN_MS = RULE_COUNTDOWN_MS + COUNT_IN_LEAD_MS
const HOLD_MS = 8_000
const REVEALED_AT = OPENED_AT + 20_000

const revealedRoom = ({
  game,
  roundCount
}: {
  game: Extract<GameKind, 'blindtest' | 'buzzer'>
  roundCount: number | null
}) => {
  const room = newRoom({
    code: 'ABCD',
    games: [game],
    hostTokenDigest: generateHostToken(),
    locale: 'fr',
    now: OPENED_AT
  })

  room.settings.countdownMs = COUNTDOWN_MS
  room.settings.autoAdvanceMs = HOLD_MS
  room.settings.roundCount = roundCount

  openRound({
    content:
      game === 'buzzer'
        ? { kind: 'buzzer' }
        : {
            choices: [],
            clip: { startMs: 0, windowMs: null },
            clipId: 'clip-1',
            correctChoiceIndex: null,
            kind: 'blindtest',
            playback: { hasEnded: false, isPaused: false, restarts: 0 },
            track: {
              artist: 'Daft Punk',
              coverUrl: null,
              film: null,
              id: '1',
              previewUrl: 'https://cdnt-preview.dzcdn.net/1.mp3',
              title: 'Around the World'
            }
          },
    id: 'round-1',
    now: OPENED_AT,
    room
  })
  revealRound(room, REVEALED_AT)

  return room
}

describe('advanceDueAt', () => {
  it('[hold] wakes a blind test a countdown and a track draw before its next clip', () => {
    const room = revealedRoom({ game: 'blindtest', roundCount: 10 })

    expect(advanceDueAt(room)).toBe(
      REVEALED_AT + HOLD_MS - COUNT_IN_MS - TRACK_DRAW_LEAD_MS
    )
  })

  it('[hold] wakes a game with nothing to draw a countdown before its next start, and no earlier', () => {
    const room = revealedRoom({ game: 'buzzer', roundCount: 10 })

    expect(advanceDueAt(room)).toBe(REVEALED_AT + HOLD_MS - COUNT_IN_MS)
  })

  it('[hold] ends the final round when the hold itself runs out', () => {
    const room = revealedRoom({ game: 'blindtest', roundCount: 1 })

    expect(advanceDueAt(room)).toBe(REVEALED_AT + HOLD_MS)
  })

  it('[hold] never treats a room with no round count as on its final round', () => {
    const room = revealedRoom({ game: 'blindtest', roundCount: null })

    expect(advanceDueAt(room)).toBe(
      REVEALED_AT + HOLD_MS - COUNT_IN_MS - TRACK_DRAW_LEAD_MS
    )
  })

  it('[hold] asks for nothing when the reveal waits for the host', () => {
    const room = revealedRoom({ game: 'blindtest', roundCount: 10 })

    if (room.round !== null) {
      room.round.advancesAt = null
    }

    expect(advanceDueAt(room)).toBeNull()
  })
})

describe('controlClip', () => {
  const playbackOf = (room: ReturnType<typeof revealedRoom>) =>
    room.round?.content.kind === 'blindtest'
      ? room.round.content.playback
      : null

  it('[clip] pauses, resumes and replays the clip under a reveal', () => {
    const room = revealedRoom({ game: 'blindtest', roundCount: 10 })
    const steer = (action: 'pause' | 'restart' | 'resume') =>
      controlClip({ action, now: REVEALED_AT, room, roundId: 'round-1' })

    steer('pause')
    expect(playbackOf(room)).toEqual({
      hasEnded: false,
      isPaused: true,
      restarts: 0
    })

    steer('resume')
    expect(playbackOf(room)).toEqual({
      hasEnded: false,
      isPaused: false,
      restarts: 0
    })

    steer('pause')
    steer('restart')
    expect(playbackOf(room)).toEqual({
      hasEnded: false,
      isPaused: false,
      restarts: 1
    })
  })

  it('[clip] holds the reveal for the host once they replay the clip', () => {
    const room = revealedRoom({ game: 'blindtest', roundCount: 10 })

    controlClip({
      action: 'restart',
      now: REVEALED_AT,
      room,
      roundId: 'round-1'
    })

    expect(room.round?.advancesAt).toBeNull()
    expect(advanceDueAt(room)).toBeNull()
  })

  it('[clip] lets a table ready over a paused clip open the next round', () => {
    const room = revealedRoom({ game: 'blindtest', roundCount: 10 })

    joinAsPlayer({
      askedPiece: null,
      newPlayerId: 'player-zoe',
      nickname: 'Zoe',
      now: OPENED_AT,
      room,
      sessionId: 'session-zoe'
    })
    controlClip({ action: 'pause', now: REVEALED_AT, room, roundId: 'round-1' })
    controlClip({
      action: 'resume',
      now: REVEALED_AT,
      room,
      roundId: 'round-1'
    })
    controlClip({ action: 'pause', now: REVEALED_AT, room, roundId: 'round-1' })

    for (const seat of room.players.values()) {
      seat.isReady = true
    }

    settleReadyHold({ isHostConnected: true, now: REVEALED_AT, room })

    expect(room.round?.isReadyHold).toBe(true)
    expect(room.round?.advancesAt).toBe(REVEALED_AT + READY_HOLD_MS)
  })

  it('[clip] offers a clip that ran out a replay alone', () => {
    const room = revealedRoom({ game: 'blindtest', roundCount: 10 })
    const ended = () =>
      markClipEnded({ now: REVEALED_AT, room, roundId: 'round-1' })

    expect(ended()).toBe(true)
    expect(ended()).toBe(false)

    controlClip({ action: 'pause', now: REVEALED_AT, room, roundId: 'round-1' })
    expect(playbackOf(room)).toEqual({
      hasEnded: true,
      isPaused: false,
      restarts: 0
    })

    controlClip({
      action: 'restart',
      now: REVEALED_AT,
      room,
      roundId: 'round-1'
    })
    expect(playbackOf(room)).toEqual({
      hasEnded: false,
      isPaused: false,
      restarts: 1
    })
  })

  it('[clip] takes no end from a round still running', () => {
    const room = revealedRoom({ game: 'blindtest', roundCount: 10 })

    if (room.round !== null) {
      room.round.revealed = false
    }

    expect(markClipEnded({ now: REVEALED_AT, room, roundId: 'round-1' })).toBe(
      false
    )
  })

  it('[clip] leaves the clip of a round still running to the round', () => {
    const room = revealedRoom({ game: 'blindtest', roundCount: 10 })

    if (room.round !== null) {
      room.round.revealed = false
    }

    const steered = controlClip({
      action: 'pause',
      now: REVEALED_AT,
      room,
      roundId: 'round-1'
    })

    expect(steered).toEqual({ error: 'wrong_phase', status: 'failure' })
    expect(playbackOf(room)).toEqual({
      hasEnded: false,
      isPaused: false,
      restarts: 0
    })
  })
})

describe('openRound', () => {
  const countingRoom = (countdownMs: number) => {
    const room = newRoom({
      code: 'ABCD',
      games: ['buzzer'],
      hostTokenDigest: generateHostToken(),
      locale: 'fr',
      now: OPENED_AT
    })

    room.settings.countdownMs = countdownMs
    openRound({
      content: { kind: 'buzzer' },
      id: 'round-1',
      now: OPENED_AT,
      room
    })

    return room
  }

  const SECOND_AT = OPENED_AT + 60_000

  const openedAgain = () => {
    const room = countingRoom(COUNTDOWN_MS)

    openRound({
      content: { kind: 'buzzer' },
      id: 'round-2',
      now: SECOND_AT,
      room
    })

    return room
  }

  it('[clock] counts a game in long enough to read its rule the first time, a silent beat before its first second', () => {
    const room = countingRoom(COUNTDOWN_MS)

    expect(room.round?.startsAt).toBe(OPENED_AT + FIRST_COUNT_IN_MS)
    expect(roundCountdownMs(room)).toBe(RULE_COUNTDOWN_MS)
  })

  it('[clock] counts the same game in on the room’s own count from then on', () => {
    const room = openedAgain()

    expect(room.round?.startsAt).toBe(SECOND_AT + COUNT_IN_MS)
    expect(roundCountdownMs(room)).toBe(COUNTDOWN_MS)
  })

  it('[clock] restarts a held count at the length it opened on', () => {
    const room = countingRoom(COUNTDOWN_MS)

    resumeRoundClock(room, SECOND_AT)

    expect(room.round?.startsAt).toBe(SECOND_AT + FIRST_COUNT_IN_MS)
  })

  it('[clock] gives a count under a second, which strikes no 3, 2, 1, no beat', () => {
    expect(countingRoom(400).round?.startsAt).toBe(OPENED_AT + 400)
  })
})

describe('resumeRoundClock', () => {
  const PLAYING_AT = OPENED_AT + FIRST_COUNT_IN_MS
  const RESTARTED_AFTER_MS = 22_000

  const playingRoom = () => {
    const room = newRoom({
      code: 'ABCD',
      games: ['buzzer'],
      hostTokenDigest: generateHostToken(),
      locale: 'fr',
      now: OPENED_AT
    })

    room.settings.countdownMs = COUNTDOWN_MS
    openRound({
      content: { kind: 'buzzer' },
      id: 'round-1',
      now: OPENED_AT,
      room
    })
    startRoundClock({ now: PLAYING_AT, room, roundId: 'round-1' })

    return room
  }

  it('[clock] keeps the time a round ran when its host comes back to a clock nobody held', () => {
    const room = playingRoom()
    const backAt = PLAYING_AT + RESTARTED_AFTER_MS

    resumeRoundClock(room, backAt)

    expect(room.round && elapsedRoundMs(room.round, backAt)).toBe(
      RESTARTED_AFTER_MS
    )
  })
})

describe('a round held while it plays', () => {
  const PLAYING_AT = OPENED_AT + FIRST_COUNT_IN_MS
  const HELD_AT = PLAYING_AT + 1_000
  const HELD_MS = 10_000
  const FLIP_DELAY_MS = 4_000
  const SHOW_MS = 3_000

  const playingRound = (content: Round['content']) => {
    const room = newRoom({
      code: 'ABCD',
      games: ['buzzer'],
      hostTokenDigest: generateHostToken(),
      locale: 'fr',
      now: OPENED_AT
    })

    room.settings.countdownMs = COUNTDOWN_MS

    const round = openRound({ content, id: 'round-1', now: OPENED_AT, room })

    startRoundClock({ now: PLAYING_AT, room, roundId: 'round-1' })

    return { room, round }
  }

  const reflexHeat = () =>
    playingRound({ flipDelayMs: FLIP_DELAY_MS, kind: 'reflex', presses: [] })

  it('[clock] starts that much later, and flips that much later, once the console is back', () => {
    const { room, round } = reflexHeat()

    holdRoundClock(room, HELD_AT)

    expect(flipsAtOf(round)).toBe(PLAYING_AT + FLIP_DELAY_MS)

    resumeRoundClock(room, HELD_AT + HELD_MS)

    expect(round.startsAt).toBe(PLAYING_AT + HELD_MS)
    expect(flipsAtOf(round)).toBe(PLAYING_AT + FLIP_DELAY_MS + HELD_MS)
    expect(elapsedRoundMs(round, HELD_AT + HELD_MS)).toBe(HELD_AT - PLAYING_AT)
  })

  it('[clock] gives a colour the showing a pause took from it', () => {
    const { room, round } = playingRound({
      colour: '#3a7bd5',
      kind: 'swatch',
      sent: [],
      showMs: SHOW_MS
    })

    pauseRound({ isPaused: true, now: HELD_AT, room, roundId: 'round-1' })
    pauseRound({
      isPaused: false,
      now: HELD_AT + HELD_MS,
      room,
      roundId: 'round-1'
    })

    expect(hidesAtOf(round)).toBe(PLAYING_AT + SHOW_MS + HELD_MS)
  })

  it('[clock] counts one hold, from the pause, when the console leaves a round already paused', () => {
    const { room, round } = reflexHeat()
    const LEFT_AFTER_MS = 2_000
    const BACK_AFTER_MS = 5_000

    pauseRound({ isPaused: true, now: HELD_AT, room, roundId: 'round-1' })
    holdRoundClock(room, HELD_AT + LEFT_AFTER_MS)
    resumeRoundClock(room, HELD_AT + BACK_AFTER_MS)

    expect(round.startsAt).toBe(PLAYING_AT)

    pauseRound({
      isPaused: false,
      now: HELD_AT + HELD_MS,
      room,
      roundId: 'round-1'
    })

    expect(round.startsAt).toBe(PLAYING_AT + HELD_MS)
  })

  it('[clock] leaves the start where it was when nothing held the round', () => {
    const { room, round } = reflexHeat()

    resumeRoundClock(room, HELD_AT + HELD_MS)

    expect(round.startsAt).toBe(PLAYING_AT)
  })

  it('[clock] takes a second hold out as well as the first', () => {
    const { room, round } = reflexHeat()
    const SECOND_HELD_AT = HELD_AT + HELD_MS + 500
    const SECOND_HELD_MS = 3_000

    holdRoundClock(room, HELD_AT)
    resumeRoundClock(room, HELD_AT + HELD_MS)
    holdRoundClock(room, SECOND_HELD_AT)
    resumeRoundClock(room, SECOND_HELD_AT + SECOND_HELD_MS)

    expect(round.startsAt).toBe(PLAYING_AT + HELD_MS + SECOND_HELD_MS)
  })
})

describe('the make-the-number close', () => {
  const ROUND_MS = 60_000
  const RUNNING_FROM = OPENED_AT + COUNT_IN_MS

  const runningRack = () => {
    const room = newRoom({
      code: 'ABCD',
      games: ['makenumber'],
      hostTokenDigest: generateHostToken(),
      locale: 'fr',
      now: OPENED_AT
    })
    const numbers = drawPlayableNumbers({
      draw: () => ({ target: 703, tiles: [75, 25, 7, 3, 10, 10] })
    })

    if (numbers === null || room.settings.game?.kind !== 'makenumber') {
      throw new Error('the draw should be playable')
    }

    room.settings.countdownMs = COUNTDOWN_MS
    room.settings.game.roundDurationMs = ROUND_MS
    joinAsPlayer({
      askedPiece: null,
      newPlayerId: 'player-zoe',
      nickname: 'Zoe',
      now: OPENED_AT,
      room,
      sessionId: 'session-zoe'
    })
    openRound({
      content: makeNumberContent(numbers),
      id: 'round-1',
      now: OPENED_AT,
      room
    })
    startRoundClock({ now: RUNNING_FROM, room, roundId: 'round-1' })

    return room
  }

  it('[makenumber] keeps the tiles open a grace past every screen’s clock, by the server’s own', () => {
    const room = runningRack()

    expect(remainingRoundMs(room, RUNNING_FROM + ROUND_MS)).toBe(
      MAKE_NUMBER_IN_FLIGHT_GRACE_MS
    )
  })

  it('[makenumber] banks a rack leaned inside the grace at the close, with no speed', () => {
    const room = runningRack()
    const arrivedAt =
      RUNNING_FROM + ROUND_MS + MAKE_NUMBER_IN_FLIGHT_GRACE_MS / 2

    expect(remainingRoundMs(room, arrivedAt)).toBeGreaterThan(0)

    const leaned = registerLean({
      attempt: {
        kind: 'calculation',
        steps: [
          { left: 0, operator: 'add', right: 1 },
          { left: 6, operator: 'multiply', right: 2 }
        ]
      },
      isWord: () => false,
      now: arrivedAt,
      playerId: 'player-zoe',
      room,
      roundId: 'round-1',
      shapeOf: () => null
    })

    closeRound(room, RUNNING_FROM + ROUND_MS + MAKE_NUMBER_IN_FLIGHT_GRACE_MS)

    expect(leaned.status).toBe('success')
    expect(room.round?.awards).toEqual([
      expect.objectContaining({
        isUnsent: true,
        playerId: 'player-zoe',
        scoredAfterMs: null,
        speedBonus: 0,
        verdict: { distance: 3, kind: 'calculation', value: 700 }
      })
    ])
  })
})
