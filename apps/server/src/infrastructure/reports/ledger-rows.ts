import type { RoundPay } from '@melee/protocol/admin'
import type { GameSettings } from '@melee/protocol/game'
import type { TableConsole } from '@melee/protocol/http'
import type { RoomSettings } from '@melee/protocol/room'
import type { Award } from '@melee/protocol/scoring'

import { isPerfectPay } from '@melee/core/scoring/perfect-pay'
import { pointsFor } from '@melee/core/scoring/verdict'

import type { Room, Round } from '@/domain/room/room'
import { liveMoves, liveRoundResult } from '@/domain/room/team-service'
import {
  bankIdsOf,
  dealtLabelOf,
  dealtProposalsOf,
  isDealtFromBank
} from '@/domain/round/dealt-label'
import { pickedIndexIn } from '@/domain/round/held-pick'
import { tierOfBankedQuestion } from '@/infrastructure/questions/question-bank'

import { settingsWithoutTypedText } from './ledger-settings'

/** How long a row of `rounds` or `tables` is kept, said on the legal page in all three dictionaries. */
export const LEDGER_RETENTION_MS = 396 * 86_400_000

/** How long a row of `tables` keeps its city, said on the legal page in all three dictionaries. */
export const CITY_RETENTION_MS = 30 * 86_400_000

/** One row of `rounds`: counts, ids and the bank's own label, never a nickname, an answer or a typed word. */
export type RoundRow = {
  answers: number
  build: string
  /** Picks per candidate in the order the round showed them, and which was right; `null` outside `choice`. */
  choiceCounts: { correct: number; counts: number[] } | null
  contentId: string | null
  correct: number
  endedAt: number
  flags: number
  game: string
  isDriven: boolean
  isDropped: boolean
  isOwn: boolean
  /** What the round dealt, in the bank's French words — see `dealtLabelOf`; `null` with no bank row. */
  label: string | null
  language: string | null
  level: string | null
  /** The median of the round's timed answers, on its own clock. */
  medianMs: number | null
  mode: string
  /** What the round paid each seat and walked each pawn; `null` on a row kept before the column. */
  pay: RoundPay | null
  players: number
  roundId: string
  rubric: string | null
  /** How many seats took each help, in a staked round alone. */
  stakeCounts: StakeCounts | null
  tableId: string
  tier: string | null
}

export type StakeCounts = { cash: number; duo: number; square: number }

export type TableEnding = 'abandoned' | 'closed' | 'idle'

export type TableRow = {
  build: string
  /** Emptied after `CITY_RETENTION_MS`; the row stays. */
  city: string | null
  closedAt: number
  console: TableConsole | null
  door: string | null
  ending: TableEnding
  games: string[]
  hadWall: boolean
  isDriven: boolean
  isOwn: boolean
  /** Whether the host changed the ready-made line-up after loading it. */
  isReadyMadeChanged: boolean
  openedAt: number
  peakSeats: number
  readyMade: string | null
  /** The ready-made line-up's settings as it was loaded, none of the host's words in them. */
  readyMadeSettings: RoomSettings | null
  rounds: number
  /** The settings the table closed on, none of the host's words in them; `null` on a row kept before the column. */
  settings: RoomSettings | null
  tableId: string
}

const medianOf = (values: number[]): number | null => {
  const sorted = values.toSorted((left, right) => left - right)
  const middle = Math.floor(sorted.length / 2)

  if (sorted.length === 0) {
    return null
  }

  return sorted.length % 2 === 1
    ? (sorted[middle] ?? null)
    : Math.round(((sorted[middle - 1] ?? 0) + (sorted[middle] ?? 0)) / 2)
}

/** The game's settings, only while they are still the game the round was opened on. */
const settingsOf = (room: Room, round: Round): GameSettings | null =>
  room.settings.game?.kind === round.content.kind ? room.settings.game : null

const languageOf = (settings: GameSettings | null): string | null =>
  settings !== null && 'language' in settings ? settings.language : null

const levelOf = (settings: GameSettings | null): string | null =>
  settings !== null && 'difficulty' in settings
    ? String(settings.difficulty)
    : null

/**
 * The row a round is counted under: a track's id, a question's, or every bank
 * row a round dealt joined — five pairs or five events are one round, so one
 * row. `null` when it dealt none, which names nothing.
 */
const contentIdOf = (round: Round): string | null => {
  const { content } = round

  if (content.kind === 'blindtest') {
    return String(content.track.id)
  }

  return bankIdsOf(round).join(' ') || null
}

const rubricOf = (
  round: Round,
  settings: GameSettings | null
): Pick<RoundRow, 'rubric' | 'tier'> => {
  const { content } = round

  switch (content.kind) {
    case 'blindtest':
      return {
        rubric: settings?.kind === 'blindtest' ? settings.source.kind : null,
        tier: null
      }
    case 'quiz':
      return {
        rubric: content.question.category,
        tier: tierOfBankedQuestion(content.question.id)
      }
    case 'fiveclues':
      return { rubric: content.subject, tier: null }
    case 'puzzles':
      return { rubric: content.puzzle, tier: null }
    case 'estimate':
      return { rubric: content.question.kind, tier: null }
    default:
      return { rubric: null, tier: null }
  }
}

