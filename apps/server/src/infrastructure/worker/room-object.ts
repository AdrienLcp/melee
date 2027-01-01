import { DurableObject } from 'cloudflare:workers'
import { z } from 'zod'

import type { GameKind } from '@melee/protocol/game'
import type { CreateRoomResponse } from '@melee/protocol/http'
import {
  type HostToken,
  playerIdSchema,
  type RoomCode,
  type WallKey
} from '@melee/protocol/identifiers'
import type { Locale } from '@melee/protocol/locale'

import { NOTHING_HEARD } from '@melee/core/blindtest/track-variety'

import { newRoom, type TableMarks } from '@/domain/room/new-room'
import type { Room } from '@/domain/room/room'
import {
  noticeUnseenHostExit,
  noticeUnseenSeatExits
} from '@/domain/room/room-service'
import {
  withClipFields,
  withDealtIds,
  withHoldFields,
  withHoldRecord,
  withLocalizedFiveClues,
  withLocalizedQuiz,
  withLateSeats,
  withReviewFlags,
  withStakes
} from '@/domain/room/stored-round'
import { withSeatPieces } from '@/domain/room/stored-seats'
import { withDigestedSecrets } from '@/domain/room/stored-secrets'
import { parseStoredGames } from '@/domain/room/stored-settings'
import { clipUrlOf } from '@/domain/round/clip-url'
import { nowMs } from '@/infrastructure/clock'
import { newHostToken } from '@/infrastructure/ids'
import { logger } from '@/infrastructure/logging/logger'
import type { Connection, Socket } from '@/infrastructure/messaging/connection'
import { isHostConnected } from '@/infrastructure/messaging/room-connections'
import {
  commitRoom,
  createRoomEngine,
  type RoomEngine
} from '@/infrastructure/messaging/room-engine'
import { wakeRoom } from '@/infrastructure/messaging/round-conductor'
import {
  closeSilentSocket,
  closeSocket,
  type JoinedSocket,
  receiveFrame,
  refuseCrowdedSocket
} from '@/infrastructure/messaging/socket-handler'
import {
  HELLO_DEADLINE_MS,
  MAX_SOCKETS_PER_ROOM,
  newSocketMeter,
  type SocketMeter
} from '@/infrastructure/messaging/socket-limits'
import { issueWallKey } from '@/infrastructure/messaging/wall-keys'
import { keepChallengeAhead } from '@/infrastructure/questions/challenge-dealer'
import { digestOf } from '@/infrastructure/secret-digest'

/**
 * A room stored before the evening kept a history of what it heard, or of
 * what it paid, or of what its console played before it, or before its secrets were kept as digests — see
 * `withDigestedSecrets`.
 */
type StoredRoom = Omit<
  Room,
  | 'decks'
  | 'finishedAt'
  | 'guestNumbers'
  | 'guestsDealt'
  | 'hostTokenDigest'
  | 'ledger'
  | 'openingRefusedFor'
  | 'ownLines'
  | 'paidRounds'
  | 'presenceAnnouncedUntil'
  | 'readyStartsAt'
  | 'recentContentIds'
  | 'trackHistory'
  | 'trackPoolAsk'
  | 'trackPreviews'
  | 'wallKeyDigests'
> & { hostToken?: string } & Partial<
    Pick<
      Room,
      | 'decks'
      | 'finishedAt'
      | 'guestNumbers'
      | 'guestsDealt'
      | 'hostTokenDigest'
      | 'ledger'
      | 'openingRefusedFor'
      | 'ownLines'
      | 'paidRounds'
      | 'presenceAnnouncedUntil'
      | 'readyStartsAt'
      | 'recentContentIds'
      | 'trackHistory'
      | 'trackPoolAsk'
      | 'trackPreviews'
      | 'wallKeyDigests'
    >
  >

const ROOM_KEY = 'room'

/**
 * When the host closed the object's last room: a screen asleep through the
 * close is told `room_closed` on its way back rather than that the code never
 * held a table. A timestamp alone, cleared a day on or by the next room.
 */
const CLOSED_BY_HOST_KEY = 'closedByHost'

const CLOSED_BY_HOST_KEPT_MS = 24 * 60 * 60 * 1000

/**
 * A connection holds its session id as `digestOf` left it — a hex SHA-256 —
 * never the id a screen replays, so that is all an attachment is read as.
 */
const seatDigestSchema = z.string().regex(/^[0-9a-f]{64}$/)

