import type { Result } from '@adrienlcp/result'
import type { WSEvents } from 'hono/ws'

import { CHAT_COOLDOWN_MS, type ChatContent } from '@melee/protocol/chat'
import {
  type ClientMessage,
  type ClientMessageType,
  clientMessageSchema,
  FLOOR_MESSAGE_TYPES,
  type HelloMessage,
  HOST_ONLY_MESSAGE_TYPES
} from '@melee/protocol/client-message'
import { decodeMessage } from '@melee/protocol/codec'
import type { Deck } from '@melee/protocol/deck'
import type { ProtocolErrorCode } from '@melee/protocol/error-code'
import type {
  Nickname,
  PlayerId,
  RoundId,
  SessionId
} from '@melee/protocol/identifiers'
import type { RoomSettings } from '@melee/protocol/room'
import { HELLO_DEADLINE_REFUSAL } from '@melee/protocol/server-message'
import type { PawnPiece } from '@melee/protocol/team'
import { PROTOCOL_VERSION } from '@melee/protocol/version'

import { racesToTheFinish } from '@melee/core/board/track-finish'
import { isChatAccepted } from '@melee/core/room/chat'
import { deckProblems } from '@melee/core/room/evening-decks'
import {
  hasAQuestionToReview,
  isPlayableWithTeams
} from '@melee/core/room/game-capabilities'
import { offersAnswerMode } from '@melee/core/room/game-modes'
import {
  followedByLineUp,
  lineUpHolds,
  withNothingPlanned
} from '@melee/core/room/line-up'
import { isRoundInPlay } from '@melee/core/room/room-phase'
import { reshapesRound } from '@melee/core/room/room-settings'
import { newSessionId } from '@melee/core/room/session-id'
import {
  gamesOfSettings,
  refusesTrialGames
} from '@melee/core/room/trial-games'

import { isRoundJudgedByConsole } from '@/domain/room/console-seat'
import { readyMadeFollowed } from '@/domain/room/ready-made-ledger'
import type { Room } from '@/domain/room/room'
import {
  claimHost,
  type HostClaimError,
  type JoinError,
  isSeatOnlyAnArrival,
  joinAsPlayer,
  markHostAway,
  markPlayerDisconnected,
  markReady,
  recolourSeat,
  renameSeat,
  touch,
  updateSettings
} from '@/domain/room/room-service'
import {
  forgetWallKeys,
  freeWallNumber,
  isWallKeyOf
} from '@/domain/room/room-walls'
import { isSameDigest } from '@/domain/room/secret-digest'
import {
  adjustScore,
  changesTeams,
  chooseTeam,
  drawTeams,
  fitTeamsToSettings,
  furthestCase,
  moveSeat,
  placeArrivingSeat,
  recolourTeam,
  renameTeam,
  type TeamRejection
} from '@/domain/room/team-service'
import { awardTeams } from '@/domain/round/aloud-round'
import { tickSpokenCell } from '@/domain/round/black-square-round'
import {
  awardChallengePlaces,
  type ChallengeRejection
} from '@/domain/round/challenge-round'
import { canPlayDuel } from '@/domain/round/duels'
import {
  everyoneHasCounted,
  registerInnerclockPress
} from '@/domain/round/innerclock-round'
import { registerLightsTap } from '@/domain/round/lights-round'
import { seatValueOf } from '@/domain/round/make-number-round'
import { registerPairsFlip } from '@/domain/round/pairs-brawl-round'
import {
  callPetitBacStopForRoom,
  cancelPetitBacStop,
  finishPetitBacVote,
  isPetitBacWriting,
  nextPetitBacCategory,
  type PetitBacRejection,
  stopPetitBac,
  strikePetitBacRow,
  votePetitBacRow,
  writePetitBacLine
} from '@/domain/round/petit-bac-round'
import {
  type PuzzleMove,
  registerPuzzleMove
} from '@/domain/round/puzzles-round'
import { countRefusal } from '@/domain/round/round-refusals'
import {
  admitLateSeat,
  applyVerdict,
  clearLockouts,
  closeRound,
  controlClip,
  markClipEnded,
  elapsedRoundMs,
  everyoneHasPressed,
  everyoneIsDone,
  finishGame,
  holdReveal,
  isFinalRound,
  pauseRound,
  keepPlaying,
  registerAnswer,
  registerBuzz,
  registerLean,
  registerReflexPress,
  registerStake,
  releaseBuzz,
  restartGame,
  startAutoAdvanceHold
} from '@/domain/round/round-service'
import { endsOnTakes, registerRushTake } from '@/domain/round/rush-round'
import {
  addSlateItem,
  closeSlateItem,
  collectSheets,
  isSheetClosed,
  judgeSlateGroup,
  revealSlateKey,
  type SlateRejection,
  setSlateKey,
  showSlateItem,
  writeSlateLine
} from '@/domain/round/slate-round'
import {
  mergeThinkAlikeGroups,
  splitThinkAlikeGroup,
  type ThinkAlikeRejection
} from '@/domain/round/think-alike-round'
import { discardPoolIfStale } from '@/domain/round/track-pool'
import { env } from '@/env'
import { nowMs } from '@/infrastructure/clock'
import { newDeckId, newPlayerId } from '@/infrastructure/ids'
import { logger } from '@/infrastructure/logging/logger'
import { roomLogFields } from '@/infrastructure/logging/room-log-fields'
import { countryShapeOf } from '@/infrastructure/map/world-atlas'
import {
  type ChallengePick,
  keepChallengeAhead,
  redealChallenge
} from '@/infrastructure/questions/challenge-dealer'
import { isValidWord } from '@/infrastructure/questions/word-bank'
import {
  keepRoundFlags,
  recordServerReport
} from '@/infrastructure/reports/server-reports'
import { digestOf } from '@/infrastructure/secret-digest'

import type { Connection, Outbound, Socket } from './connection'
import {
  hostMustJudge,
  unseat,
  unseatConsolesThatMustJudge
} from './host-judging'
import {
  broadcastChat,
  sendError,
  sendPong,
  sendToWall,
  sendWelcome
} from './outbound'
import { isHostConnected, isSeatConnected, wallsOf } from './room-connections'
import {
  arrivalOf,
  closeRoomEngine,
  commitRoom,
  flushHeldBroadcast,
  publishRoom,
  type RoomEngine
} from './room-engine'
import {
  beginRound,
  holdRoundWhileHostIsAway,
  replaceUnplayableClip,
  resumeRoundForHost
} from './round-conductor'
import {
  HELLO_DEADLINE_MS,
  MAX_FRAME_LENGTH,
  MAX_HOST_FRAME_LENGTH,
  MAX_SOCKETS_PER_ROOM,
  MAX_SOCKETS_PER_SESSION,
  newSocketMeter,
  type SocketMeter,
  spendFrame
} from './socket-limits'

/** Everything `dispatch` can see: `hello` and `time.ping` are answered before it. */
type RoomActionMessage = Exclude<
  ClientMessage,
  { type: 'hello' } | { type: 'time.ping' }
>

/** Policy violation. The client shows the error it was just sent and stops retrying. */
const CLOSE_CODE_POLICY = 1008

/** The server is overloaded; the client reconnects on its usual backoff. */
const CLOSE_CODE_TRY_AGAIN_LATER = 1013

const ROUND_PLAY_MESSAGE_TYPES = new Set<ClientMessageType>([
  ...FLOOR_MESSAGE_TYPES,
  'player.lean',
  'slate.write',
  'petitbac.write'
])

/**
 * What still goes through while the host holds the room on pause: the table's
 * own business, and the exits. Everything else moves a round the room has
 * stopped looking at — a verdict alone would put its clock back on.
 */
const UNPAUSED_MESSAGE_TYPES = new Set<ClientMessageType>([
  'player.leave',
  'player.rename',
  'player.chooseTeam',
  'player.recolourTeam',
  'player.recolourSeat',
  'player.ready',
  'player.chat',
  'round.flag',
  'host.pause',
  'host.holdReveal',
  'host.adjustScore',
  'host.renameTeam',
  'host.recolourTeam',
  'host.recolourSeat',
  'host.moveSeat',
  'host.drawTeams',
  'host.updateSettings',
  'host.setDecks',
  'host.setOwnLines',
  'host.removePlayer',
  'host.dismissWall',
  'host.endGame',
  'host.closeRoom',
  'speaker.reportClip',
  'speaker.clipEnded'
])

const HOST_CLAIM_REFUSALS: Record<HostClaimError, string> = {
  host_already_connected: 'This room is already being hosted',
  host_reconnecting:
    'This room has just lost its console, which may still come back'
}

const reject = (
  outbound: Outbound,
  ws: Socket,
  code: Parameters<typeof sendError>[1]['code'],
  message: string
): void => {
  sendError(outbound, { code, fatal: true, message })
  ws.close(CLOSE_CODE_POLICY, code)
}

/** Notes the speaker's report of this round, and says whether it is its first. */
const isFirstClipReport = ({
  engine,
  roundId,
  sessionId
}: {
  engine: RoomEngine
  roundId: RoundId
  sessionId: SessionId
}): boolean => {
  if (engine.clipReportsKept?.roundId !== roundId) {
    engine.clipReportsKept = { reporters: new Set(), roundId }
  }

  const { reporters } = engine.clipReportsKept

  if (reporters.has(sessionId)) {
    return false
  }

  reporters.add(sessionId)

  return true
}

/**
 * A screen whose right ended by somebody else's frame: told why, unregistered
 * so no view reaches it, then closed. The client acts on the frame alone, but
 * a client that ignores it must keep nothing — a displaced console left
 * registered still read every answer and could close the room.
 */
const endConnection = (
  engine: RoomEngine,
  connection: Connection,
  refusal: { code: ProtocolErrorCode; message: string }
): void => {
  sendError(connection, { ...refusal, fatal: true })
  engine.connections.remove(connection)
  connection.close(CLOSE_CODE_POLICY, refusal.code)
}

/**
 * A session past its ceiling of sockets — see `MAX_SOCKETS_PER_SESSION`. The
 * oldest go, since the one that just said hello is the screen in somebody's
 * hand, and fatally: a tab told to reconnect would end the next oldest in
 * turn, and the tabs would take the room from each other for the evening.
 * The seat stays connected through the newcomer, which holds the same one.
 */
const endSurplusSessionSockets = (
  engine: RoomEngine,
  arrived: Connection
): void => {
  const others = engine.connections
    .all()
    .filter(
      (other) =>
        other !== arrived &&
        other.role === arrived.role &&
        other.sessionId === arrived.sessionId
    )
  const surplus = others.length - (MAX_SOCKETS_PER_SESSION - 1)

  for (const oldest of others.slice(0, Math.max(0, surplus))) {
    endConnection(engine, oldest, {
      code: 'opened_elsewhere',
      message: 'This seat was opened on another screen'
    })
  }
}

/**
 * A socket past `MAX_SOCKETS_PER_ROOM`, refused as it opens. Not fatal and
 * closed as _try again later_: an honest screen meeting it is one of a crowd
 * that is mostly dead sockets, which the hello deadline and the close of
 * each clear within seconds.
 */
