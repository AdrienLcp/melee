import { vi } from 'vite-plus/test'
import type { z } from 'zod'

import type { ClientMessage, LeanAnswer } from '@melee/protocol/client-message'
import { DEFAULT_BLINDTEST_SETTINGS, shelvedGames } from '@melee/protocol/game'
import { createRoomResponseSchema } from '@melee/protocol/http'
import type { HostToken } from '@melee/protocol/identifiers'
import {
  type HostQuestion,
  writtenInOneLanguage
} from '@melee/protocol/question'
import {
  DEFAULT_MODE_SETTINGS,
  DEFAULT_ROOM_SETTINGS,
  type HostRoundContent,
  type RoomSettings,
  type RoundContent,
  type RoundView
} from '@melee/protocol/room'
import {
  API_ROUTES,
  fillRoute,
  ROOM_SOCKET_ROUTE
} from '@melee/protocol/routes'
import {
  type HalvesVerdict,
  MOST_A_ROUND_PAYS,
  MOST_THE_CLOCK_PAYS,
  type Verdict
} from '@melee/protocol/scoring'
import {
  type HostServerMessage,
  hostServerMessageSchema,
  type PlayerServerMessage,
  playerServerMessageSchema
} from '@melee/protocol/server-message'
import type { PawnHead } from '@melee/protocol/team'
import { PROTOCOL_VERSION } from '@melee/protocol/version'

import { nowMs } from '@/infrastructure/clock'

/**
 * One catalogue for every socket suite. The anti-cheat assertion searches raw
 * frames for these exact strings, so a per-file copy that drifted would still
 * pass while proving nothing.
 */
export const CATALOGUE = [
  {
    artist: 'Daft Punk',
    coverUrl: null,
    film: null,
    id: '1',
    title: 'Around the World'
  },
  { artist: 'Justice', coverUrl: null, film: null, id: '2', title: 'Genesis' },
  { artist: 'Air', coverUrl: null, film: null, id: '3', title: 'Sexy Boy' },
  { artist: 'Cassius', coverUrl: null, film: null, id: '4', title: '1999' }
]

export const PREVIEW_HOST = 'cdnt-preview.dzcdn.net'

/**
 * Three questions, and every string in them is searched for by the anti-cheat
 * assertion — the answers, the accepted spellings and the notes. A suite that
 * kept its own copy would drift and still pass.
 */
export const QUESTIONS: (HostQuestion & { choiceOnly: boolean })[] = [
  {
    ...writtenInOneLanguage({
      answer: 'Le Cervin',
      decoys: ['Le Chasseral', 'Le Suchet', 'Le Roti'],
      note: 'Zermatt sits at its foot.',
      prompt: 'Which mountain is the most recognisable in Switzerland?'
    }),
    accepted: ['Cervin'],
    category: 'geography',
    choiceOnly: false,
    figure: null,
    flag: null,
    id: 'question-1',
    photo: null,
    rebus: null,
    silhouette: null
  },
  {
    ...writtenInOneLanguage({
      answer: 'Quatre',
      decoys: ['Trois', 'Deux', 'Une'],
      note: 'Romansh is the fourth, spoken in Grisons.',
      prompt: 'How many national languages does Switzerland have?'
    }),
    accepted: [],
    category: 'geography',
    choiceOnly: false,
    figure: null,
    flag: null,
    id: 'question-2',
    photo: null,
    rebus: null,
    silhouette: null
  },
  {
    ...writtenInOneLanguage({
      answer: 'Zurich',
      decoys: ['Lausanne', 'Geneva', 'Basel'],
      note: 'More than thirty per cent of its residents are foreign.',
      prompt: 'Which is the largest city in Switzerland by area?'
    }),
    accepted: [],
    category: 'geography',
    choiceOnly: false,
    figure: null,
    flag: null,
    id: 'question-3',
    photo: null,
    rebus: null,
    silhouette: null
  },
  {
    accepted: ['Nippon'],
    answer: { en: 'Japan', fr: 'Japon', pt: 'Japão' },
    category: 'flags',
    choiceOnly: false,
    decoys: [
      { en: 'Bangladesh', fr: 'Bangladesh', pt: 'Bangladesh' },
      { en: 'Palau', fr: 'Palaos', pt: 'Palau' },
      { en: 'South Korea', fr: 'Corée du Sud', pt: 'Coreia do Sul' }
    ],
    figure: null,
    flag: '0123456789ab.svg',
    id: 'flag-0123456789ab',
    note: null,
    photo: null,
    prompt: {
      en: 'Whose flag is this?',
      fr: 'À qui est ce drapeau ?',
      pt: 'De quem é esta bandeira?'
    },
    rebus: null,
    silhouette: null
  },
  {
    ...writtenInOneLanguage({
      answer: 'Titanic',
      decoys: ['The Abyss', 'Pearl Harbor', 'Jaws'],
      note: 'James Cameron, 1997.',
      prompt: 'Which film?'
    }),
    accepted: [],
    category: 'rebus',
    choiceOnly: false,
    figure: null,
    flag: null,
    id: 'rebus-en-titanic',
    photo: null,
    rebus: '🧊🚢💔',
    silhouette: null
  }
]

