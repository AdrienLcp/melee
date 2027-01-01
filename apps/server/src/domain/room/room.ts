import type {
  AtlasCityPlaces,
  GeoPoint,
  LocalizedName,
  Placement
} from '@melee/protocol/atlas'
import type {
  BlackSquareSentLine,
  BlackSquareTheme
} from '@melee/protocol/black-square'
import type { ChallengeLabels } from '@melee/protocol/challenge'
import type { LeanAnswer } from '@melee/protocol/client-message'
import type { CountryCode } from '@melee/protocol/country-code'
import type { Deck, OwnLines } from '@melee/protocol/deck'
import type { ProtocolErrorCode } from '@melee/protocol/error-code'
import type { EstimateQuestion, SentEstimate } from '@melee/protocol/estimate'
import type {
  FiveCluesLadder,
  FiveCluesSubject
} from '@melee/protocol/five-clues'
import type {
  BlindtestSettings,
  GameKind,
  GameSettings
} from '@melee/protocol/game'
import type {
  SentHigherLowerSheet,
  ValuedHigherLowerPair
} from '@melee/protocol/higher-lower'
import type { TableConsole, TableDoor } from '@melee/protocol/http'
import type {
  Nickname,
  PlayerId,
  RoomCode,
  RoundId,
  SessionId
} from '@melee/protocol/identifiers'
import type { LocalizedText } from '@melee/protocol/locale'
import type { Calculation, CalculationStep } from '@melee/protocol/make-number'
import type {
  MatchsticksPuzzle,
  MatchsticksSolution,
  SentMove
} from '@melee/protocol/matchsticks'
import type { MostLikelyLabels } from '@melee/protocol/most-likely'
import type { PairsWave } from '@melee/protocol/pairs-brawl'
import type {
  PetitBacCategory,
  PetitBacCategoryState,
  PetitBacLetter
} from '@melee/protocol/petit-bac'
import type { PipesBoard, PipesMove } from '@melee/protocol/pipes'
import type { SeatTotal } from '@melee/protocol/played-game'
import type { PuzzleKind } from '@melee/protocol/puzzles'
import type { HostQuestion, QuestionLanguage } from '@melee/protocol/question'
import type {
  ClipPlayback,
  ModeSettings,
  OpeningRefusal,
  RoomPhase,
  RoomSettings,
  RoundDuel,
  Stake
} from '@melee/protocol/room'
import type { RushTake } from '@melee/protocol/rush'
import type { SentSize } from '@melee/protocol/scale'
import type { Award, CellsVerdict, Verdict } from '@melee/protocol/scoring'
import type { SlidingBoard, SlidingMove } from '@melee/protocol/sliding-blocks'
import type {
  SlidingTilesBoard,
  SlidingTilesMove
} from '@melee/protocol/sliding-tiles'
import type {
  ClipFault,
  SoundCheckReport,
  Speaker,
  WallId
} from '@melee/protocol/sound'
import type { ColourHex, SentColour } from '@melee/protocol/swatch'
import type { PawnHead, TeamId, TeamName } from '@melee/protocol/team'
import type { TilingBoard, TilingMove } from '@melee/protocol/tiling'
import type { DatedTimelineEvent } from '@melee/protocol/timeline'
import type { ClipSpan, HostTrack, TrackIdentity } from '@melee/protocol/track'

import type { TrackHistory } from '@melee/core/blindtest/track-variety'
import type { CluesSeat } from '@melee/core/fiveclues/clue-race'
import type { LightsStep } from '@melee/core/lights/lights-run'
import type { PairsBoard } from '@melee/core/pairs/pairs-board'
import type { DealtPuzzleBoard } from '@melee/core/puzzles/puzzle-rules'
import type { LocalizedQuestionAnswer } from '@melee/core/quiz/question-answer'
import type { RoundRoster } from '@melee/core/round/round-roster'
import type { ServedScaleFigure } from '@melee/core/scale/scale-pairs'
import type { SheetItem } from '@melee/core/slate/sheet-marking'
import type { CrowdAnswer, CrowdMerge } from '@melee/core/thinkalike/crowd-key'

import type { LedgerReadyMade } from './ready-made-ledger'
import type { SecretDigest } from './secret-digest'

/**
 * The server's own model, deliberately richer than either wire view: it holds
 * the digests of the session ids that let a reloaded player reclaim their seat, and the track
 * identity nobody may see yet. `room-view.ts` is the only place it is projected
 * onto the wire.
 */

/**
 * What a map round asks for, the city's point included, and the capital's
 * country: the view withholds both until the reveal.
 */