export const refuseCrowdedSocket = (socket: Socket): void => {
  sendError(socket, {
    code: 'room_full',
    fatal: false,
    message: 'This room has too many screens open'
  })
  socket.close(CLOSE_CODE_TRY_AGAIN_LATER, 'room_full')
}

/**
 * The hello deadline, run `HELLO_DEADLINE_MS` after a socket opened. A hello
 * that was refused counts as one: a join form holds its socket open on
 * `nickname_taken` while a new name is typed, and a reconnect would only
 * send the taken one again.
 */
export const closeSilentSocket = (meter: SocketMeter, socket: Socket): void => {
  if (meter.hasSaidHello) {
    return
  }

  sendError(socket, {
    code: 'invalid_message',
    fatal: false,
    message: HELLO_DEADLINE_REFUSAL
  })
  socket.close(CLOSE_CODE_POLICY, 'invalid_message')
}

/**
 * A claim the token won, over a console that is still connected — the one case
 * where a socket that did nothing wrong is ended by somebody else's frame.
 *
 * Its seat is let go here, because the Durable Object hears nothing of a
 * socket it closed itself: left to the close, a seated console's seat would
 * stay connected with nobody behind it.
 *
 * Two tabs of one browser share a `sessionId` and are both left alone, which is
 * what lets a console be torn down and reopened without the room noticing.
 */
const displaceOtherConsoles = (engine: RoomEngine, sessionId: string): void => {
  const now = engine.now()

  for (const other of engine.connections.all()) {
    if (other.role !== 'host' || other.sessionId === sessionId) {
      continue
    }

    endConnection(engine, other, {
      code: 'host_already_connected',
      message: 'This room is being hosted from another screen'
    })

    const { playerId } = other

    if (playerId !== null && !isSeatConnected(engine, playerId)) {
      markPlayerDisconnected(engine.room, playerId, now)
      releaseBuzz({ now, playerId, room: engine.room })
    }
  }
}

const introduce = ({
  engine,
  message,
  outbound,
  wasClosedByHost,
  ws
}: {
  engine: RoomEngine | null
  message: HelloMessage
  /** The code names no room because its host closed it, not because it never held one. */
  wasClosedByHost: boolean
  outbound: Outbound
  ws: Socket
}): Connection | null => {
  if (message.protocolVersion !== PROTOCOL_VERSION) {
    reject(
      outbound,
      ws,
      'protocol_version_mismatch',
      'Reload the page to get the current build'
    )

    return null
  }

  if (wasClosedByHost) {
    reject(outbound, ws, 'room_closed', 'The host closed the room')

    return null
  }

  if (engine === null || engine.isClosed) {
    reject(
      outbound,
      ws,
      'room_not_found',
      'That room does not exist, or the game is over'
    )

    return null
  }

  const sessionId = message.sessionId ?? newSessionId()
  // The room knows every screen by this alone, so neither its storage nor a
  // wall id the console reads holds an id a screen could replay.
  const seatedAs = digestOf(sessionId)
  const hostWasConnected = isHostConnected(engine)
  const hostLeftAt = engine.room.hostLeftAt
  const seated =
    message.role === 'host'
      ? seatHost({
          engine,
          hostWasConnected,
          message,
          outbound,
          sessionId: seatedAs,
          ws
        })
      : message.role === 'wall'
        ? seatWall({ engine, message, outbound, sessionId: seatedAs, ws })
        : seatPlayer({ engine, message, outbound, sessionId: seatedAs, ws })

  if (seated === null) {
    return null
  }

  engine.connections.add(seated)

  // After registering, never before: the resumed round is broadcast with
  // `isHostConnected` already true, so no socket sees a frame saying the room
  // is running and the host is gone. And only when the room had no console at
  // all — a second tab is not a host coming back, and resuming a round nothing
  // ever held rewinds its clock and restarts the countdown on every screen.
  if (seated.role === 'host' && !hostWasConnected) {
    resumeRoundForHost(engine)
  }

  sendWelcome(seated, { engine, sessionId })
  publishRoom(engine)
  logger.info('Socket joined', {
    ...roomLogFields(engine.room),
    role: seated.role
  })

  if (seated.role === 'host' && !hostWasConnected && hostLeftAt !== null) {
    logger.info('Host came back', {
      ...roomLogFields(engine.room),
      awayMs: engine.now() - hostLeftAt
    })
  }

  return seated
}

const isAdmittedWall = (
  { hostToken, wallKey }: HelloMessage,
  room: Room
): boolean =>
  (wallKey !== undefined && isWallKeyOf({ digest: digestOf(wallKey), room })) ||
  (hostToken !== undefined &&
    isSameDigest(digestOf(hostToken), room.hostTokenDigest))

/**
 * The room's own screen. Its key is the whole of its admission — or the token,
 * when the device hosting the room opens a wall itself, or a wall paired
 * before keys holds it: it carries the clip, whose URL names the track, so the
 * room code alone does not open one. It claims nothing — the console keeps the
 * room, and a wall arriving or leaving neither displaces it nor freezes or
 * resumes a round.
 */
const seatWall = ({
  engine,
  message,
  outbound,
  sessionId,
  ws
}: {
  engine: RoomEngine
  message: HelloMessage
  outbound: Outbound
  sessionId: string
  ws: Socket
}): Connection | null => {
  if (!isAdmittedWall(message, engine.room)) {
    reject(
      outbound,
      ws,
      'wall_not_paired',
      'Pair this screen from the device hosting the room'
    )

    return null
  }

  return {
    aspect: null,
    close: ws.close,
    isSpeaker: false,
    number: freeWallNumber(wallsOf(engine)),
    playerId: null,
    role: 'wall',
    send: outbound.send,
    sessionId
  }
}

/**
 * A host who names themselves takes a seat as well as the room. One phone in
 * the middle of a table is both the speaker and a player, and doing it on one
 * socket is what lets the server know — which is what makes withholding the
 * answer from them enforceable rather than a promise.
 *
 * So does one asking a guest's seat, and one whose session already holds a
 * seat keeps it whatever the hello says: a guest's seat has no name for a
 * reloaded console to replay, and the player taking the room over from their
 * own seat keeps that seat.
 */
const seatHost = ({
  engine,
  hostWasConnected,
  message,
  outbound,
  sessionId,
  ws
}: {
  engine: RoomEngine
  hostWasConnected: boolean
  message: HelloMessage
  outbound: Outbound
  sessionId: string
  ws: Socket
}): Connection | null => {
  const { room } = engine
  const claimed = claimHost({
    hostTokenDigest:
      message.hostToken === undefined ? null : digestOf(message.hostToken),
    isHostConnected: hostWasConnected,
    now: engine.now(),
    room,
    sessionId
  })

  if (claimed.status === 'failure') {
    reject(outbound, ws, claimed.error, HOST_CLAIM_REFUSALS[claimed.error])

    return null
  }

  displaceOtherConsoles(engine, sessionId)

  const asksSeat =
    message.nickname !== undefined ||
    message.takesGuestSeat === true ||
    [...room.players.values()].some((held) => held.sessionId === sessionId)
  const seat =
    !asksSeat || hostMustJudge(room)
      ? null
      : joinAsPlayer({
          askedPiece: askedPieceOf(message),
          newPlayerId: newPlayerId(),
          nickname: message.nickname ?? null,
          now: engine.now(),
          room,
          sessionId
        })

  if (seat?.status === 'success') {
    placeArrivingSeat(room, seat.data)
    admitLateSeat({ now: engine.now(), playerId: seat.data.id, room })
  }

  // The console's seat form offers no seat to take back: a name held by an
  // away seat is a name taken, as the ghost a displaced console left is.
  if (seat?.status === 'failure') {
    sendError(outbound, {
      code:
        seat.error === 'nickname_of_away_seat' ? 'nickname_taken' : seat.error,
      fatal: false,
      message: 'That seat could not be taken'
    })
  }

  // The registration that makes `isHostConnected` true happens after this
  // returns, so the round is put back on the clock by the caller rather than
  // here — see where the connection is registered.
  return {
    close: ws.close,
    playerId: seat?.status === 'success' ? seat.data.id : null,
    role: 'host',
    send: outbound.send,
    sessionId
  }
}

const JOIN_REFUSALS: Record<JoinError, string> = {
  nickname_of_away_seat: 'That name is a seat whose screen went away',
  nickname_taken: 'Someone already took that name',
  room_full: 'This room is full',
  room_plays_aloud: 'This table answers aloud, with no phone'
}

/**
 * A refused join is deliberately non-fatal: the socket stays open so the join
 * form can send another `hello` with a different nickname, instead of making
 * the player reconnect to be told the same thing.
 */
const seatPlayer = ({
  engine,
  message,
  outbound,
  sessionId,
  ws
}: {
  engine: RoomEngine
  message: HelloMessage
  outbound: Outbound
  sessionId: string
  ws: Socket
}): Connection | null => {
  const joined = joinAsPlayer({
    askedPiece: askedPieceOf(message),
    newPlayerId: newPlayerId(),
    nickname: message.nickname ?? null,
    now: engine.now(),
    room: engine.room,
    sessionId,
    takesBackAwaySeat: message.takesBackAwaySeat === true
  })

  if (joined.status === 'failure') {
    sendError(outbound, {
      code: joined.error,
      fatal: false,
      message: JOIN_REFUSALS[joined.error]
    })

    return null
  }

  placeArrivingSeat(engine.room, joined.data)
  admitLateSeat({
    now: engine.now(),
    playerId: joined.data.id,
    room: engine.room
  })

  return {
    close: ws.close,
    playerId: joined.data.id,
    role: 'player',
    send: outbound.send,
    sessionId
  }
}

/**
 * The `default` of every frame switch. Its `never` makes the compiler name a
 * frame type added without a case; at runtime the schema has already refused
 * any type it does not know, so a line here means a case went missing.
 */
const answerUnhandledFrame = ({
  frame,
  outbound
}: {
  frame: never
  outbound: Outbound
}): void => {
  const unhandled: unknown = frame

  logger.error('Unhandled frame type', {
    type:
      typeof unhandled === 'object' && unhandled !== null && 'type' in unhandled
        ? String(unhandled.type)
        : null
  })
  sendError(outbound, {
    code: 'invalid_message',
    fatal: false,
    message: 'Nothing on the server handles this frame'
  })
}