/**
 * The bundled bank replaced by three questions, which also keeps the suite from
 * parsing eighteen hundred of them on every run.
 */
export const questionBankStub = () => ({
  drawQuestion: ({
    isUsable,
    playedIds
  }: {
    isUsable: (question: (typeof QUESTIONS)[number]) => boolean
    playedIds: ReadonlySet<string>
  }) =>
    QUESTIONS.find(
      (question) => !playedIds.has(question.id) && isUsable(question)
    ) ?? null,
  hostQuestionOf: <TQuestion>({ question }: { question: TQuestion }) =>
    question,
  tierOfBankedQuestion: () => null
})

/**
 * Seat presence with no reconnect grace, for a suite that watches a seat go
 * away on every screen: the screens are told only once the grace has run out,
 * and the socket suites have no clock to move past fifteen real seconds.
 */
export const seatPresenceWithoutGrace = async () => {
  const actual = await vi.importActual<
    typeof import('@melee/core/room/seat-presence')
  >('@melee/core/room/seat-presence')

  return {
    ...actual,
    isStillExpected: (seat: { isConnected: boolean }) => seat.isConnected,
    RECONNECT_GRACE_MS: 0
  }
}

/**
 * A `vi.mock` factory may not close over anything the test file declares, so
 * the stub is built here and imported from inside the factory.
 */
export const deezerClientStub = () => ({
  fetchClip: async () => ({ error: 'unavailable', status: 'failure' }),
  fetchCover: async () => ({ error: 'unavailable', status: 'failure' }),
  fetchHostTrack: vi.fn(async (trackId: string) => {
    const found = CATALOGUE.find((track) => track.id === trackId)

    return found === undefined
      ? {
          error: { code: 'no_content_available', faults: [] },
          status: 'failure'
        }
      : {
          data: {
            ...found,
            previewUrl: `https://${PREVIEW_HOST}/${trackId}.mp3`
          },
          status: 'success'
        }
  }),
  fetchTracksFor: async () => ({
    data: { faults: [], previews: new Map(), tracks: CATALOGUE },
    status: 'success'
  })
})

/**
 * The mode is pinned rather than inherited: the suites built on this one are
 * about buzzing, and a fixture that follows whatever the default happens to be
 * stops testing what its name says the day the default moves.
 */
export const FAST_GAME: RoomSettings = {
  ...DEFAULT_ROOM_SETTINGS,
  countdownMs: 20,
  game: { ...DEFAULT_BLINDTEST_SETTINGS, roundDurationMs: 5_000 },
  lineUp: [{ ...DEFAULT_BLINDTEST_SETTINGS, roundDurationMs: 5_000 }],
  lineUpAt: 0,
  mode: DEFAULT_MODE_SETTINGS.buzzer,
  roundCount: 3
}

/**
 * A fixture names the game it is about and nothing else: the line-up of a room
 * playing one game is that game, which is what every door but a preset opens.
 */
export const ticked = (settings: RoomSettings): RoomSettings =>
  settings.game === null ||
  (settings.lineUpAt !== null &&
    settings.lineUp[settings.lineUpAt]?.kind === settings.game.kind)
    ? settings
    : { ...settings, lineUp: [settings.game], lineUpAt: 0 }

/**
 * The same game in a mode its console may play in. A seat is withheld from a
 * room the host has to judge — a judge who is also answering is not one — and
 * `FAST_GAME` buzzes, so any suite that needs a seated console asks for a seat
 * the room can actually grant.
 */
export const SEATED_CONSOLE_GAME: RoomSettings = {
  ...FAST_GAME,
  mode: DEFAULT_MODE_SETTINGS.typed
}