export type AtlasRoundTarget =
  | { countryCode: CountryCode; kind: 'country' }
  | { kind: 'city'; name: string; places: AtlasCityPlaces; point: GeoPoint }
  | {
      countryCode: CountryCode
      kind: 'capital'
      names: LocalizedName
      point: GeoPoint
    }

/**
 * What a `name` round needs beside its target: the point it shows, and how the
 * answer is told from a wrong one, typed or picked.
 */
export type AtlasNaming = {
  /** Every spelling that counts, in both languages: a room names a place in either. */
  accepted: string[]
  answer: LocalizedName
  /** Four in a `choice` round, shuffled, and empty in a `typed` one. */
  choices: LocalizedName[]
  correctChoiceIndex: number | null
  /** Its neighbours, which a typo is never forgiven far enough to reach. */
  decoys: LocalizedName[]
  shown: GeoPoint
}

export type TeamAward = {
  points: number
  teamId: TeamId
}

/**
 * A deck as the room holds it: `id` is minted as the deck is loaded and names
 * its items (`deck:<id>:<index>`), never the entry's index, which a drag
 * renumbers.
 */
export type RoomDeck = { deck: Deck; id: string }

/** Who flagged a revealed question: a seat, or the console, which may hold none. */
export type ReviewFlagger = PlayerId | 'console'

/**
 * What the table's row in `tables` says as it closes, gathered as the evening
 * runs. On no view: the id is random so the row never names the code, and
 * the two markers are what `/admin` leaves out by default.
 */
export type RoomLedger = {
  /** The city the table was opened from, `null` when its device refused audience measurement. */
  city: string | null
  /** The device that opened the table, `null` when it refused audience measurement. */
  console: TableConsole | null
  door: TableDoor | null
  gamesPlayed: GameKind[]
  hadWall: boolean
  /** Opened from a browser a program drove — `navigator.webdriver`. */
  isDriven: boolean
  /** Opened from a device its owner marked as theirs on `/admin`. */
  isOwnTable: boolean
  peakSeats: number
  /** The ready-made line-up the host loaded last, and whether they changed it since. */
  readyMade: LedgerReadyMade | null
  roundsPlayed: number
  tableId: string
}