const dispatch = ({
  active,
  engine,
  message,
  outbound,
  ws
}: {
  active: Connection
  engine: RoomEngine
  message: RoomActionMessage
  outbound: Outbound
  ws: Socket
}): void => {
  // The session as well as the role: a host frame from a console the token
  // displaced is refused even if it reaches the room before the close does.
  if (
    HOST_ONLY_MESSAGE_TYPES.has(message.type) &&
    (active.role !== 'host' || active.sessionId !== engine.room.hostSessionId)
  ) {
    sendError(outbound, {
      code: 'host_only_action',
      fatal: false,
      message: 'Only the host can do that'
    })

    return
  }

  if (engine.isClosed) {
    reject(outbound, ws, 'room_not_found', 'The room is gone')

    return
  }

  // `holdRoundWhileHostIsAway` freezes every deadline, and until this gate
  // existed that was the whole freeze: the floor could still answer its way to
  // the end of a round nobody was there to hear, which armed the next clip for
  // an empty console. The player's screen draws the pause on its own; a client
  // refusing is not the server deciding.
  if (FLOOR_MESSAGE_TYPES.has(message.type) && !isHostConnected(engine)) {
    sendError(outbound, {
      code: 'host_away',
      fatal: false,
      message: 'The room is on hold until the host is back'
    })

    return
  }

  if (
    engine.room.round?.isPaused === true &&
    !UNPAUSED_MESSAGE_TYPES.has(message.type)
  ) {
    sendError(outbound, {
      code: 'room_paused',
      fatal: false,
      message: 'The host has paused the room'
    })

    return
  }

  const { room } = engine
  const now = engine.now()

  if (
    active.role === 'host' &&
    active.playerId !== null &&
    ROUND_PLAY_MESSAGE_TYPES.has(message.type) &&
    isRoundJudgedByConsole(room)
  ) {
    sendError(outbound, {
      code: 'judging_round',
      fatal: false,
      message: 'The console judges this round'
    })

    return
  }

  switch (message.type) {
    case 'player.leave': {
      depart(active, engine)
      break
    }
    case 'player.rename': {
      rename(message.nickname, active, outbound, engine)
      break
    }
    case 'player.chooseTeam': {
      pickTeam(message.teamId, active, outbound, engine)
      break
    }
    case 'player.recolourTeam': {
      recolourOwnTeam(message.colour, active, outbound, engine)
      break
    }
    case 'player.recolourSeat': {
      repaintSeat({
        engine,
        outbound,
        piece: { colour: message.colour, head: message.head },
        playerId: active.playerId
      })
      break
    }
    case 'player.ready': {
      sayReady(message.isReady, active, outbound, engine)
      break
    }
    case 'player.chat': {
      sayToTable(message.content, active, engine)
      break
    }
    case 'round.flag': {
      flagForReview(message, active, outbound, engine)
      break
    }
    case 'player.buzz': {
      buzz(message.roundId, active, outbound, engine)
      break
    }
    case 'lights.tap': {
      tapLight(message, active, outbound, engine)
      break
    }
    case 'pairsbrawl.flip': {
      flipPairs(message, active, outbound, engine)
      break
    }
    case 'puzzles.slide': {
      movePuzzle({
        active,
        board: message.board,
        engine,
        outbound,
        play: { move: message.move, puzzle: 'slidingBlocks' },
        roundId: message.roundId,
        step: message.step
      })
      break
    }
    case 'puzzles.turn': {
      movePuzzle({
        active,
        board: message.board,
        engine,
        outbound,
        play: { move: message.move, puzzle: 'pipes' },
        roundId: message.roundId,
        step: message.step
      })
      break
    }
    case 'puzzles.place': {
      movePuzzle({
        active,
        board: message.board,
        engine,
        outbound,
        play: { move: message.move, puzzle: 'tiling' },
        roundId: message.roundId,
        step: message.step
      })
      break
    }
    case 'puzzles.shift': {
      movePuzzle({
        active,
        board: message.board,
        engine,
        outbound,
        play: { move: message.move, puzzle: 'slidingTiles' },
        roundId: message.roundId,
        step: message.step
      })
      break
    }
    case 'player.answer': {
      answer(message, active, outbound, engine)
      break
    }
    case 'player.lean': {
      lean(message, active, outbound, engine)
      break
    }
    case 'player.stake': {
      stake(message, active, outbound, engine)
      break
    }
    case 'slate.write': {
      writeLine(message, active, outbound, engine)
      break
    }
    case 'blacksquare.tick': {
      tick(message, active, outbound, engine)
      break
    }
    case 'petitbac.write':
    case 'petitbac.stop':
    case 'petitbac.vote':
    case 'petitbac.doneVoting': {
      playPetitBac(message, active, outbound, engine)
      break
    }
    case 'host.nextCategory': {
      answerPetitBacFrame({
        engine,
        outbound,
        refusal: 'The vote has moved on',
        result: nextPetitBacCategory({
          categoryIndex: message.categoryIndex,
          now,
          room,
          roundId: message.roundId
        })
      })
      break
    }
    case 'host.strikeRow': {
      answerPetitBacFrame({
        engine,
        outbound,
        refusal: 'That word cannot be struck out now',
        result: strikePetitBacRow({
          categoryIndex: message.categoryIndex,
          isStruck: message.isStruck,
          now,
          room,
          roundId: message.roundId,
          rowKey: message.rowKey
        })
      })
      break
    }
    case 'host.mergeGroups': {
      answerThinkAlikeFrame({
        engine,
        outbound,
        refusal: 'Those answers cannot be merged now',
        result: mergeThinkAlikeGroups({
          from: message.from,
          into: message.into,
          now,
          room,
          roundId: message.roundId
        })
      })
      break
    }
    case 'host.splitGroup': {
      answerThinkAlikeFrame({
        engine,
        outbound,
        refusal: 'That answer cannot be taken back out now',
        result: splitThinkAlikeGroup({
          key: message.key,
          now,
          room,
          roundId: message.roundId
        })
      })
      break
    }
    case 'host.cancelStop': {
      answerPetitBacFrame({
        engine,
        outbound,
        refusal: 'The stop can no longer be taken back',
        result: cancelPetitBacStop({ now, room, roundId: message.roundId })
      })
      break
    }
    case 'host.startRound': {
      start({
        challenge: {
          at: message.challengeAt,
          isSaidAloud: message.isChallengeSaidAloud,
          text: message.challengeText
        },
        engine,
        innerclockTargetSeconds: message.innerclockTargetSeconds,
        outbound,
        slateKeys: message.slateKeys
      })
      break
    }
    case 'host.addItem': {
      answerSlateFrame({
        engine,
        outbound,
        refusal: 'No item can be added now',
        result: addSlateItem({ now, room, roundId: message.roundId })
      })
      break
    }
    case 'host.setItemKey': {
      answerSlateFrame({
        engine,
        outbound,
        refusal: 'That key cannot be noted now',
        result: setSlateKey({
          itemIndex: message.itemIndex,
          key: message.key,
          now,
          room,
          roundId: message.roundId
        })
      })
      break
    }
    case 'host.revealItemKey': {
      answerSlateFrame({
        engine,
        outbound,
        refusal: 'That key cannot be revealed now',
        result: revealSlateKey({
          itemIndex: message.itemIndex,
          now,
          room,
          roundId: message.roundId
        })
      })
      break
    }
    case 'host.closeItem': {
      answerSlateFrame({
        engine,
        outbound,
        refusal: 'That item cannot be closed now',
        result: closeSlateItem({
          itemIndex: message.itemIndex,
          now,
          room,
          roundId: message.roundId
        })
      })
      break
    }
    case 'host.collectSheets': {
      answerSlateFrame({
        engine,
        outbound,
        refusal: 'There is no open item to collect',
        result: collectSheets({ now, room, roundId: message.roundId })
      })
      break
    }
    case 'host.showItem': {
      answerSlateFrame({
        engine,
        outbound,
        refusal: 'That item cannot be shown now',
        result: showSlateItem({
          itemIndex: message.itemIndex,
          now,
          room,
          roundId: message.roundId
        })
      })
      break
    }
    case 'host.judgeGroup': {
      answerSlateFrame({
        engine,
        outbound,
        refusal: 'That verdict does not apply any more',
        result: judgeSlateGroup({
          groupKey: message.groupKey,
          isCorrect: message.verdict.isCorrect,
          itemIndex: message.itemIndex,
          now,
          room,
          roundId: message.roundId
        })
      })
      break
    }
    case 'host.drawTeams': {
      answerTeamFrame({
        engine,
        outbound,
        result: drawTeams({ assignment: message.assignment, now, room })
      })
      break
    }
    case 'host.renameTeam': {
      answerTeamFrame({
        engine,
        outbound,
        result: renameTeam({
          name: message.name,
          now,
          room,
          teamId: message.teamId
        })
      })
      break
    }
    case 'host.recolourTeam': {
      answerTeamFrame({
        engine,
        outbound,
        result: recolourTeam({
          colour: message.colour,
          now,
          room,
          teamId: message.teamId
        })
      })
      break
    }
    case 'host.recolourSeat': {
      repaintSeat({
        engine,
        outbound,
        piece: { colour: message.colour, head: message.head },
        playerId: message.playerId
      })
      break
    }
    case 'host.moveSeat': {
      answerTeamFrame({
        engine,
        outbound,
        result: moveSeat({
          now,
          playerId: message.playerId,
          room,
          teamId: message.teamId
        })
      })
      break
    }
    case 'host.adjustScore': {
      answerTeamFrame({
        engine,
        outbound,
        result: adjustScore({
          change: message.change,
          now,
          room,
          target: message.target
        })
      })
      break
    }
    case 'host.awardPlaces': {
      answerChallengeFrame({
        engine,
        outbound,
        result: awardChallengePlaces({
          now,
          places: message.places,
          room,
          roundId: message.roundId
        })
      })
      break
    }
    case 'host.awardTeams': {
      answerChallengeFrame({
        engine,
        outbound,
        result: awardTeams({
          now,
          room,
          roundId: message.roundId,
          verdicts: message.verdicts
        })
      })
      break
    }
    case 'host.judge': {
      judge(message, outbound, engine)
      break
    }
    case 'host.reveal': {
      reveal(message.roundId, outbound, engine)
      break
    }
    case 'host.clearLockouts': {
      reopenFloor(message.roundId, outbound, engine)
      break
    }
    case 'host.controlClip': {
      steerClip(message, outbound, engine)
      break
    }
    case 'host.pause': {
      pause(message, outbound, engine)
      break
    }
    case 'host.holdReveal': {
      keepReveal(message, outbound, engine)
      break
    }
    case 'host.nextRound': {
      advance({
        challenge: {
          at: message.challengeAt,
          isSaidAloud: message.isChallengeSaidAloud,
          text: message.challengeText
        },
        engine,
        innerclockTargetSeconds: message.innerclockTargetSeconds,
        isDuel: message.isDuel ?? false,
        outbound
      })
      break
    }
    case 'host.redealChallenge': {
      redeal(message.at ?? 0, outbound, engine)
      break
    }
    case 'host.endGame': {
      end(engine)
      break
    }
    case 'host.playAgain': {
      replay(outbound, engine)
      break
    }
    case 'host.keepPlaying': {
      playOn(outbound, engine)
      break
    }
    case 'host.changeGame': {
      changeGame(outbound, engine)
      break
    }
    case 'host.removePlayer': {
      evict(message.playerId, engine)
      break
    }
    case 'host.closeRoom': {
      disband(engine)
      break
    }
    case 'host.chooseSpeaker': {
      room.sound.speaker = message.speaker
      touch(room, now)
      publishRoom(engine)
      break
    }
    case 'speaker.reportClip': {
      reportClip({ active, engine, message })
      break
    }
    case 'speaker.clipEnded': {
      if (
        isSpeaker({ active, engine }) &&
        markClipEnded({
          now: engine.now(),
          room: engine.room,
          roundId: message.roundId
        })
      ) {
        publishRoom(engine)
      }
      break
    }
    case 'host.testSound': {
      testSound({ engine, outbound, url: message.url })
      break
    }
    case 'host.stopSoundTest': {
      const speaking = wallsOf(engine).find((wall) => wall.isSpeaker)

      if (speaking !== undefined) {
        sendToWall(speaking, { type: 'wall.stopSoundTest' })
      }
      break
    }
    case 'host.identifyWalls': {
      for (const wall of wallsOf(engine)) {
        sendToWall(wall, { type: 'wall.identify' })
      }
      break
    }
    case 'wall.reportShape': {
      // Rounded to a hundredth so a wall dragged to resize publishes the room
      // only when its shape moved enough to be redrawn.
      const aspect = Math.round(message.aspect * 100) / 100

      if (active.role === 'wall' && active.aspect !== aspect) {
        active.aspect = aspect
        publishRoom(engine)
      }
      break
    }
    case 'speaker.reportSoundCheck': {
      const isAwaited =
        active.role === 'wall' &&
        active.isSpeaker &&
        engine.soundCheckSent === message.checkId

      if (isAwaited) {
        room.sound.soundCheck = {
          checkId: message.checkId,
          outcome: message.outcome
        }
        publishRoom(engine)
      }
      break
    }
    case 'host.setVolume': {
      room.sound.volume = message.volume
      touch(room, now)
      publishRoom(engine)
      break
    }
    case 'host.dismissWall': {
      dismissWalls(engine)
      break
    }
    case 'host.updateSettings': {
      reconfigure(message.settings, outbound, engine)
      break
    }
    case 'host.setDecks': {
      loadDecks({ decks: message.decks, engine, outbound })
      break
    }
    case 'host.setOwnLines': {
      room.ownLines = message.ownLines
      keepChallengeAhead(room)
      touch(room, now)
      publishRoom(engine)
      break
    }
    default: {
      answerUnhandledFrame({ frame: message, outbound })
    }
  }
}