/**
 * Everything a `Connection` holds but its `send` and `close`, written onto the
 * socket so a hibernated object knows who is behind each one when it wakes. A
 * socket that has not said `hello` carries none, and neither does one the room
 * let go of.
 *
 * `roomCreatedAt` names the room the socket joined: the object outlives a
 * closed room and may hold the next one dealt the same code, and a socket of
 * the first must never be read as a seat of the second.
 */
const seatAttachmentSchema = z.discriminatedUnion('role', [
  z.object({
    playerId: playerIdSchema.nullable(),
    role: z.literal('host'),
    roomCreatedAt: z.number(),
    sessionId: seatDigestSchema
  }),
  z.object({
    playerId: playerIdSchema,
    role: z.literal('player'),
    roomCreatedAt: z.number(),
    sessionId: seatDigestSchema
  }),
  z.object({
    aspect: z.number().positive().nullable().default(null),
    isSpeaker: z.boolean().default(false),
    number: z.number().int().positive().default(1),
    playerId: z.null(),
    role: z.literal('wall'),
    roomCreatedAt: z.number(),
    sessionId: seatDigestSchema
  })
])

/**
 * `ws` dropped a frame sent to a closing socket where the Workers runtime
 * throws, and a client's ping can still land after the room closed it.
 */
const sendWhileOpen = (socket: WebSocket, payload: string) => {
  if (socket.readyState === WebSocket.OPEN) {
    socket.send(payload)
  }
}

/** The schema strips `send` and `close`, which a socket cannot carry. */
const attachmentOf = ({
  connection,
  room
}: {
  connection: Connection
  room: Room
}): z.infer<typeof seatAttachmentSchema> =>
  seatAttachmentSchema.parse({ ...connection, roomCreatedAt: room.createdAt })

const closeWhileOpen = (socket: WebSocket, code: number, reason: string) => {
  if (socket.readyState === WebSocket.OPEN) {
    socket.close(code, reason)
  }
}

/** The socket as the handler writes to it, whatever state it is in. */
const socketOf = (socket: WebSocket): Socket => ({
  close: (code: number, reason: string) => {
    closeWhileOpen(socket, code, reason)
  },
  send: (payload: string) => {
    sendWhileOpen(socket, payload)
  }
})

/** Policy violation, as the socket handler closes a refused socket. */
const CLOSE_CODE_POLICY = 1008

/**
 * One room: its state in the object's own storage, its sockets through the
 * hibernation API, its deadlines as the object's single alarm. Nothing here
 * outlives an eviction but what was written, which is why every change ends
 * in `persist` and every timer is read back off the room.
 */
export class RoomObject extends DurableObject<Env> {
  private engine: RoomEngine | null = null

  /**
   * One `Connection` per socket for as long as this instance lives, because
   * the engine compares them by identity and mutates a host's seat in place.
   * Rebuilt from the attachments after a wake.
   */
  private readonly connections = new Map<WebSocket, Connection>()

  /** The socket whose frame is being handled: the only one a `hello` can add. */
  private arriving: WebSocket | null = null