/** The blind test judges two halves; the shape is noise at every call site. */
export const halves = (
  titleCorrect: boolean,
  artistCorrect: boolean
): Verdict => ({
  artistCorrect,
  kind: 'halves',
  titleCorrect
})

/**
 * The halves the reader has banked, or `null` in a game judged on one claim.
 * `yourVerdict` carries the whole union since the quiz needed the same feedback
 * a pair of halves does.
 */
export const bankedHalves = (
  view: { yourVerdict: Verdict | null } | null
): HalvesVerdict | null =>
  view?.yourVerdict?.kind === 'halves' ? view.yourVerdict : null

export type Peer<TMessage> = {
  close: () => void
  /** `receivedAt` is this device's clock, which the clock suite deliberately skews. */
  frames: { message: TMessage; raw: string; receivedAt: number }[]
  send: (message: ClientMessage) => void
  /** A frame as the wire carries it, for what no `ClientMessage` can say. */
  sendRaw: (raw: string) => void
  whenClosed: Promise<number>
}

export type RoomHarness = {
  connect: <TMessage>(
    code: string,
    schema: z.ZodType<TMessage>
  ) => Promise<Peer<TMessage>>
  openRoom: (
    settings?: RoomSettings,
    nickname?: string
  ) => Promise<{
    code: string
    host: Peer<HostServerMessage>
    /** What the door handed the console that opened the room, and nobody else. */
    hostToken: HostToken
  }>
  /** `host:port`, for the suites that exercise the HTTP surface rather than a game. */
  origin: string
  seat: (options: {
    code: string
    /** Left out by a screen that holds no name: the room seats it as a guest. */
    nickname?: string
    /** The colour the screen asks for, as a device that played before does. */
    pawnColour?: number
    /** The head asked for with `pawnColour`. */
    pawnHead?: PawnHead
    sessionId?: string
  }) => Promise<Peer<PlayerServerMessage>>
  stop: () => Promise<void>
}

export const sleep = (durationMs: number) =>
  new Promise((resolve) => setTimeout(resolve, durationMs))

/**
 * The code the server closed a socket with, or `null` while it is still open
 * after `timeoutMs`: a socket the harness never closes itself, so a server
 * that leaves it open answers `null` rather than hanging the test.
 */
export const closedWithin = <TMessage>(
  peer: Peer<TMessage>,
  timeoutMs = 2_000
): Promise<number | null> =>
  Promise.race([peer.whenClosed, sleep(timeoutMs).then(() => null)])

export const waitFor = async (
  isReady: () => boolean,
  label: string,
  timeoutMs = 2_000
): Promise<void> => {
  const deadline = nowMs() + timeoutMs

  while (nowMs() < deadline) {
    if (isReady()) {
      return
    }

    await new Promise((resolve) => setTimeout(resolve, 5))
  }

  throw new Error(`Timed out waiting for ${label}`)
}

/**
 * A seat's draft saved, read back once the server has read it: a kept lean is
 * answered with no frame, so a ping sent behind it on the same socket is what
 * says it landed.
 */
export const leanAndWait = async ({
  answer,
  roundId,
  seat
}: {
  answer: LeanAnswer | null
  roundId: string
  seat: Peer<PlayerServerMessage>
}): Promise<void> => {
  const clientSentAt = seat.frames.length + 1

  seat.send({ answer, roundId, type: 'player.lean' })
  seat.send({ clientSentAt, type: 'time.ping' })
  await waitFor(
    () =>
      seat.frames.some(
        ({ message }) =>
          message.type === 'time.pong' && message.clientSentAt === clientSentAt
      ),
    'the lean to be read'
  )
}

export const hostView = (host: Pick<Peer<HostServerMessage>, 'frames'>) => {
  for (const { message } of host.frames.toReversed()) {
    if (message.type === 'room.updated' || message.type === 'welcome') {
      return message.view
    }
  }

  return null
}

/**
 * The id the server minted for a peer, which a second tab replays to prove it
 * shares that browser's storage.
 */
export const sessionIdOf = (
  peer: Peer<HostServerMessage> | Peer<PlayerServerMessage>
): string => {
  for (const { message } of peer.frames) {
    if (message.type === 'welcome') {
      return message.sessionId
    }
  }

  throw new Error('That peer was never welcomed')
}