/**
 * The slate's host frames all end the same way: refused with the code the
 * room gave, or published. None of them sets a deadline — the sheet has none.
 */
const answerSlateFrame = ({
  engine,
  outbound,
  refusal,
  result
}: {
  engine: RoomEngine
  outbound: Outbound
  refusal: string
  result: Result<void, SlateRejection>
}): void => {
  if (result.status === 'failure') {
    sendError(outbound, {
      code: result.error,
      fatal: false,
      message: refusal
    })

    return
  }

  publishRoom(engine)
}

/**
 * A Petit Bac frame is refused with the room's code, or published. A stop
 * arms no timer here: the grace is the round's deadline, re-read as the room
 * is committed.
 */
const answerPetitBacFrame = ({
  engine,
  outbound,
  refusal,
  result
}: {
  engine: RoomEngine
  outbound: Outbound
  refusal: string
  result: Result<void, PetitBacRejection>
}): void => {
  if (result.status === 'failure') {
    sendError(outbound, {
      code: result.error,
      fatal: false,
      message: refusal
    })

    return
  }

  publishRoom(engine)
}

const answerThinkAlikeFrame = ({
  engine,
  outbound,
  refusal,
  result
}: {
  engine: RoomEngine
  outbound: Outbound
  refusal: string
  result: Result<void, ThinkAlikeRejection>
}): void => {
  if (result.status === 'failure') {
    sendError(outbound, {
      code: result.error,
      fatal: false,
      message: refusal
    })

    return
  }

  publishRoom(engine)
}

const playPetitBac = (
  message: Extract<
    ClientMessage,
    {
      type:
        | 'petitbac.doneVoting'
        | 'petitbac.stop'
        | 'petitbac.vote'
        | 'petitbac.write'
    }
  >,
  active: Connection,
  outbound: Outbound,
  engine: RoomEngine
): void => {
  const playerId = active.playerId

  if (playerId === null) {
    sendError(outbound, {
      code: 'invalid_message',
      fatal: false,
      message: 'Only a seated player holds a sheet'
    })

    return
  }

  const { room } = engine
  const now = engine.now()
  const { roundId } = message

  switch (message.type) {
    case 'petitbac.write': {
      const written = writePetitBacLine({
        answer: message.answer,
        categoryIndex: message.categoryIndex,
        now,
        playerId,
        room,
        roundId
      })

      if (written.status === 'failure') {
        sendError(outbound, {
          code: written.error,
          fatal: false,
          message: 'That line was not saved'
        })
      } else if (written.data.movesProgress) {
        publishRoom(engine)
      } else {
        // A screen sends its lines as they are typed, and broadcasting each
        // one would tell every screen nothing it shows, keystroke by keystroke.
        commitRoom(engine)
      }

      break
    }
    case 'petitbac.stop': {
      answerPetitBacFrame({
        engine,
        outbound,
        refusal: 'The stop was not called',
        result: stopPetitBac({ now, playerId, room, roundId })
      })
      break
    }
    case 'petitbac.vote': {
      answerPetitBacFrame({
        engine,
        outbound,
        refusal: 'That vote was not kept',
        result: votePetitBacRow({
          categoryIndex: message.categoryIndex,
          now,
          playerId,
          refuses: message.refuses,
          room,
          roundId,
          rowKey: message.rowKey
        })
      })
      break
    }
    case 'petitbac.doneVoting': {
      answerPetitBacFrame({
        engine,
        outbound,
        refusal: 'The vote has moved on',
        result: finishPetitBacVote({
          categoryIndex: message.categoryIndex,
          now,
          playerId,
          room,
          roundId
        })
      })
      break
    }
    default: {
      answerUnhandledFrame({ frame: message, outbound })
    }
  }
}

/** A placement is refused with the room's code, or published with the reveal it ends in. */
const answerChallengeFrame = ({
  engine,
  outbound,
  result
}: {
  engine: RoomEngine
  outbound: Outbound
  result: Result<void, ChallengeRejection>
}): void => {
  if (result.status === 'failure') {
    sendError(outbound, {
      code: result.error,
      fatal: false,
      message: 'That placement cannot be given now'
    })

    return
  }

  publishRoom(engine)
}

/** Every team frame ends the same way: refused with the room's code, or published. */
const answerTeamFrame = ({
  engine,
  outbound,
  result
}: {
  engine: RoomEngine
  outbound: Outbound
  result: Result<void, TeamRejection | 'invalid_message'>
}): void => {
  if (result.status === 'failure') {
    sendError(outbound, {
      code: result.error,
      fatal: false,
      message: 'The teams cannot change that way now'
    })

    return
  }

  publishRoom(engine)
}

const SEAT_RECOLOUR_REFUSALS: Record<'colour_taken' | 'wrong_phase', string> = {
  colour_taken: 'Another seat already stands as that piece',
  wrong_phase: 'A pawn keeps its piece while a round plays'
}

/** The piece a `hello` asks for a new seat, its head round when it names none. */
const askedPieceOf = (message: HelloMessage): PawnPiece | null =>
  message.pawnColour === undefined
    ? null
    : { colour: message.pawnColour, head: message.pawnHead ?? 'round' }

const repaintSeat = ({
  engine,
  outbound,
  piece,
  playerId
}: {
  engine: RoomEngine
  outbound: Outbound
  piece: PawnPiece
  playerId: PlayerId | null
}): void => {
  const participant =
    playerId === null ? undefined : engine.room.players.get(playerId)

  if (participant === undefined) {
    sendError(outbound, {
      code: 'invalid_message',
      fatal: false,
      message: 'Only a seat has a pawn to repaint'
    })

    return
  }

  const repainted = recolourSeat({
    now: engine.now(),
    participant,
    piece,
    room: engine.room
  })

  if (repainted.status === 'failure') {
    sendError(outbound, {
      code: repainted.error,
      fatal: false,
      message: SEAT_RECOLOUR_REFUSALS[repainted.error]
    })

    return
  }

  publishRoom(engine)
}

const recolourOwnTeam = (
  colour: number,
  active: Connection,
  outbound: Outbound,
  engine: RoomEngine
): void => {
  const teamId =
    active.playerId === null
      ? null
      : (engine.room.players.get(active.playerId)?.teamId ?? null)

  if (teamId === null) {
    sendError(outbound, {
      code: 'teams_locked',
      fatal: false,
      message: 'Only a seat in a team repaints it'
    })

    return
  }

  answerTeamFrame({
    engine,
    outbound,
    result: recolourTeam({
      colour,
      now: engine.now(),
      room: engine.room,
      teamId
    })
  })
}

const pickTeam = (
  teamId: string,
  active: Connection,
  outbound: Outbound,
  engine: RoomEngine
): void => {
  const participant =
    active.playerId === null
      ? undefined
      : engine.room.players.get(active.playerId)

  if (participant === undefined) {
    sendError(outbound, {
      code: 'invalid_message',
      fatal: false,
      message: 'Only a seated player joins a team'
    })

    return
  }

  const picked = chooseTeam({
    now: engine.now(),
    participant,
    room: engine.room,
    teamId
  })

  // The round waited for no team: what is left of it is measured again.
  if (picked.status === 'success') {
    engine.room.round?.lateSeatIds.delete(participant.id)
    admitLateSeat({
      now: engine.now(),
      playerId: participant.id,
      room: engine.room
    })
  }

  answerTeamFrame({ engine, outbound, result: picked })
}

/**
 * A screen asking for the revealed question to be looked at again, or taking
 * that back. Only on the reveal of a game serving its own content, once per
 * seat — the console counting as one — and nothing kept but the count.
 */
const flagForReview = (
  { isFlagged, roundId }: { isFlagged: boolean; roundId: string },
  active: Connection,
  outbound: Outbound,
  engine: RoomEngine
): void => {
  const { round } = engine.room
  const flagger = active.role === 'host' ? 'console' : (active.playerId ?? null)

  if (
    flagger === null ||
    round === null ||
    round.id !== roundId ||
    !round.revealed ||
    !hasAQuestionToReview(round.content.kind)
  ) {
    sendError(outbound, {
      code: 'invalid_message',
      fatal: false,
      message: 'Only a revealed question of the game is flagged'
    })

    return
  }

  if (round.reviewFlags.has(flagger) === isFlagged) {
    return
  }

  if (isFlagged) {
    round.reviewFlags.add(flagger)
  } else {
    round.reviewFlags.delete(flagger)
  }

  engine.background(
    keepRoundFlags({ flags: round.reviewFlags.size, roundId: round.id })
  )
  publishRoom(engine)
}

/**
 * Refusals go to the connection rather than to the frame's outbound, whose
 * refusals are counted on the round in play: a chat is none of its business.
 */