export type Room = {
  /**
   * The ready-made lines the next challenge round is picked from, dealt ahead
   * so the console can read them first. None is in `playedContentIds` until a
   * round opens on it; short or empty once the bank runs out.
   */
  challengeHand: DealtChallengeLine[]
  code: RoomCode
  createdAt: number
  /**
   * The content the evening brought, one deck per line-up entry by index and
   * `null` where an entry has none, realigned on every edit of the line-up
   * (`decksFollowingLineUp`). Projected into no view — the console gets counts.
   */
  decks: (RoomDeck | null)[]
  /** Duels each seat has played this evening, which is who is drawn next — see `drawDuel`. */
  duelsBySeat: Map<PlayerId, number>
  /** When the game last reached its final board, read only while the phase is `finished`. */
  finishedAt: number | null
  /** Spoken black-square rounds each team has guessed this evening — see `drawSpokenTurn`. */
  guessesByTeam: Map<TeamId, number>
  /**
   * The number each guest's session was dealt, by the session's digest like a
   * seat's: a guest whose seat was freed comes back under the same one. At
   * most `MOST_GUESTS_REMEMBERED`, and gone with the room.
   */
  guestNumbers: Map<SessionId, number>
  /** The last guest number this table dealt: no other session is ever dealt it again. */
  guestsDealt: number
  /**
   * When the last console's socket went, and `null` while one is attached. The
   * grace window a second screen has to wait out is measured from here.
   */
  hostLeftAt: number | null
  /**
   * The console's session, as a digest like every seat's; `null` between the
   * host closing their tab and reclaiming the room.
   */
  hostSessionId: SessionId | null
  /**
   * Why the round the room was waiting for did not open — the view's
   * `openingRefusedFor` — until a round opens, the settings change or a seat
   * presses ready again.
   */
  openingRefusedFor: OpeningRefusal | null
  /**
   * Every dropped seat whose `RECONNECT_GRACE_MS` ended by this time has been
   * shown away on the screens. What keeps the `presence` deadline from firing
   * again once it has run, since a seat still away still has its grace ended.
   */
  presenceAnnouncedUntil: number
  /**
   * When a table all ready opens the game from the lobby, or plays it again
   * from the final board — the view's `readyStartsAt`, settled by
   * `settleTableStart` on every publish.
   */
  readyStartsAt: number | null
  /**
   * The digest of the room's own secret, minted with it and handed to whoever
   * created it: the token itself is never kept, so the storage holds nothing a
   * screen could present. It never reaches a room view: `room-view.ts`
   * projects neither this nor `hostSessionId`.
   */
  hostTokenDigest: SecretDigest
  /**
   * Whether the host asked for the next round to be a duel, spent as that
   * round opens — see `takeDuel`.
   */
  isDuelAsked: boolean
  /** Spoken black-square lists each seat has kept this evening — see `drawSpokenTurn`. */
  keepsBySeat: Map<PlayerId, number>
  lastActivityAt: number
  ledger: RoomLedger
  /**
   * The line-up entry each round of this game opened on, as it stood then —
   * kept by value because an edit to the line-up shifts its indices. Emptied
   * by a restart, so *play again* deals the evening afresh.
   */
  openedEntries: GameSettings[]
  /**
   * What each round of this game paid each seat, by the index `openedEntries`
   * keeps, written as the round is left behind (`bankRound`) — the history
   * the final board crowns each game's best player from. Emptied with it.
   */
  paidRounds: SeatTotal[][]
  /**
   * The lines the console's host wrote ahead, by game, sent whole after every
   * edit: every entry of the game deals them after its own deck and before
   * the bank, each under `ownLineId`. Projected into no view.
   */
  ownLines: OwnLines
  phase: RoomPhase
  /**
   * Every track and every question already used, so a pool refilled mid-game
   * cannot repeat one. It is the room's rather than the source's: two rooms
   * playing at once must be free to draw the same question, and a bank that
   * remembered would leak one party into another.
   */
  playedContentIds: Set<string>
  /**
   * What the console's device played at its last tables, sent once with the
   * create-room request: every bank draw steers clear of it while anything
   * else is left (`drawFresh`). Never what a host brought — a deck, a line
   * written ahead — which is there to be played.
   */
  recentContentIds: ReadonlySet<string>
  /**
   * The works and artists the curated catalogue has opened a round on this
   * evening, which an id cannot answer: the catalogue files one score cue
   * under as many ids as it has releases. Kept beside `playedContentIds` and
   * for the same reason, through a restart too. A host's own playlist or
   * search is not held to it — a Queen playlist is all Queen on purpose.
   */
  trackHistory: TrackHistory
  /**
   * The digests of the wall keys the host's device paired screens with, the
   * newest first and at most `MAX_WALL_KEYS`, emptied when the host lets the
   * walls go — which is what makes letting one go final.
   */
  wallKeyDigests: SecretDigest[]
  /**
   * The host's word on the sound. `speaker` is `null` until they pick one —
   * the first wall then sounds, or the console with none — and `volume` until
   * the console sends its level, each speaker keeping its own meanwhile.
   * `silentClip` is the last silent clip a speaker reported, by the round and
   * the wall it sounds on (`null` for the console), kept as reported and read
   * only while both are still the ones on screen — see `silentClipOf`.
   * `soundCheck` is how the speaking wall reported the last sample the console
   * had it play, `null` until one has.
   */
  sound: {
    silentClip: {
      cause: ClipFault
      roundId: RoundId
      wallId: WallId | null
    } | null
    soundCheck: SoundCheckReport | null
    speaker: Speaker | null
    volume: number | null
  }
  /**
   * Every Petit Bac letter this room has played, oldest first. Not in
   * `playedContentIds`: a set cannot hold a letter twice, and the draw cycles
   * through them again once every one has gone.
   */
  playedLetters: PetitBacLetter[]
  players: Map<PlayerId, Participant>
  round: Round | null
  settings: RoomSettings
  /**
   * As many as `settings.teams` counts, in team order, and empty when the room
   * plays seat by seat. Who sits in each is the seats' to say — see
   * `Participant.teamId` — so a seat that goes leaves its team with nothing to
   * tidy up.
   */
  teams: RoomTeam[]
  /** Candidates without their audio, which `trackPreviews` holds for a few. */
  trackPool: TrackIdentity[]
  /** What `trackPool` was asked for, `null` before its first fill. */
  trackPoolAsk: PoolAsk | null
  /**
   * The clip addresses of the few candidates ready to open a round without
   * asking Deezer, by track id. Each expires (`previewExpiresAt`).
   */
  trackPreviews: ReadonlyMap<string, string>
}

/** The settings that decide which tracks a pool holds. */
export type PoolAsk = Pick<
  BlindtestSettings,
  'homeContent' | 'homeCountry' | 'source'
>

/** A ready-made line as the bank deals it, its letter already filled in. */
export type DealtChallengeLine = {
  id: string
  labels: ChallengeLabels
}

