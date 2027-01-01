import { describe, expect, it } from 'vite-plus/test'

import { clientMessageSchema } from './client-message'
import { decodeMessage, encodeChecked } from './codec'
import { DEFAULT_ROOM_SETTINGS, type PlayerRoomView } from './room'
import { playerServerMessageSchema } from './server-message'
import { PROTOCOL_VERSION } from './version'

const runningRound = {
  activeBuzz: null,
  advancesAt: null,
  answerMode: 'buzzer' as const,
  answers: [],
  awards: [],
  content: {
    asksForAFilm: false,
    choices: [],
    clip: { startMs: 0, windowMs: null },
    clipId: 'clip-1',
    kind: 'blindtest' as const,
    playback: { hasEnded: false, isPaused: false, restarts: 0 },
    revealedTrack: null
  },
  countdownMs: 3_000,
  duel: null,
  durationMs: 30_000,
  id: 'r1',
  index: 1,
  isFinal: false,
  isFlaggedForReview: false,
  isReadyHold: false,
  joinedAfterStart: false,
  lineUpAt: 0,
  lockedOutPlayerIds: [],
  openedWithPlayerIds: null,
  revealedAnswers: [],
  stakes: [],
  startsAt: 1_700_000_000_000,
  yourPick: null
}

const playerView: PlayerRoomView = {
  code: 'K3M9',
  isHostConnected: true,
  isPaused: false,
  isWallConnected: false,
  openingRefusedFor: null,
  phase: 'playing',
  playedGames: [],
  players: [
    {
      board: null,
      colour: 1,
      head: 'round',
      id: 'p1',
      isConnected: true,
      isReady: false,
      nickname: 'Alice',
      score: 2
    }
  ],
  readyStartsAt: null,
  round: runningRound,
  roundElapsedMs: 8_200,
  settings: DEFAULT_ROOM_SETTINGS,
  soundsEverywhere: false,
  teams: [],
  youId: 'p1',
  yourVerdict: null
}

describe('decodeMessage', () => {
  it('[codec] accepts a well-formed frame', () => {
    const raw = JSON.stringify({
      nickname: 'Alice',
      protocolVersion: PROTOCOL_VERSION,
      role: 'player',
      type: 'hello'
    })

    expect(decodeMessage(clientMessageSchema, raw).status).toBe('success')
  })

  it('[codec] rejects a frame that is not JSON', () => {
    expect(decodeMessage(clientMessageSchema, 'not json at all')).toEqual({
      reason: 'frame is not valid JSON',
      status: 'failure'
    })
  })

  it('[codec] rejects valid JSON that is not a message', () => {
    const raw = JSON.stringify({ type: 'host.launchNukes' })

    expect(decodeMessage(clientMessageSchema, raw).status).toBe('failure')
  })

  // The reason string is logged. A rejected frame can carry a nickname, a
  // session id or a signed audio URL, and none of that belongs in a log line.
  it('[codec] never echoes the rejected value back in the reason', () => {
    const secret = 'session-id-that-must-not-be-logged'
    const raw = JSON.stringify({
      role: 'player',
      sessionId: secret,
      type: 'hello'
    })

    const result = decodeMessage(clientMessageSchema, raw)

    expect(result.status).toBe('failure')
    expect(result.status === 'failure' && result.reason).not.toContain(secret)
  })
})