/** Which candidate each attempt picked: a quiz says its index, a blind test the pick's own line. */
const picksOf = (round: Round): RoundRow['choiceCounts'] => {
  const { content } = round

  if (
    !('correctChoiceIndex' in content) ||
    content.correctChoiceIndex === null
  ) {
    return null
  }

  const counts = content.choices.map(() => 0)

  for (const attempt of round.attempts) {
    // Typed, `2` would read as the third proposal.
    if (round.stakes.get(attempt.playerId) === 'cash') {
      continue
    }

    const index = pickedIndexIn({ attempts: attempt, content })

    if (index !== null && index < counts.length) {
      counts[index] = (counts[index] ?? 0) + 1
    }
  }

  return { correct: content.correctChoiceIndex, counts }
}

/** The proposals by name with their picks, a host's own line left out: its words are never kept. */
const proposalsOf = (round: Round): RoundPay['proposals'] => {
  const picks = picksOf(round)
  const labels = isDealtFromBank(round) ? dealtProposalsOf(round.content) : []

  return picks === null || labels.length === 0 ? null : { ...picks, labels }
}

/**
 * A staked pick keeps its award off the top step on purpose
 * (`isPerfectStake`), yet it was the right answer, and the ledger counts it.
 */
const isRight = (round: Round, award: Award): boolean =>
  award.isPerfect ||
  (round.mode.kind === 'staked' && isPerfectPay(pointsFor(award.verdict)))

const stakeCountsOf = (round: Round): StakeCounts | null => {
  if (round.mode.kind !== 'staked') {
    return null
  }

  const counts: StakeCounts = { cash: 0, duo: 0, square: 0 }

  for (const stake of round.stakes.values()) {
    counts[stake] += 1
  }

  return counts
}

/**
 * Read at the reveal, while the round is still on screen: its moves are the
 * ones `bankRound` will add as it is left behind.
 */
const roundPayOf = (room: Room, round: Round): RoundPay => {
  const { board } = room.settings
  const isWalked = room.round === round
  const moves = isWalked ? liveMoves(room) : []
  const casesOf = (id: string): number =>
    moves.find((move) => move.pawnId === id)?.cases ?? 0
  const playedBy = new Set([
    ...(round.openedWithPlayerIds ?? room.players.keys()),
    ...round.awards.map((award) => award.playerId)
  ])
  const hasTeams = room.teams.length > 0

  return {
    board: board.kind,
    catchUp: board.kind === 'track' && board.catchUp,
    durationMs: round.durationMs,
    length: board.kind === 'track' ? board.length : null,
    paysForSpeed: round.paysForSpeed,
    proposals: proposalsOf(round),
    seats: [...room.players.values()]
      .filter((seat) => playedBy.has(seat.id))
      .map((seat) => ({
        awards: round.awards
          .filter((award) => award.playerId === seat.id)
          .map(({ playerId: _playerId, ...award }) => award),
        caseBefore: isWalked && !hasTeams ? seat.bankedCase : null,
        cases: isWalked && !hasTeams ? casesOf(seat.id) : null,
        pawn: { colour: seat.colour, head: seat.head },
        stake: round.stakes.get(seat.id) ?? null,
        team: hasTeams
          ? (room.teams.find((team) => team.id === seat.teamId)?.colour ?? null)
          : null
      })),
    teams: room.teams.map((team) => ({
      caseBefore: isWalked ? team.bankedCase : null,
      cases: isWalked ? casesOf(team.id) : null,
      colour: team.colour,
      points: room.round === round ? liveRoundResult(room, team.id) : 0
    }))
  }
}

export const roundRowOf = ({
  build,
  isDropped,
  now,
  room,
  round
}: {
  build: string
  isDropped: boolean
  now: number
  room: Room
  round: Round
}): RoundRow => {
  const settings = settingsOf(room, round)
  const answered = round.awards.filter((award) => !award.isUnsent)

  return {
    ...rubricOf(round, settings),
    answers: Math.max(answered.length, round.attempts.length),
    build,
    choiceCounts: round.mode.kind === 'choice' ? picksOf(round) : null,
    contentId: contentIdOf(round),
    correct: round.awards.filter((award) => isRight(round, award)).length,
    endedAt: now,
    flags: round.reviewFlags.size,
    game: round.content.kind,
    isDriven: room.ledger.isDriven,
    isDropped,
    isOwn: room.ledger.isOwnTable,
    label: isDealtFromBank(round) ? dealtLabelOf(round.content) : null,
    language: languageOf(settings),
    level: levelOf(settings),
    medianMs: medianOf(
      round.awards.flatMap((award) =>
        award.scoredAfterMs === null ? [] : [award.scoredAfterMs]
      )
    ),
    mode: round.mode.kind,
    pay: roundPayOf(room, round),
    players: round.openedWithPlayerIds?.size ?? room.players.size,
    roundId: round.id,
    stakeCounts: stakeCountsOf(round),
    tableId: room.ledger.tableId
  }
}

export const tableRowOf = ({
  build,
  ending,
  now,
  room
}: {
  build: string
  ending: TableEnding
  now: number
  room: Room
}): TableRow => ({
  build,
  city: room.ledger.city,
  closedAt: now,
  console: room.ledger.console,
  door: room.ledger.door,
  ending,
  games: room.ledger.gamesPlayed,
  hadWall: room.ledger.hadWall,
  isDriven: room.ledger.isDriven,
  isOwn: room.ledger.isOwnTable,
  isReadyMadeChanged: room.ledger.readyMade?.isChanged ?? false,
  openedAt: room.createdAt,
  peakSeats: room.ledger.peakSeats,
  readyMade: room.ledger.readyMade?.id ?? null,
  readyMadeSettings:
    room.ledger.readyMade === null
      ? null
      : settingsWithoutTypedText(room.ledger.readyMade.loaded),
  rounds: room.ledger.roundsPlayed,
  settings: settingsWithoutTypedText(room.settings),
  tableId: room.ledger.tableId
})