export type Participant = {
  /**
   * The seat's pawn before the round on screen, in a room that plays without
   * teams; nought everywhere else. See `RoomTeam.bankedCase`.
   */
  bankedCase: number
  /** The seat's own pawn colour, 1-based; a team's colour covers it. */
  colour: number
  /** The head worn with `colour`; a team's pawn covers it with a round one. */
  head: PawnHead
  /**
   * When the socket closed, and `null` while it is open. It is what tells a
   * player who locked their screen apart from one who has gone: see
   * `@melee/core/room/seat-presence` for the two windows it feeds.
   */
  disconnectedAt: number | null
  /**
   * What the table dealt this seat in place of a name, and absent on a seat
   * that gave one — on arrival, or since (`renameSeat`).
   */
  guestNumber?: number
  id: PlayerId
  isConnected: boolean
  /** Said by the seat between two rounds, and cleared as the next one opens. */
  isReady: boolean
  nickname: Nickname
  /**
   * Survives a disconnect: the seat is held, the score with it. The digest of
   * the id the screen replays, never the id itself (`digestOf`, on `hello`).
   */
  sessionId: SessionId
  score: number
  /**
   * When `sessionId` took this seat: as the seat was created, or as
   * `takesBackAwaySeat` handed it to another screen — a session coming back to
   * its own seat leaves it. A host claim without the token is admitted only
   * from a seat taken before the console left (`hostLeftAt`).
   */
  seatedAt: number
  /** `null` in a room without teams, and for a seat still waiting to be dealt or to choose. */
  teamId: TeamId | null
}

export type RoomTeam = {
  colour: number
  id: TeamId
  name: TeamName | null
  /**
   * Every round already left behind plus the host's adjustments. The round on
   * screen is added on the way out rather than here, because a slate verdict
   * can still be taken back while its reveal is up — see `team-scores.ts`.
   */
  bankedScore: number
  /**
   * The pawn's case before the round on screen, adjustments included; the
   * round's move is added on the way out, for the reason the score's is.
   * Walked on points too, where no screen draws it (`liveMoves`).
   */
  bankedCase: number
}

/**
 * Everything one player did in a simultaneous round, graded as it arrived. It
 * is projected twice: as a name and a time while the round runs, and with what
 * they said once the answer is public.
 *
 * Typed mode takes as many guesses as the clip allows, so this accumulates.
 * Choice mode fills it once and refuses a second pick.
 *
 * The verdict is the union rather than the blind test's halves, because a game
 * judged on one claim is answered simultaneously too — and the shape it is
 * judged in belongs to the game, not to the mode.
 */
/** One seat's unsent answer — see `player.lean`. */
/** A calculation a seat sent and the server accepted, with the value it reaches over the round's tiles. */
export type SentCalculation = { steps: Calculation; value: number }

export type Lean = {
  attempt: LeanAnswer
  graded: { said: string; verdict: Verdict }
}

/** A seat's pick in a five-clues round, stamped as it last changed. */
export type FiveCluesPick = {
  choiceIndex: number
  /** On the round's own clock, which its pay is read off. */
  elapsedMs: number
  /** When the server heard it, the attempt's stamp on the reveal. */
  heardAt: number
}

export type PlayerAttempts = {
  /** Their first guess of any kind — the name appearing on the room's screen. */
  firstGuessedAt: number
  /** Taken from the seat's last lean as the round closed, never sent. */
  isUnsent: boolean
  /**
   * How far **into the round** their first guess that banked a half landed, and
   * `null` while they have none. The speed bonus is paid from this rather than
   * from arrival: being quickly wrong wins nothing, and with several guesses
   * allowed it must not win a queue place either.
   *
   * The round's own clock, never a wall clock — it stops while the host is away,
   * and a room whose console blinked would otherwise be charged for the pause.
   * On the blind test, where a pair is two claims and one score, it is the
   * **first** half that stamps it: the race the bonus prices was already won by
   * whoever recognised the track, and the other half is usually typed in the
   * same breath.
   */
  scoredAfterMs: number | null
  /** The guesses that banked a half, in the order they landed. */
  landed: string[]
  /** Their latest guess that banked nothing — what the reveal shows when nothing landed. */
  lastMiss: string | null
  playerId: PlayerId
  verdict: Verdict
}

/**
 * One press, and when the server heard it. There is nothing else to record: the
 * whole of a reflex answer or an inner clock count is that it happened, and
 * what it is worth is the gap to the flip or to the target.
 */
export type StampedPress = {
  atServerTime: number
  playerId: PlayerId
}

/**
 * The refusals that change what a seat sees while a round plays: the room
 * held, or a seat that arrived after the round's start.
 */
export type SeatRefusal = Extract<
  ProtocolErrorCode,
  'host_away' | 'joined_mid_round' | 'room_paused'
>