const sayToTable = (
  content: ChatContent,
  active: Connection,
  engine: RoomEngine
): void => {
  const { playerId } = active

  if (playerId === null) {
    sendError(active, {
      code: 'invalid_message',
      fatal: false,
      message: 'Only a seated player talks to the table'
    })

    return
  }

  const { phase, settings } = engine.room

  if (!isChatAccepted({ chat: settings.chat, content, phase })) {
    sendError(active, {
      code: 'wrong_phase',
      fatal: false,
      message: 'The host does not let that be said now'
    })

    return
  }

  const now = engine.now()
  const lastAt = engine.chattedAt.get(playerId)

  if (lastAt !== undefined && now - lastAt < CHAT_COOLDOWN_MS) {
    sendError(active, {
      code: 'chat_too_fast',
      fatal: false,
      message: 'Wait a moment between two messages'
    })

    return
  }

  engine.chattedAt.set(playerId, now)
  broadcastChat(engine, { content, playerId })
}

const sayReady = (
  isReady: boolean,
  active: Connection,
  outbound: Outbound,
  engine: RoomEngine
): void => {
  const participant =
    active.playerId === null
      ? undefined
      : engine.room.players.get(active.playerId)

  if (participant === undefined) {
    sendError(outbound, {
      code: 'invalid_message',
      fatal: false,
      message: 'Only a seated player says it is ready'
    })

    return
  }

  const marked = markReady({
    isReady,
    now: engine.now(),
    participant,
    room: engine.room
  })

  if (marked.status === 'failure') {
    sendError(outbound, {
      code: marked.error,
      fatal: false,
      message: 'A round is under way; say it between two rounds'
    })

    return
  }

  publishRoom(engine)
}

const writeLine = (
  message: Extract<ClientMessage, { type: 'slate.write' }>,
  active: Connection,
  outbound: Outbound,
  engine: RoomEngine
): void => {
  if (active.playerId === null) {
    sendError(outbound, {
      code: 'invalid_message',
      fatal: false,
      message: 'Only a seated player holds a sheet'
    })

    return
  }

  answerSlateFrame({
    engine,
    outbound,
    refusal: 'That line was not saved',
    result: writeSlateLine({
      answer: message.answer,
      itemIndex: message.itemIndex,
      now: engine.now(),
      playerId: active.playerId,
      room: engine.room,
      roundId: message.roundId
    })
  })
}

const tick = (
  message: Extract<ClientMessage, { type: 'blacksquare.tick' }>,
  active: Connection,
  outbound: Outbound,
  engine: RoomEngine
): void => {
  const { room } = engine

  if (active.playerId === null) {
    sendError(outbound, {
      code: 'invalid_message',
      fatal: false,
      message: 'Only a seated player keeps a list'
    })

    return
  }

  const ticked = tickSpokenCell({
    cell: message.cell,
    isTicked: message.isTicked,
    playerId: active.playerId,
    room,
    roundId: message.roundId
  })

  if (ticked.status === 'failure') {
    sendError(outbound, {
      code: ticked.error,
      fatal: false,
      message: 'That tick was not kept'
    })

    return
  }

  if (ticked.data.closes) {
    closeRound(room, engine.now())
  } else {
    touch(room, engine.now())
  }

  publishRoom(engine)
}

/**
 * The one frame that never publishes: a tap moves its seat's count, and the
 * round sends every screen the counts on a tick (`LIGHTS_PUBLISH_TICK_MS`).
 * Only the tap that arms that tick commits, so the room's wake is set for it.
 */
const tapLight = (
  message: Extract<ClientMessage, { type: 'lights.tap' }>,
  active: Connection,
  outbound: Outbound,
  engine: RoomEngine
): void => {
  if (active.playerId === null) {
    sendError(outbound, {
      code: 'invalid_message',
      fatal: false,
      message: 'Only a seated player chases the lights'
    })

    return
  }

  const tapped = registerLightsTap({
    cell: message.cell,
    now: arrivalOf(engine),
    playerId: active.playerId,
    room: engine.room,
    roundId: message.roundId,
    step: message.step
  })

  if (tapped.status === 'failure') {
    sendError(outbound, {
      code: tapped.error,
      fatal: false,
      message: 'That tap was not counted'
    })

    return
  }

  if (tapped.data.armsPublish) {
    commitRoom(engine)
  }
}

/**
 * A press on a card is taken on arrival; every screen is sent the board on the
 * publish tick it arms. A turned card always commits the room: the press
 * that wins the last pair moves the round's end.
 */
const flipPairs = (
  message: Extract<ClientMessage, { type: 'pairsbrawl.flip' }>,
  active: Connection,
  outbound: Outbound,
  engine: RoomEngine
): void => {
  if (active.playerId === null) {
    sendError(outbound, {
      code: 'invalid_message',
      fatal: false,
      message: 'Only a seated player turns a card'
    })

    return
  }

  const { room } = engine
  const now = arrivalOf(engine)
  const flipped = registerPairsFlip({
    at: room.round === null ? 0 : elapsedRoundMs(room.round, now),
    card: message.card,
    now,
    playerId: active.playerId,
    room,
    roundId: message.roundId
  })

  if (flipped.status === 'failure') {
    sendError(outbound, {
      code: flipped.error,
      fatal: false,
      message: 'That card was not turned'
    })

    return
  }

  if (flipped.data.isTurned) {
    commitRoom(engine)
  }
}

/**
 * A move — a slide, a press — is kept and stored, and no screen is sent a
 * frame for it: the seat applied it already, and nobody else reads a board. A
 * clear moves the seat to its next board, which every screen shows, and may
 * be the last the round waited for. A refusal sends the room again, so the
 * seat's screen drops the move and goes back to the server's board.
 */
const movePuzzle = ({
  active,
  board,
  engine,
  outbound,
  play,
  roundId,
  step
}: {
  active: Connection
  board: number
  engine: RoomEngine
  outbound: Outbound
  play: PuzzleMove
  roundId: RoundId
  step: number
}): void => {
  if (active.playerId === null) {
    sendError(outbound, {
      code: 'invalid_message',
      fatal: false,
      message: 'Only a seated player solves the boards'
    })

    return
  }

  const { room } = engine
  const now = arrivalOf(engine)
  const slid = registerPuzzleMove({
    board,
    elapsedMs: room.round === null ? 0 : elapsedRoundMs(room.round, now),
    now,
    play,
    playerId: active.playerId,
    room,
    roundId,
    step
  })

  if (slid.status === 'failure') {
    sendError(outbound, {
      code: slid.error,
      fatal: false,
      message: 'That move was not taken'
    })

    if (slid.error === 'illegal_move') {
      publishRoom(engine)
    }

    return
  }

  if (!slid.data.cleared) {
    commitRoom(engine)

    return
  }

  if (everyoneIsDone(room, engine.now())) {
    closeRound(room, engine.now())
  }

  publishRoom(engine)
}

const buzz = (
  roundId: RoundId,
  active: Connection,
  outbound: Outbound,
  engine: RoomEngine
): void => {
  // The seat, not the role: a host running the room from the phone in the
  // middle of the table holds both.
  if (active.playerId === null) {
    sendError(outbound, {
      code: 'invalid_message',
      fatal: false,
      message: 'Only a seated player holds a buzzer'
    })

    return
  }

  // The same frame, a different race: a reflex press takes no floor and waits
  // for no judge, so it settles on the presses rather than on a verdict.
  if (engine.room.round?.content.kind === 'reflex') {
    press({ engine, outbound, playerId: active.playerId, roundId })

    return
  }

  // A count stopping, which takes no floor either: the round waits for every
  // seat's own and settles on their gaps to the target.
  if (engine.room.round?.content.kind === 'innerclock') {
    stopCount({ engine, outbound, playerId: active.playerId, roundId })

    return
  }

  // A take, which takes no floor either: paid what the pot held at its stamp,
  // and the round settles on the takes or on the burst.
  if (engine.room.round?.content.kind === 'rush') {
    take({ engine, outbound, playerId: active.playerId, roundId })

    return
  }

  const registered = registerBuzz({
    now: arrivalOf(engine),
    playerId: active.playerId,
    room: engine.room,
    roundId
  })

  if (registered.status === 'failure') {
    sendError(outbound, {
      code: registered.error,
      fatal: false,
      message: 'That buzz was not accepted'
    })

    return
  }

  publishRoom(engine)
}

const press = ({
  engine,
  outbound,
  playerId,
  roundId
}: {
  engine: RoomEngine
  outbound: Outbound
  playerId: PlayerId
  roundId: RoundId
}): void => {
  const { room } = engine
  const registered = registerReflexPress({
    now: arrivalOf(engine),
    playerId,
    room,
    roundId
  })

  if (registered.status === 'failure') {
    sendError(outbound, {
      code: registered.error,
      fatal: false,
      message: 'That press was not accepted'
    })

    return
  }

  // The one refusal on the shelf that is not an early return: it takes the
  // player out of the heat, so the room has to be told and the heat may now
  // have nothing left to wait for.
  if (registered.data === 'false_start') {
    sendError(outbound, {
      code: 'false_start',
      fatal: false,
      message: 'That press came in before the screen flipped'
    })
  }

  if (everyoneHasPressed(room, engine.now())) {
    closeRound(room, engine.now())
  }

  publishRoom(engine)
}

const stopCount = ({
  engine,
  outbound,
  playerId,
  roundId
}: {
  engine: RoomEngine
  outbound: Outbound
  playerId: PlayerId
  roundId: RoundId
}): void => {
  const { room } = engine
  const registered = registerInnerclockPress({
    now: arrivalOf(engine),
    playerId,
    room,
    roundId
  })

  if (registered.status === 'failure') {
    sendError(outbound, {
      code: registered.error,
      fatal: false,
      message: 'That press was not accepted'
    })

    return
  }

  if (everyoneHasCounted(room, engine.now())) {
    closeRound(room, engine.now())
  }

  publishRoom(engine)
}

const take = ({
  engine,
  outbound,
  playerId,
  roundId
}: {
  engine: RoomEngine
  outbound: Outbound
  playerId: PlayerId
  roundId: RoundId
}): void => {
  const { room } = engine
  const registered = registerRushTake({
    now: arrivalOf(engine),
    playerId,
    room,
    roundId
  })

  if (registered.status === 'failure') {
    sendError(outbound, {
      code: registered.error,
      fatal: false,
      message:
        registered.error === 'pot_not_climbing'
          ? 'That take came in before the pot started climbing'
          : 'That take was not accepted'
    })

    return
  }

  // A take on a pot the server holds as burst is no refusal: the seat is
  // still in, and the reveal its screen is about to draw says so. The burst's
  // own deadline may be a few milliseconds behind, so the round ends here.
  if (registered.data === 'burst' || endsOnTakes(room, engine.now())) {
    closeRound(room, engine.now())
  }

  publishRoom(engine)
}

const reopenFloor = (
  roundId: RoundId,
  outbound: Outbound,
  engine: RoomEngine
): void => {
  const cleared = clearLockouts({
    now: engine.now(),
    room: engine.room,
    roundId
  })

  if (cleared.status === 'failure') {
    sendError(outbound, {
      code: cleared.error,
      fatal: false,
      message: 'There is no round to reopen'
    })

    return
  }

  publishRoom(engine)
}