  /**
   * What each socket has spent, in memory alone: a socket the object woke
   * for starts with a full bucket, which is what a quiet socket earned.
   */
  private readonly meters = new Map<WebSocket, SocketMeter>()

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env)

    const kept = ctx.storage.kv.get<StoredRoom>(ROOM_KEY)

    if (kept !== undefined) {
      const {
        hostSessionId,
        hostToken,
        hostTokenDigest,
        players,
        wallKeyDigests,
        ...stored
      } = kept
      const { refusals, ...games } = parseStoredGames(stored)

      if (refusals.length > 0) {
        logger.error('Reset what a stored room no longer parses as', {
          code: stored.code,
          refusals
        })
      }

      const secrets = withDigestedSecrets({
        digestOf,
        hostSessionId,
        hostToken,
        hostTokenDigest,
        players: withSeatPieces(players),
        wallKeyDigests
      })

      this.engine = this.engineFor({
        ...stored,
        ...games,
        ...secrets,
        // A game finished before its end was kept: the opening is the one date left that a reconnection never moves.
        finishedAt: stored.finishedAt ?? stored.createdAt,
        guestNumbers: stored.guestNumbers ?? new Map(),
        guestsDealt: stored.guestsDealt ?? 0,
        // A table opened before the ledger: its row counts from the reload on.
        // `city`, `console` and `readyMade` came after the ledger: a table
        // stored before them has none.
        ledger:
          stored.ledger === undefined
            ? {
                city: null,
                console: null,
                door: null,
                gamesPlayed: [],
                hadWall: false,
                isDriven: false,
                isOwnTable: false,
                peakSeats: players.size,
                readyMade: null,
                roundsPlayed: 0,
                tableId: crypto.randomUUID()
              }
            : {
                ...stored.ledger,
                city: stored.ledger.city ?? null,
                console: stored.ledger.console ?? null,
                readyMade: stored.ledger.readyMade ?? null
              },
        openingRefusedFor: stored.openingRefusedFor ?? null,
        paidRounds: stored.paidRounds ?? [],
        presenceAnnouncedUntil: stored.presenceAnnouncedUntil ?? 0,
        readyStartsAt: stored.readyStartsAt ?? null,
        recentContentIds: stored.recentContentIds ?? new Set(),
        round:
          stored.round === null
            ? null
            : withLocalizedFiveClues(
                withLocalizedQuiz(
                  withClipFields(
                    withHoldRecord(
                      withHoldFields(
                        withLateSeats(
                          withReviewFlags(
                            withStakes(withDealtIds(stored.round))
                          )
                        )
                      )
                    )
                  )
                )
              ),
        trackHistory: stored.trackHistory ?? NOTHING_HEARD,
        trackPoolAsk: stored.trackPoolAsk ?? null,
        trackPreviews: stored.trackPreviews ?? new Map()
      })
      noticeUnseenHostExit({
        isHostConnected: isHostConnected(this.engine),
        now: nowMs(),
        room: this.engine.room
      })
      noticeUnseenSeatExits({
        connectedIds: new Set(
          this.engine.connections
            .all()
            .flatMap(({ playerId }) => (playerId === null ? [] : [playerId]))
        ),
        now: nowMs(),
        room: this.engine.room
      })
    }
  }

  open({
    code,
    games,
    locale,
    marks
  }: {
    code: RoomCode
    games: readonly GameKind[]
    locale: Locale
    marks: TableMarks
  }): CreateRoomResponse | null {
    if (this.engine !== null) {
      return null
    }

    const hostToken = newHostToken()
    const engine = this.engineFor(
      newRoom({
        code,
        games,
        hostTokenDigest: digestOf(hostToken),
        locale,
        marks,
        now: nowMs()
      })
    )

    keepChallengeAhead(engine.room)
    this.ctx.storage.kv.delete(CLOSED_BY_HOST_KEY)
    this.engine = engine
    commitRoom(engine)

    return { code, hostToken }
  }

  clipUrl(clipId: string): string | null {
    return clipUrlOf({ clipId, room: this.engine?.room ?? null })
  }

  exists(): boolean {
    return this.engine !== null
  }

  issueWallKey(hostToken: HostToken): WallKey | null {
    return issueWallKey({ engine: this.engine, hostToken })
  }

  override fetch(request: Request): Response {
    if (request.headers.get('Upgrade') !== 'websocket') {
      return new Response('Expected a WebSocket', { status: 426 })
    }

    const { 0: client, 1: server } = new WebSocketPair()

    this.ctx.acceptWebSocket(server)

    const socket = socketOf(server)

    if (this.ctx.getWebSockets().length > MAX_SOCKETS_PER_ROOM) {
      refuseCrowdedSocket(socket)
    } else {
      const meter = this.meterOf(server)

      // A timer rather than the alarm, which the room's deadlines own: a
      // pending timer keeps the object awake, so it never hibernates under
      // it, and ten seconds of a socket opening is all it costs.
      setTimeout(() => {
        closeSilentSocket(meter, socket)
      }, HELLO_DEADLINE_MS)
    }

    return new Response(null, { status: 101, webSocket: client })
  }

  override webSocketMessage(
    socket: WebSocket,
    message: string | ArrayBuffer
  ): void {
    // A socket the room is closing can still deliver what its client sent
    // before the close landed, and none of it is the room's any more.
    if (socket.readyState !== WebSocket.OPEN) {
      return
    }

    this.arriving = socket

    try {
      receiveFrame({
        findEngine: () => this.engine,
        joined: this.joinedOf(socket),
        meter: this.meterOf(socket),
        raw: message,
        socket: socketOf(socket),
        wasClosedByHost: () =>
          this.ctx.storage.kv.get(CLOSED_BY_HOST_KEY) !== undefined
      })
    } finally {
      this.arriving = null
    }
  }

  /**
   * The close is answered by hand: the runtime documents answering it itself
   * from compatibility date 2026-04-07, and a socket that may hibernate gets none.
   * Without it a browser holds the socket of a page already left until its own
   * timeout, twenty seconds in Firefox.
   */
  override webSocketClose(socket: WebSocket): void {
    socket.close()
    closeSocket(this.joinedOf(socket))
    this.connections.delete(socket)
    this.meters.delete(socket)
  }

  override webSocketError(socket: WebSocket): void {
    this.webSocketClose(socket)
  }

  override async alarm(): Promise<void> {
    if (this.engine === null) {
      this.ctx.storage.kv.delete(CLOSED_BY_HOST_KEY)

      return
    }

    await wakeRoom(this.engine)
  }

  private meterOf(socket: WebSocket): SocketMeter {
    const known = this.meters.get(socket)

    if (known !== undefined) {
      return known
    }

    const meter = newSocketMeter(nowMs())

    // A socket the object woke for said its hello before it slept.
    meter.hasSaidHello = (socket.deserializeAttachment() ?? null) !== null
    this.meters.set(socket, meter)

    return meter
  }

  private joinedOf(socket: WebSocket): JoinedSocket | null {
    const connection = this.connectionOf(socket)

    return connection === null || this.engine === null
      ? null
      : { connection, engine: this.engine }
  }

  private connectionOf(socket: WebSocket): Connection | null {
    const known = this.connections.get(socket)

    if (known !== undefined) {
      return known
    }

    const attachment = seatAttachmentSchema.safeParse(
      socket.deserializeAttachment()
    )

    if (
      !attachment.success ||
      attachment.data.roomCreatedAt !== this.engine?.room.createdAt
    ) {
      return null
    }

    const connection: Connection = { ...attachment.data, ...socketOf(socket) }

    this.connections.set(socket, connection)

    return connection
  }

  private socketOf(connection: Connection): WebSocket | null {
    for (const [socket, known] of this.connections) {
      if (known === connection) {
        return socket
      }
    }

    return null
  }

  private engineFor(room: Room): RoomEngine {
    return createRoomEngine(room, {
      background: (task) => {
        this.ctx.waitUntil(task)
      },
      connections: {
        add: (connection) => {
          if (this.arriving === null) {
            return
          }

          this.arriving.serializeAttachment(attachmentOf({ connection, room }))
          this.connections.set(this.arriving, connection)
        },
        all: () =>
          this.ctx
            .getWebSockets()
            .map((socket) => this.connectionOf(socket))
            .filter((connection) => connection !== null),
        remove: (connection) => {
          const socket = this.socketOf(connection)

          if (socket !== null) {
            socket.serializeAttachment(null)
            this.connections.delete(socket)
          }
        }
      },
      // Every socket goes with the room, a hello'd one or not: the object stays
      // to hold the next room dealt this code, which owes them nothing.
      discard: (ending) => {
        for (const socket of this.ctx.getWebSockets()) {
          socket.serializeAttachment(null)
          closeWhileOpen(socket, CLOSE_CODE_POLICY, 'room_closed')
        }

        this.connections.clear()
        this.engine = null
        void this.ctx.storage.deleteAlarm()
        void this.ctx.storage.deleteAll()

        // In the same turn as the deletion, never once it resolves: the host
        // has already heard the close, and a restart in between lost the
        // trace, or the code's next room had its alarm taken by this one.
        if (ending === 'closed') {
          const closedAt = nowMs()

          this.ctx.storage.kv.put(CLOSED_BY_HOST_KEY, closedAt)
          void this.ctx.storage.setAlarm(closedAt + CLOSED_BY_HOST_KEPT_MS)
        }
      },
      now: nowMs,
      persist: (current) => {
        this.ctx.storage.kv.put(ROOM_KEY, current)

        // A host's seat is taken off its connection in place, wherever the
        // roster loses it, so every attachment is rewritten with the room.
        for (const [socket, connection] of this.connections) {
          socket.serializeAttachment(
            attachmentOf({ connection, room: current })
          )
        }
      },
      // Two statements, not one voided ternary: `vp check --fix` strips the
      // `void` off a ternary and leaves an unhandled promise the check refuses.
      wakeAt: (at) => {
        if (at === null) {
          void this.ctx.storage.deleteAlarm()

          return
        }

        void this.ctx.storage.setAlarm(at)
      }
    })
  }
}