/** One seat's race through a puzzles round's boards. */
export type PuzzleRace<TBoard> = {
  /** The board in hand as the seat's moves left it, `null` while it stands as dealt. */
  board: TBoard | null
  /** How many boards the seat cleared, which is also the board it is on. */
  cleared: number
  /** How far into the round, on its own clock, the seat cleared its last board; `null` before its first. */
  lastClearedAfterMs: number | null
  /** How many of the seat's moves were refused this round; absent on a room stored before it was counted. */
  refused?: number
  /** How many moves were taken on the board in hand; absent on a room stored before it was counted. */
  steps?: number
}

/** A puzzles round on one puzzle's board and move. */
export type PuzzlesRound<TPuzzle extends PuzzleKind, TBoard, TMove> = {
  /**
   * The round's boards as dealt, easy to hard, each with its shortest way's
   * length. The easy one is dealt as the round opens and the two others behind
   * its frame, `null` until then. Never a reach: a room is stored after every
   * change, and a reach holds functions.
   */
  boards: (DealtPuzzleBoard<TBoard> | null)[]
  kind: 'puzzles'
  puzzle: TPuzzle
  /** Each board as dealt and its shortest way, worked out as the round closes for the reveal to replay; empty before. */
  replays: ({ board: TBoard; way: TMove[] } | null)[]
  /** Each seat that has moved; a seat absent here is on the easy board as dealt. */
  seats: Map<PlayerId, PuzzleRace<TBoard>>
}