/**
 * Taken from the screen sounding the round on screen and nobody else: a wall
 * that stopped being the speaker, or a report that arrives as the next round
 * opens, is about a clip nobody is listening to any more. Dropped without an
 * answer, because the screen that sent it has nothing it could do with one.
 *
 * A clip that would not load before its round starts is replaced rather than
 * reported: the console hears of it only if the replacement fails too.
 */
const reportClip = ({
  active,
  engine,
  message
}: {
  active: Connection
  engine: RoomEngine
  message: Extract<RoomActionMessage, { type: 'speaker.reportClip' }>
}): void => {
  const { room } = engine
  const isSpeaking = isSpeaker({ active, engine })

  if (!isSpeaking || room.round?.id !== message.roundId) {
    return
  }

  if (
    message.fault !== null &&
    active.role !== 'player' &&
    isFirstClipReport({
      engine,
      roundId: message.roundId,
      sessionId: active.sessionId
    })
  ) {
    void recordServerReport({
      code: message.fault,
      game: room.settings.game?.kind ?? null,
      isSpeaker: isSpeaking,
      kind: 'clip-reported',
      phase: room.phase,
      role: active.role,
      roomCode: room.code,
      roundIndex: room.round.index
    })
  }

  const isReplaceable =
    (message.fault === 'unreachable' || message.fault === 'stalled') &&
    room.phase === 'countdown' &&
    engine.clipReplacedOn !== message.roundId

  if (isReplaceable) {
    void replaceUnplayableClip(engine, {
      reporter: active.role === 'wall' ? active.sessionId : null,
      roundId: message.roundId
    })

    return
  }

  room.sound.silentClip =
    message.fault === null
      ? null
      : {
          cause: message.fault,
          roundId: message.roundId,
          wallId: active.role === 'wall' ? active.sessionId : null
        }
  publishRoom(engine)
}

/** The wall that sounds, or the console when no wall does. */
const isSpeaker = ({
  active,
  engine
}: {
  active: Connection
  engine: RoomEngine
}): boolean =>
  active.role === 'wall'
    ? active.isSpeaker
    : active.role === 'host' && !wallsOf(engine).some((wall) => wall.isSpeaker)

/**
 * Hands the sample to the wall that sounds, in the lobby alone: a round's
 * clip is already the test, and two tracks on one speaker are noise.
 */
const testSound = ({
  engine,
  outbound,
  url
}: {
  engine: RoomEngine
  outbound: Outbound
  url: string
}): void => {
  if (engine.room.phase !== 'lobby') {
    sendError(outbound, {
      code: 'wrong_phase',
      fatal: false,
      message: 'The sound is tested from the lobby'
    })

    return
  }

  const speaking = wallsOf(engine).find((wall) => wall.isSpeaker)

  if (speaking === undefined) {
    return
  }

  const checkId = engine.now()

  engine.soundCheckSent = checkId
  sendToWall(speaking, { checkId, type: 'wall.testSound', url })
}

const steerClip = (
  { action, roundId }: Extract<RoomActionMessage, { type: 'host.controlClip' }>,
  outbound: Outbound,
  engine: RoomEngine
): void => {
  const steered = controlClip({
    action,
    now: engine.now(),
    room: engine.room,
    roundId
  })

  if (steered.status === 'failure') {
    sendError(outbound, {
      code: steered.error,
      fatal: false,
      message: 'There is no revealed clip to steer'
    })

    return
  }

  publishRoom(engine)
}

const pause = (
  { isPaused, roundId }: Extract<RoomActionMessage, { type: 'host.pause' }>,
  outbound: Outbound,
  engine: RoomEngine
): void => {
  const now = engine.now()
  const wasPaused = engine.room.round?.isPaused === true
  const heldSince = engine.room.round?.heldSince ?? null
  const paused = pauseRound({ isPaused, now, room: engine.room, roundId })

  if (paused.status === 'failure') {
    sendError(outbound, {
      code: paused.error,
      fatal: false,
      message: 'There is no round to pause'
    })

    return
  }

  // A second press of the same switch changed nothing, and says nothing.
  if (isPaused && !wasPaused) {
    logger.info('Host paused the round', roomLogFields(engine.room))
  }

  if (!isPaused && wasPaused) {
    logger.info('Host resumed the round', {
      ...roomLogFields(engine.room),
      heldMs: heldSince === null ? null : now - heldSince
    })
  }

  publishRoom(engine)
}

const keepReveal = (
  { roundId }: Extract<RoomActionMessage, { type: 'host.holdReveal' }>,
  outbound: Outbound,
  engine: RoomEngine
): void => {
  const held = holdReveal({ now: engine.now(), room: engine.room, roundId })

  if (held.status === 'failure') {
    sendError(outbound, {
      code: held.error,
      fatal: false,
      message: 'There is no reveal to hold'
    })

    return
  }

  publishRoom(engine)
}

const start = ({
  challenge,
  engine,
  innerclockTargetSeconds,
  outbound,
  slateKeys
}: {
  challenge: ChallengePick
  engine: RoomEngine
  innerclockTargetSeconds: number | undefined
  outbound: Outbound
  slateKeys: readonly (string | null)[] | undefined
}): void => {
  // The table all ready opens the game on its own, so a press that crossed
  // it on the wire asked for what is already happening.
  if (engine.room.phase === 'countdown') {
    return
  }

  if (engine.room.phase !== 'lobby') {
    sendError(outbound, {
      code: 'wrong_phase',
      fatal: false,
      message: 'The game has already started'
    })

    return
  }

  if (refuseWithoutGame(outbound, engine)) {
    return
  }

  void beginRound(engine, {
    challenge,
    innerclockTargetSeconds,
    slateKeys
  })
}

/**
 * The room is opened before the table decides, so "no game yet" is an
 * ordinary state rather than a broken one — and the console greys the launch
 * out, which is a courtesy. This is the rule.
 */
const refuseWithoutGame = (outbound: Outbound, engine: RoomEngine): boolean => {
  if (engine.room.settings.game !== null) {
    return false
  }

  sendError(outbound, {
    code: 'no_game_chosen',
    fatal: false,
    message: 'The room has no game yet'
  })

  return true
}

const judge = (
  message: Extract<RoomActionMessage, { type: 'host.judge' }>,
  outbound: Outbound,
  engine: RoomEngine
): void => {
  const judged = applyVerdict({
    now: engine.now(),
    playerId: message.playerId,
    room: engine.room,
    roundId: message.roundId,
    verdict: message.verdict
  })

  if (judged.status === 'failure') {
    sendError(outbound, {
      code: judged.error,
      fatal: false,
      message: 'That verdict does not apply any more'
    })

    return
  }

  publishRoom(engine)
}

const reveal = (
  roundId: RoundId,
  outbound: Outbound,
  engine: RoomEngine
): void => {
  const { room } = engine

  if (room.round?.id !== roundId) {
    sendError(outbound, {
      code: 'stale_round',
      fatal: false,
      message: 'That round has already moved on'
    })

    return
  }

  if (!isRoundInPlay(room.phase)) {
    sendError(outbound, {
      code: 'wrong_phase',
      fatal: false,
      message: 'There is nothing left to reveal'
    })

    return
  }

  // Items are closed by their own frames, which is what makes closing one a
  // decision rather than a reveal pressed early: the round ends only once
  // every item has been on the wall's side of the line.
  if (room.round?.content.kind === 'slate' && !isSheetClosed(room)) {
    sendError(outbound, {
      code: 'wrong_phase',
      fatal: false,
      message: 'An item is still open'
    })

    return
  }

  // The vote reads every sheet, so a reveal pressed while they are written
  // calls stop on them rather than ending the round; once they have closed it
  // settles the categories left on the votes as they stand.
  if (isPetitBacWriting(room)) {
    answerPetitBacFrame({
      engine,
      outbound,
      refusal: 'Stop has already been called',
      result: callPetitBacStopForRoom({ now: engine.now(), room, roundId })
    })

    return
  }

  closeRound(room, engine.now())
  publishRoom(engine)
}

const answer = (
  message: Extract<ClientMessage, { type: 'player.answer' }>,
  active: Connection,
  outbound: Outbound,
  engine: RoomEngine
): void => {
  const { room } = engine
  const playerId = active.playerId

  if (playerId === null) {
    sendError(outbound, {
      code: 'invalid_message',
      fatal: false,
      message: 'Only a seated player answers'
    })

    return
  }

  const registered = registerAnswer({
    attempt: message.answer,
    isWord: isValidWord,
    now: arrivalOf(engine),
    playerId,
    room,
    roundId: message.roundId,
    shapeOf: countryShapeOf
  })

  if (registered.status === 'failure') {
    sendError(outbound, {
      code: registered.error,
      fatal: false,
      message: 'That answer was not accepted'
    })

    return
  }

  if (everyoneIsDone(room, engine.now())) {
    closeRound(room, engine.now())
  }

  publishRoom(engine)
}

/** A seat's stake, public as it lands: every screen draws it on the seat's mark. */
const stake = (
  message: Extract<ClientMessage, { type: 'player.stake' }>,
  active: Connection,
  outbound: Outbound,
  engine: RoomEngine
): void => {
  const playerId = active.playerId

  if (playerId === null) {
    sendError(outbound, {
      code: 'invalid_message',
      fatal: false,
      message: 'Only a seated player stakes'
    })

    return
  }

  const registered = registerStake({
    now: arrivalOf(engine),
    playerId,
    room: engine.room,
    roundId: message.roundId,
    stake: message.stake
  })

  if (registered.status === 'failure') {
    sendError(outbound, {
      code: registered.error,
      fatal: false,
      message: 'That stake was not accepted'
    })

    return
  }

  publishRoom(engine)
}

/**
 * A lean is kept and nothing more: no view draws it, so no screen is sent a
 * frame for it, and a picker dragged by every seat at once costs the room no
 * broadcast — save a make-the-number lean that moves the seat's value, which
 * every screen pins on the ruler (`seatValueOf`), at most once a merge.
 */
const lean = (
  message: Extract<ClientMessage, { type: 'player.lean' }>,
  active: Connection,
  outbound: Outbound,
  engine: RoomEngine
): void => {
  const playerId = active.playerId

  if (playerId === null) {
    sendError(outbound, {
      code: 'invalid_message',
      fatal: false,
      message: 'Only a seated player answers'
    })

    return
  }

  const round = engine.room.round
  const valueBefore = round === null ? null : seatValueOf({ playerId, round })
  const leaned = registerLean({
    attempt: message.answer,
    isWord: isValidWord,
    now: arrivalOf(engine),
    playerId,
    room: engine.room,
    roundId: message.roundId,
    shapeOf: countryShapeOf
  })

  if (leaned.status === 'failure') {
    sendError(outbound, {
      code: leaned.error,
      fatal: false,
      message: 'That lean was not kept'
    })

    return
  }

  if (round !== null && seatValueOf({ playerId, round }) !== valueBefore) {
    publishRoom(engine)

    return
  }

  commitRoom(engine)
}