export const playerView = (
  player: Pick<Peer<PlayerServerMessage>, 'frames'>
) => {
  for (const { message } of player.frames.toReversed()) {
    if (message.type === 'room.updated' || message.type === 'welcome') {
      return message.view
    }
  }

  return null
}

/**
 * What a round paid a player for the answer itself, with the clock's share
 * taken back off. Every rate in the product is asserted through this rather
 * than against a total: the speed bonus falls with real elapsed time, so a
 * total is a number that depends on how loaded the machine was. In a room that
 * pays for speed it is `answerShareOf` what the answer earned.
 */
export const basePointsFor = ({
  playerId,
  view
}: {
  playerId: string | null
  view: { round: RoundView | null } | null
}): number | null => {
  const award = view?.round?.awards.find(
    (candidate) => candidate.playerId === playerId
  )

  return award === undefined ? null : award.points - award.speedBonus
}

/**
 * What an answer earning `earned` keeps of it in a round the clock pays: the
 * clock's tenth is cut from it, and paid back only by being fast.
 */
export const answerShareOf = (earned: number) =>
  Math.round(earned * (1 - MOST_THE_CLOCK_PAYS / MOST_A_ROUND_PAYS))

/**
 * The blind test's arm of a view's round, or `null` when the room is on another
 * game. Every suite here plays a blind test, so the narrowing is noise at the
 * call site and belongs once, in the harness.
 */
export const blindtestRound = (
  view: { round: RoundView | null } | null
): Extract<RoundContent, { kind: 'blindtest' }> | null => {
  const content = view?.round?.content

  return content?.kind === 'blindtest' ? content : null
}

/** The same narrowing over the half only the host is sent. */
export const hostContent = (
  host: Peer<HostServerMessage>
): Extract<HostRoundContent, { kind: 'blindtest' }> | null => {
  const content = hostView(host)?.currentContent

  return content?.kind === 'blindtest' ? content : null
}

export const quizRound = (
  view: { round: RoundView | null } | null
): Extract<RoundContent, { kind: 'quiz' }> | null => {
  const content = view?.round?.content

  return content?.kind === 'quiz' ? content : null
}

export const hostQuestion = (host: Peer<HostServerMessage>) => {
  const content = hostView(host)?.currentContent

  return content?.kind === 'quiz' ? content.question : null
}

export const challengeRound = (
  view: { round: RoundView | null } | null
): Extract<RoundContent, { kind: 'challenge' }> | null => {
  const content = view?.round?.content

  return content?.kind === 'challenge' ? content : null
}

export const innerclockRound = (
  view: { round: RoundView | null } | null
): Extract<RoundContent, { kind: 'innerclock' }> | null => {
  const content = view?.round?.content

  return content?.kind === 'innerclock' ? content : null
}

export const reflexRound = (
  view: { round: RoundView | null } | null
): Extract<RoundContent, { kind: 'reflex' }> | null => {
  const content = view?.round?.content

  return content?.kind === 'reflex' ? content : null
}

export const rushRound = (
  view: { round: RoundView | null } | null
): Extract<RoundContent, { kind: 'rush' }> | null => {
  const content = view?.round?.content

  return content?.kind === 'rush' ? content : null
}

export const pairsBrawlRound = (
  view: { round: RoundView | null } | null
): Extract<RoundContent, { kind: 'pairsbrawl' }> | null => {
  const content = view?.round?.content

  return content?.kind === 'pairsbrawl' ? content : null
}

export const slateRound = (
  view: { round: RoundView | null } | null
): Extract<RoundContent, { kind: 'slate' }> | null => {
  const content = view?.round?.content

  return content?.kind === 'slate' ? content : null
}

export const atlasRound = (
  view: { round: RoundView | null } | null
): Extract<RoundContent, { kind: 'atlas' }> | null => {
  const content = view?.round?.content

  return content?.kind === 'atlas' ? content : null
}

export const hostSlateContent = (
  host: Peer<HostServerMessage>
): Extract<HostRoundContent, { kind: 'slate' }> | null => {
  const content = hostView(host)?.currentContent

  return content?.kind === 'slate' ? content : null
}

/**
 * Narrowed rather than filtered, so a suite can assert *which* refusal it got
 * and not only that one arrived. `filter` cannot infer that on a generic union,
 * and a count alone passes under the wrong code.
 */
export const errorsIn = <TMessage extends { type: string }>(
  peer: Peer<TMessage>
): Extract<TMessage, { type: 'error' }>[] =>
  peer.frames
    .map(({ message }) => message)
    .filter(
      (message): message is Extract<TMessage, { type: 'error' }> =>
        message.type === 'error'
    )