export type Round = {
  activeBuzz: {
    atServerTime: number
    /** `null` when the window is unlimited, or while the round is frozen. */
    expiresAt: number | null
    /**
     * What the window had left when the host walked away, so it resumes with
     * that rather than with a fresh go or an expiry nobody could answer into.
     */
    frozenWithMsLeft: number | null
    playerId: PlayerId
  } | null
  /**
   * When the reveal on screen gives way to the next round, and `null` whenever
   * nothing is counting it down. The hold is stamped where it *starts* rather
   * than where its timer is armed, because every path to a reveal broadcasts
   * before arming: a deadline computed beside the `setTimeout` would reach the
   * room one snapshot after the reveal it belongs to. `armAutoAdvance` reads
   * this instead of the setting, which is also what stops a second call
   * extending a hold already running.
   */
  advancesAt: number | null
  /**
   * The host let this reveal's holds go and starts the next round by hand: the
   * setting's hold and the ready one both stay off until the round opens.
   */
  isHoldWaived: boolean
  /** Whether `advancesAt` is the hold every seat being ready armed. */
  isReadyHold: boolean
  /**
   * Where the setting's own hold ends, kept apart from `advancesAt` so a seat
   * taking its ready back returns the reveal to it rather than to nothing.
   */
  settingHoldEndsAt: number | null
  /** Buzzer mode leaves this empty; the other two fill it as frames arrive. */
  attempts: PlayerAttempts[]
  awards: Award[]
  /**
   * What each seat's screen last held and had not sent, graded as it landed so
   * closing the round needs no atlas to measure a pawn. Read once, as the round
   * closes, for the seats with no attempt; it never reaches any view.
   */
  leans: Map<PlayerId, Lean>
  /**
   * What the host paid each team straight, in a room whose teams answer aloud
   * and so hold no seat for `awards` to pay. Added to the sum of the seats'
   * awards in the team's round result, which is nought there.
   */
  teamAwards: TeamAward[]
  /**
   * What the round is asking, in the vocabulary of the game asking it — and the
   * answer, which lives here and reaches the wire only through `room-view.ts`.
   * The bare buzzer's arm carries neither: the room owns the question, and the
   * server is only there to say who was first.
   *
   * Choice mode's candidates are shuffled once when the round opens, so their
   * order carries nothing. `correctChoiceIndex` is the one field in the whole
   * model that must never be projected.
   */
  content:
    | {
        choices: TrackIdentity[]
        /** Stamped from the room's window as the round opens — see `ClipSpan`. */
        clip: ClipSpan
        /** What the clip route answers to: minted with the track, and naming nothing of it. */
        clipId: string
        correctChoiceIndex: number | null
        kind: 'blindtest'
        /** Moved by the host under the reveal alone — see `ClipPlayback`. */
        playback: ClipPlayback
        track: HostTrack
      }
    | { kind: 'buzzer' }
    | {
        kind: 'challenge'
        /**
         * The line in every locale — a typed one is the same text under each —
         * and `null` once the bank is spent and nothing was typed.
         */
        labels: ChallengeLabels | null
      }
    | {
        /**
         * Whether a cell one seat alone found pays double, read off the
         * settings as the round opens so a switch flipped mid-round pays the
         * next one. Never in a spoken round.
         */
        doublesLoneFinds: boolean
        kind: 'blacksquare'
        /**
         * Each seat's lines that found something, and its latest that found
         * nothing — a miss replaces the one before, so a seat sending a
         * hundred lines holds eleven at most.
         */
        lines: (BlackSquareSentLine & { playerId: PlayerId })[]
        /**
         * Who says the answers and who ticks them, in a spoken round; `null`
         * in a typed one. `guessers` is the guessing team as the round opened,
         * so the reveal names who found the cells the keeper ticked.
         */
        spoken: {
          guessers: PlayerId[]
          guessingTeamId: TeamId
          keeperId: PlayerId
          sheet: CellsVerdict
        } | null
        /** The nine and the black word; what each seat found is on its attempts. */
        theme: BlackSquareTheme
      }
    | {
        kind: 'innerclock'
        /** In arrival order; a count is measured from the round's `startsAt`. */
        presses: StampedPress[]
        targetSeconds: number
      }
    | {
        kind: 'matchsticks'
        /** Every seat's move in a `move` round, in the order they landed; none on the buzzer. */
        moves: SentMove[]
        puzzle: MatchsticksPuzzle
        /** Every move that answers it; never empty, and it reaches the host arm alone. */
        solutions: MatchsticksSolution[]
      }
    | {
        categories: PetitBacCategory[]
        /** One per category, in order: every one `open` until the sheets close, then voted one at a time. */
        categoryStates: PetitBacCategoryState[]
        /** The seats whose stop the console took back this round, barred from calling another. */
        barredStoppers: Set<PlayerId>
        kind: 'petitbac'
        letter: PetitBacLetter
        /** Who refused which row, by category index then row key. */
        refusals: Map<number, Map<string, Set<PlayerId>>>
        /** Every seat's lines by category index; a cleared line is deleted, never stored empty. */
        sheets: Map<PlayerId, Map<number, string>>
        sheetsClosed: boolean
        /** Round time the sheets close at after a stop — elapsed, so a paused room freezes the grace too. */
        stopClosesAtElapsedMs: number | null
        stoppedBy: PlayerId | null
        /** Read off the settings as the round opens, so a switch flipped mid-round decides the next one. */
        stopsWhenFull: boolean
        /** The row keys the console struck out, by category index: refused whatever the votes say. */
        struckKeys: Map<number, Set<string>>
        /** Who said they are done with the category being voted; emptied as the next one goes up. */
        votesDone: Set<PlayerId>
      }
    | {
        choices: LocalizedText[]
        correctChoiceIndex: number | null
        kind: 'quiz'
        question: HostQuestion
      }
    | {
        /**
         * How long after the round starts the screen flips, drawn once as it
         * opens. The delay rather than the moment, because when a round starts
         * is the round's own fact and holding both would be holding two
         * answers to it — `room-view.ts` adds them on the way out.
         */
        flipDelayMs: number
        kind: 'reflex'
        /** In arrival order, which is the only ordering anyone can trust. */
        presses: StampedPress[]
      }
    | {
        /** The item on the wall — always a closed one — and `null` until the first closes. */
        currentItemIndex: number | null
        /** One per item, in order; the sheet's length is theirs. */
        items: SheetItem[]
        /** The host's memo by item index. It reaches the host arm and no other. */
        keys: Map<number, string>
        kind: 'slate'
        /** The items whose key the host put up; only ever closed ones. */
        revealedKeyIndexes: Set<number>
        /** Every player's lines by item index; a cleared line is deleted, never stored empty. */
        sheets: Map<PlayerId, Map<number, string>>
      }
    | {
        /** In the order they were dealt, which is shuffled; the years are the answer. */
        events: DatedTimelineEvent[]
        kind: 'timeline'
      }
    | {
        kind: 'atlas'
        /** A `name` round's, and `null` in a `place` round. */
        naming: AtlasNaming | null
        /** Every seat's marker, in the order they landed; a team's answer is one per seat. */
        placements: Placement[]
        target: AtlasRoundTarget
      }
    | {
        /** Drawn by the server; on every screen until it hides, and the answer. */
        colour: ColourHex
        kind: 'swatch'
        /** Every seat's colour, in the order they landed. */
        sent: SentColour[]
        /** How long the colour stays up, stamped as the round opens. */
        showMs: number
      }
    | {
        kind: 'scale'
        /** The target's true height over the reference's: the answer. */
        ratio: number
        reference: ServedScaleFigure
        /** Every seat's size, in the order they landed. */
        sent: SentSize[]
        target: ServedScaleFigure
      }
    | {
        /** Every ballot, in the order they landed; who voted for whom leaves the server only with the reveal's tally. */
        ballots: { playerId: PlayerId; seatId: PlayerId }[]
        kind: 'mostlikely'
        labels: MostLikelyLabels
      }
    | {
        /** Every seat's guess, in the order they landed. */
        guesses: SentEstimate[]
        kind: 'estimate'
        question: EstimateQuestion
        /** The truth, in the family's unit; the answer, sent to no player before the reveal. */
        value: number
      }
    | {
        kind: 'higherlower'
        /** In the order they are played, each with both values: the answer, sent to no player before the reveal. */
        pairs: ValuedHigherLowerPair[]
        /** Every seat's sheet, in the order they landed. */
        sheets: SentHigherLowerSheet[]
      }
    | {
        kind: 'mysteryword'
        /** The dictionary the word was drawn from and every try is checked against. */
        language: QuestionLanguage
        /** Every seat's accepted tries, folded, first try first; a refused try is never kept. */
        tries: Map<PlayerId, string[]>
        /** Folded to `A`–`Z`: the answer, sent to no screen but a seatless console before the reveal. */
        word: string
      }
    | {
        /** How long the draw's longest word is: what a seat's word is paid against, and what closes its sending. */
        bestLength: number
        /** The draw's longest words the reveal names, familiar first: sent to no screen but a seatless console before the reveal. */
        bestWords: string[]
        kind: 'longestword'
        /** The dictionary the draw was solved against and every word is checked against. */
        language: QuestionLanguage
        /** The nine drawn letters, folded, in the order drawn: on every screen. */
        letters: string[]
        /** Every seat's accepted words, folded, first sent first; a refused word is never kept. */
        words: Map<PlayerId, string[]>
      }
    | {
        /** Every seat's accepted calculations, first sent first; a refused one is never kept. */
        calculations: Map<PlayerId, SentCalculation[]>
        kind: 'makenumber'
        /** One exact calculation using the fewest tiles: sent to no screen but a seatless console before the reveal. */
        solution: CalculationStep[]
        /** The number to make: on every screen. */
        target: number
        /** The six dealt tiles, in the order dealt: on every screen. */
        tiles: number[]
      }
    | {
        /** Every seat's sent answer as written, first sent first: on no screen before the reveal. */
        answers: CrowdAnswer[]
        kind: 'thinkalike'
        /** The groups the console put into others at the reveal, in the order merged. */
        merges: CrowdMerge[]
        /** The line to complete, in the room's language: on every screen. */
        prompt: string
      }
    | {
        /** The name, what a table says instead and the decoys, in every language: what a typed line in any of them is graded against. */
        answer: LocalizedQuestionAnswer
        /** Four names, each in every language, in a `choice` round, shuffled once as it opens; empty in a `typed` one. */
        choices: LocalizedText[]
        /** Stamped as the round opens, so a host moving the setting mid-round decides the next one. */
        clueDurationMs: number
        /** When the open clue opened, on the round's own clock, so a pause or the console away stops its window too. */
        clueOpenedAtElapsedMs: number
        /** Like the quiz's, the one field of this arm that must never be projected. */
        correctChoiceIndex: number | null
        kind: 'fiveclues'
        /** All five clues; a screen is sent only the ones already open. */
        ladder: FiveCluesLadder
        openClueIndex: number
        /**
         * The name each seat of a `choice` round holds, changed or taken back
         * while its clue is open and judged as that clue closes. Kept once
         * judged, so the seat's screen still shows which it took.
         */
        picks: Map<PlayerId, FiveCluesPick>
        /** Each seat that has guessed; a seat absent here is still racing, having guessed on no clue. */
        seats: Map<PlayerId, CluesSeat>
        subject: FiveCluesSubject
      }
    | {
        /** Where the pot bursts, in `POINT`s, drawn as the round opens: the answer, on no screen before the reveal. */
        burst: number
        /** Stamped as the round opens, the curve every screen draws the pot on. */
        climbMs: number
        kind: 'rush'
        /** The seat left in once every other had taken, set as the round ends on it; `null` when the pot burst first. */
        lastInId: PlayerId | null
        /** In arrival order, each paid what the pot held at its stamp. */
        takes: RushTake[]
      }
    | {
        /** The cards and what each seat holds up, timed on the round's own clock. */
        board: PairsBoard
        /** Board time the last pair was won, `null` while pairs are left: the round's end. */
        clearedAtMs: number | null
        /** Stamped as the round opens, so a constant moved by a deploy decides the next round only. */
        holdMs: number
        kind: 'pairsbrawl'
        missMs: number
        /** When the presses since the last snapshot are due on every screen, `null` with nothing new. */
        publishDueAt: number | null
        /** Empty as the round opens, dealt once the duel or the wave is known. */
        seatIds: PlayerId[]
        wave: PairsWave
      }
    | {
        hasTraps: boolean
        kind: 'lights'
        /** When the counts that moved since the last snapshot are due on every screen, `null` with nothing new: a tap never publishes on its own. */
        publishDueAt: number | null
        /** Built from the seed as the round opens, so a tap is checked without drawing the run again. On no screen: each builds its own. */
        run: LightsStep[]
        /** Each seat that has hit or trapped; a seat absent here has neither. */
        seats: Map<PlayerId, { hits: number; traps: number }>
        /** Drawn as the round opens, on every screen from the countdown. */
        seed: number
        /** Stamped as the round opens, so a host moving the setting mid-round decides the next one. */
        windowMs: number
      }
    | PuzzlesRound<'slidingBlocks', SlidingBoard, SlidingMove>
    | PuzzlesRound<'pipes', PipesBoard, PipesMove>
    | PuzzlesRound<'tiling', TilingBoard, TilingMove>
    | PuzzlesRound<'slidingTiles', SlidingTilesBoard, SlidingTilesMove>
  /**
   * How long the open phase runs, stamped as the round opens so a host moving
   * the setting mid-round decides the next round rather than cutting this one
   * short. `null` for a game with no round clock.
   */
  /**
   * The ids its opening dealt, a line the host wrote left out: what its log
   * line names, and the bank rows the ledger counts it under. Empty for a
   * game that deals nothing, and for a round stored before it was kept.
   */
  dealtIds: string[]
  /** The two seats this round is a duel between, `null` when everyone plays it. */
  duel: RoundDuel | null
  /**
   * The two places among a `staked` round's four candidates its duo shows —
   * the answer and one decoy, in the order the four stand — drawn once as it
   * opens, so every duo seat reads the same pair: two seats comparing two
   * different pairs would read the answer off what they share. Empty in every
   * other round.
   */
  duoChoiceIndexes: number[]
  durationMs: number | null
  /**
   * The round's own clock, and the pair that makes a miss resumable: a buzz
   * stops it, and the round has to know how much is left rather than handing
   * the next player a fresh thirty seconds. A game with no clock — the bare
   * buzzer — still winds it, and nothing ever reads the total.
   */
  elapsedMs: number
  /**
   * Server time the round was held from — `host.pause`, or the last console
   * going — and `null` while nothing holds it. The first hold stamps it and
   * the resume that lets the round go clears it, taking that long out of
   * everything measured from `startsAt`.
   */
  heldSince: number | null
  id: RoundId
  index: number
  /**
   * The host is holding the room with `host.pause`. Kept apart from the clock
   * the host walking away holds, because a console coming back must not let go
   * of a pause it asked for.
   */
  isPaused: boolean
  /**
   * Whether the reveal's log line is written. On the round rather than beside
   * it, so an object woken after the reveal does not write a second.
   */
  isRevealLogged: boolean
  /**
   * The seats that arrived while the round played and may still answer it —
   * see `admitLateSeat`. The round never waits for one, and one that answered
   * is stamped into `openedWithPlayerIds` as the round closes.
   */
  lateSeatIds: Set<PlayerId>
  /** The line-up entry the round was opened from — see `RoundView['lineUpAt']`. */
  lineUpAt: number | null
  lockedOutPlayerIds: Set<PlayerId>
  /**
   * The answer mode the round was opened on. A simultaneous round is scored on
   * the way out from it, so the room's setting moving mid-round must not reach
   * it: a typed round switched to `choice` would pay a typed answer at a pick's
   * rate. The floor's window is the exception — see `floorWindowMs`.
   */
  mode: ModeSettings
  /**
   * Who the round is played by, and `null` until its clip starts — see
   * `@melee/core/round/round-roster`. One stamp covers the whole round.
   *
   * The slate stamps each item as it closes instead, and this only once none
   * is left open: its sheet has no clock and no race, so a friend arriving
   * mid-sheet is owed every item still open rather than a wait.
   */
  openedWithPlayerIds: RoundRoster
  /** The room's `paysForSpeed` as the round opened, so turning it mid-round decides the next one. */
  paysForSpeed: boolean
  /**
   * How many of each `SeatRefusal` the round answered before its reveal, kept
   * for the one log line the reveal writes rather than logged a press at a
   * time.
   */
  refusals: Record<SeatRefusal, number>
  revealed: boolean
  /** The screens that flagged this revealed question, counted on its row in `rounds`. */
  reviewFlags: Set<ReviewFlagger>
  /** What each seat of a `staked` round took, once and for good; empty in every other mode. */
  stakes: Map<PlayerId, Stake>
  /** Server time the round last started or resumed running; `null` while paused. */
  runningSince: number | null
  /**
   * When the round's clip, count or wait starts. A round held while it plays
   * is the same round started that much later, so a resume moves this on by
   * the hold — see `takeHoldOutOfRound`.
   */
  startsAt: number | null
}