const advance = ({
  challenge,
  engine,
  innerclockTargetSeconds,
  isDuel,
  outbound
}: {
  challenge: ChallengePick
  engine: RoomEngine
  innerclockTargetSeconds: number | undefined
  isDuel: boolean
  outbound: Outbound
}): void => {
  // The table all ready opens the next round on its own, so a press that
  // crossed it on the wire asked for what is already happening.
  if (engine.room.phase === 'countdown') {
    return
  }

  if (engine.room.phase !== 'revealed') {
    sendError(outbound, {
      code: 'wrong_phase',
      fatal: false,
      message: 'The current round is still running'
    })

    return
  }

  if (isFinalRound(engine.room)) {
    end(engine)

    return
  }

  if (refuseWithoutGame(outbound, engine)) {
    return
  }

  if (isDuel) {
    if (!canPlayDuel(engine.room)) {
      sendError(outbound, {
        code: 'invalid_message',
        fatal: false,
        message: 'This round cannot be played as a duel'
      })

      return
    }

    engine.room.isDuelAsked = true
  }

  void beginRound(engine, { challenge, innerclockTargetSeconds })
}

const redeal = (at: number, outbound: Outbound, engine: RoomEngine): void => {
  if (engine.room.settings.game?.kind !== 'challenge') {
    sendError(outbound, {
      code: 'invalid_message',
      fatal: false,
      message: 'Only a challenge deals a line'
    })

    return
  }

  if (!redealChallenge(engine.room, at)) {
    sendError(outbound, {
      code: 'no_content_available',
      fatal: false,
      message: 'No other line is left to deal'
    })

    return
  }

  publishRoom(engine)
}

const end = (engine: RoomEngine): void => {
  finishGame(engine.room, engine.now())
  publishRoom(engine)
}

/**
 * The host going home, which no other exit does: the ten-minute grace exists
 * so a reload keeps the game, and a host who says they are done should not
 * have to wait it out. Every socket is told before the room goes, because a
 * player left on a stale scoreboard has no other way to learn the evening is
 * over — the error is fatal, so it stops reconnecting to a code that no
 * longer resolves. Each is closed too: a socket kept open past its room was
 * paired, on the Worker, with the next room dealt the same code.
 */
const disband = (engine: RoomEngine): void => {
  for (const connection of engine.connections.all()) {
    endConnection(engine, connection, {
      code: 'room_closed',
      message: 'The host closed the room'
    })
  }

  closeRoomEngine(engine, 'closed')
}

/**
 * Unregistered before the publish, as `evict` does, so the view that tells the
 * console it is the speaker again is not also sent to the screen let go.
 */
const dismissWalls = (engine: RoomEngine): void => {
  forgetWallKeys(engine.room)

  for (const connection of engine.connections.all()) {
    if (connection.role !== 'wall') {
      continue
    }

    endConnection(engine, connection, {
      code: 'wall_dismissed',
      message: 'The host let this screen go'
    })
  }

  publishRoom(engine)
}

const replay = (outbound: Outbound, engine: RoomEngine): void => {
  // The table all ready already played it again.
  if (engine.room.phase === 'countdown') {
    return
  }

  if (engine.room.phase !== 'finished' && engine.room.phase !== 'revealed') {
    sendError(outbound, {
      code: 'wrong_phase',
      fatal: false,
      message: 'The game is still running'
    })

    return
  }

  restartGame(engine.room, engine.now())
  publishRoom(engine)
}

const playOn = (outbound: Outbound, engine: RoomEngine): void => {
  const { room } = engine

  if (room.phase !== 'finished' || !racesToTheFinish(room.settings)) {
    sendError(outbound, {
      code: 'wrong_phase',
      fatal: false,
      message: 'Only an evening raced to the finish plays on'
    })

    return
  }

  keepPlaying(room, engine.now())
  publishRoom(engine)
}

/**
 * `restartGame` from any phase but the lobby, then nothing planned. A round in
 * play goes with `room.round`, its clocks and its pause with it; the deadlines
 * read the round, so nothing is left to fire. The line-up goes too: what the
 * host came back for is the picker, and a lobby still holding the evening they
 * fled would ask them to untick it first.
 */
const changeGame = (outbound: Outbound, engine: RoomEngine): void => {
  const { room } = engine

  if (room.phase === 'lobby') {
    sendError(outbound, {
      code: 'wrong_phase',
      fatal: false,
      message: 'The room is already choosing its game'
    })

    return
  }

  const now = engine.now()

  restartGame(room, now)
  updateSettings(room, withNothingPlanned(room.settings), now)
  discardPoolIfStale({ previousGame: null, room })
  publishRoom(engine)
}

/**
 * The one exit a player does not choose, and therefore the only one that has
 * to be said out loud: a socket left holding a `youId` the roster no longer
 * has goes on being sent the room, and a screen that stops counting reads as
 * the game having broken. Fatal frame, then the server's close — the same
 * shape as `disband`.
 *
 * Unregistered here rather than on the close that follows it, since `unseat`
 * broadcasts and the room is still standing to be broadcast: a player told
 * they are out should not be handed one more view of what they are out of.
 *
 * A console that took a seat is unseated without a word. It is losing the
 * seat, not the room it is running, and there is no frame that says so — the
 * one below would be a lie its own screen would act on.
 */
const evict = (playerId: PlayerId, engine: RoomEngine): void => {
  for (const connection of engine.connections.all()) {
    if (connection.role !== 'player' || connection.playerId !== playerId) {
      continue
    }

    endConnection(engine, connection, {
      code: 'removed_by_host',
      message: 'The host removed you from the room'
    })
  }

  unseat(playerId, engine)
}

/**
 * Leaving on purpose, which is the one thing a closing socket cannot say: a
 * locked screen closes one too, and that seat has to come back. So the seat
 * goes now rather than in half an hour.
 *
 * The socket closing a beat later is harmless — `markPlayerDisconnected`
 * looks the seat up and finds nothing, which is exactly the right answer for
 * somebody who has already gone.
 */
const depart = (active: Connection, engine: RoomEngine): void => {
  const { playerId } = active

  if (playerId === null) {
    return
  }

  unseat(playerId, engine)
}

/**
 * The seat, not the role — a console holding one renames itself with this
 * frame too. Refusing a clash keeps the roster's names distinct, which is what
 * a host judging by name and every player reading the board depend on.
 */
const rename = (
  nickname: Nickname,
  active: Connection,
  outbound: Outbound,
  engine: RoomEngine
): void => {
  const participant =
    active.playerId === null
      ? undefined
      : engine.room.players.get(active.playerId)

  if (participant === undefined) {
    sendError(outbound, {
      code: 'invalid_message',
      fatal: false,
      message: 'Only a seated player has a name to change'
    })

    return
  }

  const renamed = renameSeat({
    nickname,
    now: engine.now(),
    participant,
    room: engine.room
  })

  if (renamed.status === 'failure') {
    sendError(outbound, {
      code: renamed.error,
      fatal: false,
      message: 'Someone already took that name'
    })

    return
  }

  publishRoom(engine)
}

/**
 * Allowed in every phase, because a party is set up while it runs: the
 * countdown, the playlist and auto-advance are all things a host reaches for
 * with a reveal already on screen, and they land on the next round.
 *
 * The pool is dropped only when the source actually changed — a pool left
 * over from a source the host has just replaced is a bug that survives the
 * rest of the game, and dropping it on an unrelated edit costs a needless
 * catalogue request.
 */
/**
 * A console's own seat is not in the way of answering aloud: it goes as the
 * setting lands, the way it goes under any game its host must judge.
 */
const hasSeatBesideConsoles = (engine: RoomEngine): boolean => {
  const consoleSeats = new Set(
    engine.connections
      .all()
      .filter((connection) => connection.role === 'host')
      .map((connection) => connection.playerId)
  )

  return [...engine.room.players.keys()].some(
    (playerId) => !consoleSeats.has(playerId)
  )
}

/**
 * The evening's content, refused whole unless every deck fits its entry and
 * holds: in the lobby only, since a deck is written for the line-up it came
 * with and a round already dealt from the bank would not be dealt again.
 */
const loadDecks = ({
  decks,
  engine,
  outbound
}: {
  decks: (Deck | null)[]
  engine: RoomEngine
  outbound: Outbound
}): void => {
  const { room } = engine

  if (room.phase !== 'lobby') {
    sendError(outbound, {
      code: 'wrong_phase',
      fatal: false,
      message: 'An evening’s content is loaded before its first round'
    })

    return
  }

  if (deckProblems({ decks, lineUp: room.settings.lineUp }).length > 0) {
    sendError(outbound, {
      code: 'invalid_message',
      fatal: false,
      message: 'Every deck must fit its line-up entry and hold'
    })

    return
  }

  room.decks = decks.map((deck) =>
    deck === null ? null : { deck, id: newDeckId() }
  )
  keepChallengeAhead(room)
  touch(room, engine.now())
  publishRoom(engine)
}