/**
 * Every suite's view of a server, whichever process holds the rooms: the Node
 * one `node-room-harness.ts` starts, or the Worker `worker-object.test.ts` starts.
 */
export const harnessAt = ({
  origin,
  shutDown
}: {
  origin: string
  shutDown: () => Promise<void>
}): RoomHarness => {
  const openSockets: WebSocket[] = []

  const connect = async <TMessage>(
    code: string,
    schema: z.ZodType<TMessage>
  ): Promise<Peer<TMessage>> => {
    const socket = new WebSocket(
      `ws://${origin}${fillRoute(ROOM_SOCKET_ROUTE, { code })}`
    )
    const frames: Peer<TMessage>['frames'] = []

    openSockets.push(socket)

    socket.addEventListener('message', (event) => {
      const raw = String(event.data)

      frames.push({
        message: schema.parse(JSON.parse(raw)),
        raw,
        receivedAt: nowMs()
      })
    })

    const whenClosed = new Promise<number>((resolve) => {
      socket.addEventListener('close', (event) => {
        resolve(event.code)
      })
    })

    await new Promise<void>((resolve, reject) => {
      socket.addEventListener('open', () => {
        resolve()
      })
      socket.addEventListener('error', () => {
        reject(new Error('The socket refused to open'))
      })
    })

    return {
      close: () => {
        socket.close()
      },
      frames,
      send: (message) => {
        socket.send(JSON.stringify(message))
      },
      sendRaw: (raw) => {
        socket.send(raw)
      },
      whenClosed
    }
  }

  /**
   * A `nickname` seats the host as a player too — the phone in the middle.
   *
   * The door takes the game and the socket takes everything else about it,
   * which is what a console does: `POST /api/rooms` decides which arm of
   * `round.content` the room will be rendering, and the settings frame that
   * follows tunes it.
   *
   * The door only opens a room for a game that is on the shelf. One served
   * without screens yet has no front door at all, so the settings frame is the
   * whole of how a room reaches it — which is also the only way to play it.
   */
  const openRoom = async (
    settings: RoomSettings = FAST_GAME,
    nickname?: string
  ) => {
    const doorGame = shelvedGames.find(
      (shelved) => shelved === settings.game?.kind
    )

    const response = await fetch(`http://${origin}${API_ROUTES.rooms}`, {
      body: JSON.stringify({
        games: doorGame === undefined ? [] : [doorGame]
      }),
      headers: { 'content-type': 'application/json' },
      method: 'POST'
    })
    const { code, hostToken } = createRoomResponseSchema.parse(
      await response.json()
    )

    const host = await connect(code, hostServerMessageSchema)

    host.send({
      hostToken,
      nickname,
      protocolVersion: PROTOCOL_VERSION,
      role: 'host',
      type: 'hello'
    })
    await waitFor(() => hostView(host) !== null, 'the host to be seated')

    // A change inside one phase may be held for a broadcast window, so the
    // settings are waited for: a suite reading the room straight after must
    // read the game it asked for.
    const framesBeforeSettings = host.frames.length

    host.send({ settings: ticked(settings), type: 'host.updateSettings' })
    await waitFor(
      () =>
        host.frames
          .slice(framesBeforeSettings)
          .some(({ message }) => message.type !== 'time.pong'),
      'the settings to land'
    )

    return { code, host, hostToken }
  }

  const seat = async ({
    code,
    nickname,
    pawnColour,
    pawnHead,
    sessionId
  }: {
    code: string
    nickname?: string
    pawnColour?: number
    pawnHead?: PawnHead
    sessionId?: string
  }) => {
    const player = await connect(code, playerServerMessageSchema)

    player.send({
      nickname,
      pawnColour,
      pawnHead,
      protocolVersion: PROTOCOL_VERSION,
      role: 'player',
      sessionId,
      type: 'hello'
    })
    await waitFor(
      () => playerView(player) !== null,
      `${nickname ?? 'a guest'} to be seated`
    )

    return player
  }

  // `close` waits on every live connection, and a blind test socket is
  // deliberately long-lived — without hanging up first the hook times out
  // rather than the server shutting down.
  const stop = async () => {
    for (const socket of openSockets.splice(0)) {
      socket.close()
    }

    await sleep(10)
    await shutDown()
  }

  return { connect, openRoom, origin, seat, stop }
}
