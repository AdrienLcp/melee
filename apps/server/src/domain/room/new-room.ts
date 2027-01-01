import type { OwnLines } from '@melee/protocol/deck'
import type { GameKind } from '@melee/protocol/game'
import type { TableConsole, TableDoor } from '@melee/protocol/http'
import type { RoomCode } from '@melee/protocol/identifiers'
import type { Locale } from '@melee/protocol/locale'

import { NOTHING_HEARD } from '@melee/core/blindtest/track-variety'
import { roomSettingsFor } from '@melee/core/room/room-settings'

import type { Room } from './room'
import type { SecretDigest } from './secret-digest'
import { fitTeamsToSettings } from './team-service'

/** A room the console has told of no line its host wrote — never mutated, only replaced. */
export const NO_OWN_LINES: OwnLines = {
  challenge: [],
  mostlikely: [],
  thinkalike: []
}

/** What the create-room request said of the screen opening the table. */
export type TableMarks = {
  /** Where the request came from, as the host's network placed it. */
  city: string | null
  console: TableConsole | null
  door: TableDoor | null
  isDriven: boolean
  isOwnDevice: boolean
  /** What that device played at its last tables — see `Room.recentContentIds`. */
  recentContentIds: readonly string[]
}

/** A request that said nothing of itself, a test's or an older tab's. */
export const NO_TABLE_MARKS: TableMarks = {
  city: null,
  console: null,
  door: null,
  isDriven: false,
  isOwnDevice: false,
  recentContentIds: []
}

/**
 * The code is the caller's because uniqueness is: the process that keeps the
 * rooms is the only one that can tell a code is free.
 */
export const newRoom = ({
  code,
  games,
  hostTokenDigest,
  locale,
  marks = NO_TABLE_MARKS,
  now
}: {
  code: RoomCode
  /** Empty from the front door, where the code goes up before anybody has decided. */
  games: readonly GameKind[]
  /** The token itself goes to the creator; the room keeps this alone. */
  hostTokenDigest: SecretDigest
  /** The host's, so a quiz opens in a language they read rather than in a fixed one. */
  locale: Locale
  /** What the creating screen said of itself, for the table's row in `tables`. */
  marks?: TableMarks
  now: number
}): Room => {
  const room: Room = {
    challengeHand: [],
    code,
    createdAt: now,
    decks: [],
    duelsBySeat: new Map(),
    finishedAt: null,
    guessesByTeam: new Map(),
    guestNumbers: new Map(),
    guestsDealt: 0,
    hostLeftAt: null,
    hostSessionId: null,
    hostTokenDigest,
    isDuelAsked: false,
    keepsBySeat: new Map(),
    lastActivityAt: now,
    ledger: {
      city: marks.city,
      console: marks.console,
      door: marks.door,
      gamesPlayed: [],
      hadWall: false,
      isDriven: marks.isDriven,
      isOwnTable: marks.isOwnDevice,
      peakSeats: 0,
      readyMade: null,
      roundsPlayed: 0,
      // Random rather than the code, which the row in `tables` must never name.
      tableId: crypto.randomUUID()
    },
    openedEntries: [],
    openingRefusedFor: null,
    ownLines: NO_OWN_LINES,
    paidRounds: [],
    phase: 'lobby',
    playedContentIds: new Set(),
    playedLetters: [],
    players: new Map(),
    presenceAnnouncedUntil: now,
    readyStartsAt: null,
    recentContentIds: new Set(marks.recentContentIds),
    round: null,
    settings: roomSettingsFor({ games, locale }),
    sound: { silentClip: null, soundCheck: null, speaker: null, volume: null },
    teams: [],
    trackHistory: NOTHING_HEARD,
    trackPool: [],
    trackPoolAsk: null,
    trackPreviews: new Map(),
    wallKeyDigests: []
  }

  fitTeamsToSettings(room)

  return room
}