const reconfigure = (
  settings: RoomSettings,
  outbound: Outbound,
  engine: RoomEngine
): void => {
  const { room } = engine

  if (
    refusesTrialGames({
      games: gamesOfSettings(settings),
      offersTrialGames: env.TRIAL_GAMES
    })
  ) {
    sendError(outbound, {
      code: 'invalid_message',
      fatal: false,
      message: 'A game on trial is played on staging alone'
    })

    return
  }

  // The two fields travel together and the panel sends them so, but a socket
  // is whatever its owner makes it — and a typed field over a game that
  // serves nothing is a round no player could ever answer. A room with no
  // game narrows nothing yet, and `movedToGame` is what narrows the mode the
  // moment one is picked.
  if (
    !offersAnswerMode({
      game: settings.game,
      mode: settings.mode.kind
    })
  ) {
    sendError(outbound, {
      code: 'invalid_message',
      fatal: false,
      message: 'That game does not offer that answer mode'
    })

    return
  }

  if (
    !isPlayableWithTeams({ mode: settings.mode.kind, teams: settings.teams })
  ) {
    sendError(outbound, {
      code: 'invalid_message',
      fatal: false,
      message: 'A spoken round needs teams that hold seats'
    })

    return
  }

  if (!lineUpHolds(settings)) {
    sendError(outbound, {
      code: 'invalid_message',
      fatal: false,
      message:
        'The line-up must hold the game, its running order and what each entry is dealt to'
    })

    return
  }

  // The console greys the game picker out while a round is under way, and a
  // greyed-out control is not a guarantee — same reason `registerBuzz`
  // re-checks the mode the round was opened on.
  if (
    isRoundInPlay(room.phase) &&
    reshapesRound({ from: room.settings, to: settings })
  ) {
    sendError(outbound, {
      code: 'wrong_phase',
      fatal: false,
      message:
        'The round under way is that game on that board; switch between two rounds'
    })

    return
  }

  if (
    room.phase !== 'lobby' &&
    (changesTeams({ from: room.settings.teams, to: settings.teams }) ||
      settings.teamScoring !== room.settings.teamScoring)
  ) {
    sendError(outbound, {
      code: 'teams_locked',
      fatal: false,
      message: 'The teams are set once the game is under way'
    })

    return
  }

  if (settings.teams.kind === 'aloud' && hasSeatBesideConsoles(engine)) {
    sendError(outbound, {
      code: 'teams_locked',
      fatal: false,
      message: 'A table answering aloud holds no seat: the phones leave first'
    })

    return
  }

  if (
    room.phase === 'finished' &&
    JSON.stringify(settings.board) !== JSON.stringify(room.settings.board)
  ) {
    sendError(outbound, {
      code: 'wrong_phase',
      fatal: false,
      message: 'The final board stands on what the game was played for'
    })

    return
  }

  // A greyed-out length is a courtesy, like the game picker's: a track that
  // stops short of a pawn would draw it off the board, and one that stops on
  // it would end a race nobody ran.
  if (
    settings.board.kind === 'track' &&
    (room.settings.board.kind !== 'track' ||
      settings.board.length !== room.settings.board.length) &&
    settings.board.length <= furthestCase(room)
  ) {
    sendError(outbound, {
      code: 'invalid_message',
      fatal: false,
      message: 'A pawn already stands on that finish, or past it'
    })

    return
  }

  const now = engine.now()
  const previousGame = room.settings.game
  const previousHoldMs = room.settings.autoAdvanceMs

  updateSettings(room, followedByLineUp(settings), now)
  room.ledger.readyMade = readyMadeFollowed({
    held: room.ledger.readyMade,
    settings: room.settings
  })
  fitTeamsToSettings(room)
  discardPoolIfStale({ previousGame, room })
  keepChallengeAhead(room)
  unseatConsolesThatMustJudge(engine)

  // `revealed` sits outside `isRoundInPlay`, so the hold is the one setting a
  // host can change while the thing it governs is on screen. It restarts from
  // the change rather than keeping the reveal's original deadline, because
  // the frame that carries the new number is read as the wait from here.
  if (room.phase === 'revealed' && settings.autoAdvanceMs !== previousHoldMs) {
    startAutoAdvanceHold(room, now)
  }

  publishRoom(engine)
}

const leave = (engine: RoomEngine, connection: Connection): void => {
  engine.connections.remove(connection)

  if (engine.isClosed) {
    return
  }

  const { room } = engine
  const { playerId } = connection
  const now = engine.now()

  // The hour a room with nobody connected is kept runs from the last
  // socket leaving, not from the last frame anyone sent: a host who sat in the
  // lobby for a quarter of an hour and reloads must find the room still there.
  touch(room, now)

  // Two questions, and a console that took a seat is asked both — where the
  // early return this used to be asked it only the first, and left that seat
  // connected for the rest of the evening with the sweeper never touching it.
  //
  // A screen whose socket was merely replaced still has somebody behind it.
  // Marking the seat away on the dead one greys the name for the rest of the
  // game — and stamps `disconnectedAt` on a player who would then be dropped
  // half an hour later, mid-game, score and all.
  const participant = playerId === null ? undefined : room.players.get(playerId)

  if (
    participant !== undefined &&
    connection.role === 'player' &&
    !isSeatConnected(engine, participant.id) &&
    isSeatOnlyAnArrival({ participant, room })
  ) {
    // Not the console's own: it sat down by a press, and reloads in a lobby.
    unseat(participant.id, engine)

    return
  }

  if (playerId !== null && !isSeatConnected(engine, playerId)) {
    markPlayerDisconnected(room, playerId, now)

    // A player who locks their screen while holding the buzzer would
    // otherwise hang the round on somebody who cannot answer.
    releaseBuzz({ now, playerId, room })
  }

  // A room with another console still open has not lost its host, and the
  // removal above is what makes that answerable here. Holding the round would
  // freeze it for a screen nobody left.
  if (connection.role === 'host' && !isHostConnected(engine)) {
    holdRoundWhileHostIsAway(engine)
    markHostAway(room, now)
    logger.info('Host left the room', roomLogFields(room))
  }

  publishRoom(engine)
}

/** What a socket is once its `hello` has landed: who it is, and which room it joined. */
export type JoinedSocket = { connection: Connection; engine: RoomEngine }

/**
 * One frame on one socket, whichever runtime holds it. `joined` is `null`
 * until `hello` lands, which is what makes "the first frame must introduce you"
 * enforceable; the caller keeps what this returns and hands it back with the
 * next frame. The room is looked up on `hello` and held from then on, so a
 * socket whose room closed is never handed a new room that shares its code.
 */
export const receiveFrame = ({
  findEngine,
  joined,
  meter,
  raw,
  socket,
  wasClosedByHost
}: {
  findEngine: () => RoomEngine | null
  joined: JoinedSocket | null
  /** What this socket has spent, kept by the runtime beside it. */
  meter: SocketMeter
  raw: unknown
  socket: Socket
  /** Whether the code's last room was closed by its host, asked only when no room answers. */
  wasClosedByHost: () => boolean
}): JoinedSocket | null => {
  const arrivedAt = joined?.engine.now() ?? nowMs()
  const spent = spendFrame(meter, arrivedAt)

  // A run past the bucket is told once and then dropped unread, so a loop
  // costs the room neither a parse nor an answer per frame.
  if (spent !== 'accepted') {
    if (spent === 'refused') {
      sendError(socket, {
        code: 'rate_limited',
        fatal: false,
        message: 'Too many frames from this screen'
      })
    }

    return joined
  }

  if (typeof raw !== 'string') {
    sendError(socket, {
      code: 'invalid_message',
      fatal: false,
      message: 'Only text frames are accepted'
    })

    return joined
  }

  const lengthLimit =
    joined?.connection.role === 'host'
      ? MAX_HOST_FRAME_LENGTH
      : MAX_FRAME_LENGTH

  if (raw.length > lengthLimit) {
    sendError(socket, {
      code: 'invalid_message',
      fatal: false,
      message: `A frame holds at most ${lengthLimit} characters`
    })

    return joined
  }

  const decoded = decodeMessage(clientMessageSchema, raw)

  if (decoded.status === 'failure') {
    logger.warn('Rejected a socket frame', {
      ...(joined === null
        ? {}
        : {
            ...roomLogFields(joined.engine.room),
            role: joined.connection.role
          }),
      reason: decoded.reason
    })
    sendError(socket, {
      code: 'invalid_message',
      fatal: false,
      message: decoded.reason
    })

    return joined
  }

  const message = decoded.message

  // Answered before the handshake too, so a client can start estimating the
  // clock offset while the player is still typing their nickname.
  if (message.type === 'time.ping') {
    sendPong(socket, {
      clientSentAt: message.clientSentAt,
      serverTime: arrivedAt
    })

    return joined
  }

  if (message.type === 'hello') {
    meter.hasSaidHello = true
  }

  if (joined === null) {
    if (message.type !== 'hello') {
      reject(
        socket,
        socket,
        'invalid_message',
        'The first frame must be a hello'
      )

      return null
    }

    const engine = findEngine()
    const connection = introduce({
      engine,
      message,
      outbound: socket,
      wasClosedByHost: engine === null && wasClosedByHost(),
      ws: socket
    })

    if (connection === null || engine === null) {
      return null
    }

    endSurplusSessionSockets(engine, connection)

    return { connection, engine }
  }

  if (message.type === 'hello') {
    sendError(socket, {
      code: 'invalid_message',
      fatal: false,
      message: 'This socket has already introduced itself'
    })

    return joined
  }

  joined.engine.frameArrivedAt = arrivedAt

  try {
    dispatch({
      active: joined.connection,
      engine: joined.engine,
      message,
      outbound: countingRefusals(socket, joined.engine),
      ws: socket
    })
  } finally {
    joined.engine.frameArrivedAt = null
  }

  return joined
}

/**
 * The frame's own socket, telling the round each refusal it is answered. The
 * count is committed with no broadcast: a refused press changes nothing a
 * screen draws, and a held room may be evicted before anything else is kept.
 * A view still held is sent first, so a refusal never reaches a screen ahead
 * of the state it was read against.
 */
const countingRefusals = (socket: Socket, engine: RoomEngine): Outbound => ({
  onRefusal: (code) => {
    if (countRefusal(engine.room, code)) {
      commitRoom(engine)
    }
  },
  send: (payload) => {
    flushHeldBroadcast(engine)
    socket.send(payload)
  }
})

export const closeSocket = (joined: JoinedSocket | null): void => {
  if (joined !== null) {
    leave(joined.engine, joined.connection)
  }
}

/** `WebSocket.OPEN`, which Hono's context names as a bare number. */
const WEB_SOCKET_OPEN = 1

/**
 * The Node runtime's open sockets per room, hello'd or not: the Durable
 * Object asks its own `getWebSockets()` instead.
 */
const openSocketsByRoom = new WeakMap<RoomEngine, number>()

/** The Node runtime's socket: the closure is where the joined state lives. */
export const createRoomSocketEvents = ({
  findEngine,
  wasClosedByHost
}: {
  findEngine: () => RoomEngine | null
  wasClosedByHost: () => boolean
}): WSEvents => {
  let joined: JoinedSocket | null = null
  let counted: RoomEngine | null = null
  let helloDeadline: ReturnType<typeof setTimeout> | null = null
  const meter = newSocketMeter(nowMs())

  return {
    onClose() {
      if (helloDeadline !== null) {
        clearTimeout(helloDeadline)
      }

      if (counted !== null) {
        openSocketsByRoom.set(
          counted,
          (openSocketsByRoom.get(counted) ?? 1) - 1
        )
      }

      closeSocket(joined)
    },

    onMessage(event, ws) {
      // A socket the room is closing can still deliver what its client sent
      // before the close landed, and none of it is the room's any more.
      if (ws.readyState !== WEB_SOCKET_OPEN) {
        return
      }

      joined = receiveFrame({
        findEngine,
        joined,
        meter,
        raw: event.data,
        socket: {
          close: (code, reason) => {
            ws.close(code, reason)
          },
          send: (payload) => {
            ws.send(payload)
          }
        },
        wasClosedByHost
      })
    },

    onOpen(_event, ws) {
      const socket: Socket = {
        close: (code, reason) => {
          ws.close(code, reason)
        },
        send: (payload) => {
          ws.send(payload)
        }
      }

      // A code that names no room is refused at its hello, and counts
      // against nothing until then.
      counted = findEngine()

      if (counted !== null) {
        const open = (openSocketsByRoom.get(counted) ?? 0) + 1

        openSocketsByRoom.set(counted, open)

        if (open > MAX_SOCKETS_PER_ROOM) {
          refuseCrowdedSocket(socket)

          return
        }
      }

      helloDeadline = setTimeout(() => {
        helloDeadline = null

        if (ws.readyState === WEB_SOCKET_OPEN) {
          closeSilentSocket(meter, socket)
        }
      }, HELLO_DEADLINE_MS)
    }
  }
}