describe('encodeChecked', () => {
  // The whole anti-cheat claim rests on this. TypeScript's excess property
  // check does not fire on a value passed through a variable, so a host view
  // reaching a player frame is a plausible mistake rather than a far-fetched
  // one. Zod's strip is the net under it.
  it('[anti-cheat] drops host-only fields from a player frame', () => {
    const leakyView = {
      ...playerView,
      currentContent: {
        audioUrl: 'https://cdnt-preview.dzcdn.net/leak.mp3',
        kind: 'blindtest' as const,
        track: {
          artist: 'Daft Punk',
          coverUrl: null,
          film: null,
          id: '3135556',
          previewUrl: 'https://cdnt-preview.dzcdn.net/leak.mp3',
          title: 'Harder, Better, Faster, Stronger'
        }
      },
      remainingPoolSize: 7
    }

    const encoded = encodeChecked(playerServerMessageSchema, {
      type: 'room.updated' as const,
      view: leakyView
    })

    expect(encoded).not.toContain('Daft Punk')
    expect(encoded).not.toContain('Harder, Better, Faster, Stronger')
    expect(encoded).not.toContain('cdnt-preview')
    expect(JSON.parse(encoded).view.youId).toBe('p1')
  })

  // Choice mode restates the rule rather than relaxing it: a player is handed
  // four candidates and one of them *is* the answer, which is the game. What
  // must never leave the server is which one — so the round the server holds
  // carries the index, and the strip is what keeps it off the wire.
  it('[anti-cheat] never tells a player which choice is the right one', () => {
    const choices = [
      { artist: 'Air', coverUrl: null, film: null, id: '1', title: 'Sexy Boy' },
      {
        artist: 'Justice',
        coverUrl: null,
        film: null,
        id: '2',
        title: 'Genesis'
      }
    ]

    // Through a variable, exactly as the server would: the excess property
    // check does not fire on one, which is the hole this test stands in.
    const leakyView = {
      ...playerView,
      round: {
        ...runningRound,
        content: {
          ...runningRound.content,
          choices,
          correctChoiceIndex: 1,
          correctTrackId: '2'
        }
      }
    }

    const encoded = encodeChecked(playerServerMessageSchema, {
      type: 'room.updated' as const,
      view: leakyView
    })

    const decoded = JSON.parse(encoded)

    expect(decoded.view.round.content.correctChoiceIndex).toBeUndefined()
    expect(decoded.view.round.content.correctTrackId).toBeUndefined()
    expect(decoded.view.round.content.choices).toHaveLength(2)
  })

  it('[anti-cheat] hands a quiz player every language of the four, and nothing of the answer', () => {
    const japan = { en: 'Japan', fr: 'Japon', pt: 'Japão' }
    const leakyView = {
      ...playerView,
      round: {
        ...runningRound,
        answerMode: 'choice' as const,
        content: {
          answerPrecision: null,
          choices: [
            { en: 'Palau', fr: 'Palaos', pt: 'Palau' },
            japan,
            { en: 'Bangladesh', fr: 'Bangladesh', pt: 'Bangladesh' },
            { en: 'South Korea', fr: 'Corée du Sud', pt: 'Coreia do Sul' }
          ],
          correctChoiceIndex: 1,
          kind: 'quiz' as const,
          prompt: {
            category: 'flags' as const,
            figure: null,
            flag: '0123456789ab.svg',
            id: 'flag-0123456789ab',
            photo: null,
            prompt: {
              en: 'Whose flag is this?',
              fr: 'À qui est ce drapeau ?',
              pt: 'De quem é esta bandeira?'
            },
            rebus: null,
            silhouette: null
          },
          question: { accepted: ['Nippon'], answer: japan },
          revealedQuestion: null
        }
      }
    }

    const decoded = JSON.parse(
      encodeChecked(playerServerMessageSchema, {
        type: 'room.updated' as const,
        view: leakyView
      })
    )

    expect(decoded.view.round.content.correctChoiceIndex).toBeUndefined()
    expect(decoded.view.round.content.question).toBeUndefined()
    expect(decoded.view.round.content.choices[1]).toEqual(japan)
    expect(decoded.view.round.content.prompt.prompt.pt).toBe(
      'De quem é esta bandeira?'
    )
  })

  it('[codec] throws when the server builds a message it cannot honour', () => {
    const invalid = {
      type: 'room.updated' as const,
      view: { ...playerView, code: 'nope!' }
    }

    expect(() => encodeChecked(playerServerMessageSchema, invalid)).toThrow()
  })
})
