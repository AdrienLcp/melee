import type { AdminLiveRoom } from '@melee/protocol/admin'

import {
  type ReadyMadeLineUpId,
  readyMadeOfSettings
} from '@melee/core/room/ready-made-line-ups'

import type { Room } from '@/domain/room/room'

/**
 * How often a room that changes nothing `/admin` lists still rewrites its row,
 * so a game played on one screen for an hour reads as alive, not as stale.
 */
export const LIVE_ROOM_TOUCH_MS = 5 * 60_000

/** What `/admin` shows of a room. A seat is counted, never named. */
export type LiveRoomFacts = Pick<
  AdminLiveRoom,
  | 'console'
  | 'game'
  | 'gameCount'
  | 'phase'
  | 'readyMade'
  | 'roundCount'
  | 'roundIndex'
  | 'seatCount'
  | 'wallCount'
>

/** The last row a room wrote, held by its engine for as long as the process keeps it. */
export type WrittenLiveRoom = { at: number; facts: LiveRoomFacts }

/** A room commits on every frame and its line-up rarely moves: matched once per line-up, not per frame. */
const readyMadeOfLineUp = new WeakMap<
  Room['settings']['lineUp'],
  ReadyMadeLineUpId | null
>()

const readyMadeOf = (settings: Room['settings']): ReadyMadeLineUpId | null => {
  const known = readyMadeOfLineUp.get(settings.lineUp)

  if (known !== undefined) {
    return known
  }

  const readyMade = readyMadeOfSettings(settings)

  readyMadeOfLineUp.set(settings.lineUp, readyMade)

  return readyMade
}

export const liveRoomFactsOf = ({
  room,
  wallCount
}: {
  room: Room
  wallCount: number
}): LiveRoomFacts => ({
  console: room.ledger.console,
  game: room.settings.game?.kind ?? null,
  gameCount: new Set(room.settings.lineUp.map((entry) => entry.kind)).size,
  phase: room.phase,
  readyMade: readyMadeOf(room.settings),
  roundCount: room.settings.roundCount,
  roundIndex: room.round?.index ?? null,
  seatCount: room.players.size,
  wallCount
})

const isSameFacts = (first: LiveRoomFacts, second: LiveRoomFacts): boolean =>
  first.game === second.game &&
  first.gameCount === second.gameCount &&
  first.phase === second.phase &&
  first.readyMade === second.readyMade &&
  first.roundCount === second.roundCount &&
  first.roundIndex === second.roundIndex &&
  first.seatCount === second.seatCount &&
  first.wallCount === second.wallCount

/** Nobody ever sat and no round opened: a door pressed and left, or a robot, which `/admin` does not list. */
export const isNeverSeated = ({ ledger, players, round }: Room): boolean =>
  players.size === 0 && ledger.peakSeats === 0 && round === null

/**
 * The row to write, or `null` when nobody ever sat or the last one still says it all. A room
 * commits on every frame that changes it — a guess, a vote, a ready press —
 * and only a change `/admin` shows, or the touch falling due, costs a write.
 * A finished room is dated from its final board: a forgotten tab reconnecting
 * commits too, and would read as somebody playing.
 */
export const liveRoomRowToWrite = ({
  facts,
  last,
  now,
  room
}: {
  facts: LiveRoomFacts
  last: WrittenLiveRoom | null
  now: number
  room: Room
}): AdminLiveRoom | null =>
  isNeverSeated(room) ||
  (last !== null &&
    isSameFacts(last.facts, facts) &&
    now - last.at < LIVE_ROOM_TOUCH_MS)
    ? null
    : {
        ...facts,
        closedAt: null,
        code: room.code,
        openedAt: room.createdAt,
        updatedAt: room.phase === 'finished' ? (room.finishedAt ?? now) : now
      }
