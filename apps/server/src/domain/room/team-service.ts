import { Result } from '@adrienlcp/result'

import {
  type BoardPosition,
  DEFAULT_TRACK_SETTINGS,
  POINTS_PER_CASE,
  type TrackSettings
} from '@melee/protocol/board'
import type { ScoreChange } from '@melee/protocol/client-message'
import type { PlayerId } from '@melee/protocol/identifiers'
import type { Stake } from '@melee/protocol/room'
import type { Award } from '@melee/protocol/scoring'
import {
  DEFAULT_TEAMS_SETTINGS,
  MIN_TEAMS,
  PAWN_COLOUR_COUNT,
  type Team,
  type TeamId,
  type TeamName,
  type TeamsSettings
} from '@melee/protocol/team'

import {
  advanceOnTrack,
  type PawnId,
  type PawnMove
} from '@melee/core/board/board-strategy'
import { roundTotalsOf } from '@melee/core/room/played-games'
import { hasJoinedAfterStart } from '@melee/core/round/round-roster'
import { countedPoints } from '@melee/core/scoring/counted-points'
import { isPerfectPay } from '@melee/core/scoring/perfect-pay'
import { teamForLateSeat } from '@melee/core/team/late-seat'
import {
  fieldsTeams,
  mostTeamsFor,
  teamCountOf,
  teamIdAt
} from '@melee/core/team/team-count'
import { isFairDeal } from '@melee/core/team/team-draw'
import {
  isTeamRoundPerfect,
  type PaidSeat,
  teamRoundResult
} from '@melee/core/team/team-score'

import { isSpokenRound } from '@/domain/round/black-square-round'

import type { Participant, Room, RoomTeam } from './room'
import { touch } from './room-service'

export type TeamRejection = 'colour_taken' | 'teams_locked'

export const seatsOf = (room: Room, teamId: TeamId): Participant[] =>
  [...room.players.values()].filter(
    (participant) => participant.teamId === teamId
  )

const findTeam = (room: Room, teamId: TeamId): RoomTeam | undefined =>
  room.teams.find((team) => team.id === teamId)

/**
 * Whether a settings frame moves the teams. Only the lobby may: a count or a
 * way of dealing changed mid-game would reshuffle a board half an evening
 * long, and once the game is under way a team changes one seat at a time.
 */
export const changesTeams = ({
  from,
  to
}: {
  from: TeamsSettings
  to: TeamsSettings
}): boolean => teamCountOf(from) !== teamCountOf(to) || from.kind !== to.kind

/**
 * The first pawn colour no team holds: a team added after another was
 * repainted must not take the colour that one moved to.
 */
const freeColourFor = (teams: readonly RoomTeam[]): number => {
  const taken = new Set(teams.map((team) => team.colour))

  return (
    Array.from({ length: PAWN_COLOUR_COUNT }, (_, index) => index + 1).find(
      (colour) => !taken.has(colour)
    ) ?? 1
  )
}

const newTeam = ({
  index,
  teams
}: {
  index: number
  teams: readonly RoomTeam[]
}): RoomTeam => ({
  bankedCase: 0,
  bankedScore: 0,
  colour: freeColourFor(teams),
  id: teamIdAt(index),
  name: null
})

/**
 * Keeps the room's teams as many as the setting counts. A team beyond the new
 * count goes and its seats wait for the next deal; the teams that stay keep
 * their names, their seats and their scores.
 */
export const fitTeamsToSettings = (room: Room): void => {
  const count = teamCountOf(room.settings.teams)

  const teams = room.teams.slice(0, count)

  while (teams.length < count) {
    teams.push(newTeam({ index: teams.length, teams }))
  }

  room.teams = teams

  for (const participant of room.players.values()) {
    if (
      participant.teamId !== null &&
      findTeam(room, participant.teamId) === undefined
    ) {
      participant.teamId = null
    }
  }
}

export const drawTeams = ({
  assignment,
  now,
  room
}: {
  assignment: readonly (readonly PlayerId[])[]
  now: number
  room: Room
}): Result<void, TeamRejection> => {
  if (
    room.phase !== 'lobby' ||
    room.settings.teams.kind !== 'drawn' ||
    assignment.length !== room.teams.length ||
    !isFairDeal({ assignment, seatIds: [...room.players.keys()] })
  ) {
    return Result.failure('teams_locked')
  }

  room.teams.forEach((team, index) => {
    for (const seatId of assignment[index] ?? []) {
      const participant = room.players.get(seatId)

      if (participant !== undefined) {
        participant.teamId = team.id
      }
    }
  })

  touch(room, now)

  return Result.success()
}

/**
 * A seat picking its own team: in the lobby of a room whose teams are chosen,
 * as often as it likes. Past the lobby a seat that arrived late and holds none
 * may pick once — after that, only the host moves it.
 */
export const chooseTeam = ({
  now,
  participant,
  room,
  teamId
}: {
  now: number
  participant: Participant
  room: Room
  teamId: TeamId
}): Result<void, TeamRejection> => {
  if (
    room.settings.teams.kind !== 'chosen' ||
    findTeam(room, teamId) === undefined ||
    (room.phase !== 'lobby' && participant.teamId !== null)
  ) {
    return Result.failure('teams_locked')
  }

  participant.teamId = teamId
  touch(room, now)

  return Result.success()
}

export const moveSeat = ({
  now,
  playerId,
  room,
  teamId
}: {
  now: number
  playerId: PlayerId
  room: Room
  teamId: TeamId
}): Result<void, TeamRejection> => {
  const participant = room.players.get(playerId)

  if (participant === undefined || findTeam(room, teamId) === undefined) {
    return Result.failure('teams_locked')
  }

  participant.teamId = teamId
  touch(room, now)

  return Result.success()
}

/**
 * The phases a team may change colour in: the lobby and between two rounds,
 * never while one plays, when its pawn changing colour loses the room the
 * track for the round.
 */
const RECOLOUR_PHASES: ReadonlySet<Room['phase']> = new Set([
  'finished',
  'lobby',
  'revealed'
])

export const recolourTeam = ({
  colour,
  now,
  room,
  teamId
}: {
  colour: number
  now: number
  room: Room
  teamId: TeamId
}): Result<void, TeamRejection> => {
  const team = findTeam(room, teamId)

  if (team === undefined || !RECOLOUR_PHASES.has(room.phase)) {
    return Result.failure('teams_locked')
  }

  if (room.teams.some((other) => other !== team && other.colour === colour)) {
    return Result.failure('colour_taken')
  }

  team.colour = colour
  touch(room, now)

  return Result.success()
}

export const renameTeam = ({
  name,
  now,
  room,
  teamId
}: {
  name: TeamName
  now: number
  room: Room
  teamId: TeamId
}): Result<void, TeamRejection> => {
  const team = findTeam(room, teamId)

  if (team === undefined) {
    return Result.failure('teams_locked')
  }

  team.name = name
  touch(room, now)

  return Result.success()
}

/**
 * A correction by hand, in what the room plays for: points on points, cases on
 * a track — a change of the other kind is refused, because the console sends
 * the one its screen shows. The standing no screen shows follows at
 * `POINTS_PER_CASE`, so a host who changes what the room plays for mid-game
 * finds the correction there too. A team's correction is banked straight away,
 * and either stops at zero: a negative standing is one nobody can read across
 * a room.
 */
export const adjustScore = ({
  change,
  now,
  room,
  target
}: {
  change: ScoreChange
  now: number
  room: Room
  target:
    | { kind: 'seat'; playerId: PlayerId }
    | { kind: 'team'; teamId: TeamId }
}): Result<void, TeamRejection | 'invalid_message'> => {
  if (
    change.kind !== (room.settings.board.kind === 'track' ? 'cases' : 'points')
  ) {
    return Result.failure('invalid_message')
  }

  if (target.kind === 'seat') {
    const participant = room.players.get(target.playerId)

    if (participant === undefined) {
      return Result.failure('invalid_message')
    }

    if (change.kind === 'points') {
      participant.score = Math.max(0, participant.score + change.points)

      if (room.teams.length === 0) {
        participant.bankedCase = Math.max(
          0,
          participant.bankedCase + casesWorth(change.points)
        )
      }
    } else if (room.teams.length === 0) {
      const walked = adjustCase({
        cases: change.cases,
        holder: participant,
        room
      })

      participant.score = Math.max(
        0,
        participant.score + walked * POINTS_PER_CASE
      )
    } else {
      return Result.failure('invalid_message')
    }

    touch(room, now)

    return Result.success()
  }

  const team = findTeam(room, target.teamId)

  if (team === undefined) {
    return Result.failure('teams_locked')
  }

  const points =
    change.kind === 'points'
      ? change.points
      : adjustCase({ cases: change.cases, holder: team, room }) *
        POINTS_PER_CASE

  team.bankedScore = Math.max(
    -liveRoundResult(room, team.id),
    team.bankedScore + points
  )

  if (change.kind === 'points') {
    team.bankedCase = Math.max(0, team.bankedCase + casesWorth(change.points))
  }

  touch(room, now)

  return Result.success()
}

/**
 * Where a seat with no team goes under `drawn` once there is a deal to join —
 * after the first draw, or once the game is under way. Before that the lobby is
 * still filling and the host has not dealt; the seat waits for the deal.
 */
export const placeArrivingSeat = (
  room: Room,
  participant: Participant
): void => {
  const hasDeal = [...room.players.values()].some(
    (seat) => seat.teamId !== null
  )

  if (
    participant.teamId === null &&
    room.settings.teams.kind === 'drawn' &&
    (room.phase !== 'lobby' || hasDeal)
  ) {
    placeSeat(room, participant)
  }
}

/** Every seat still without a team as a round opens, so *Start* never waits on a phone. */
export const placeUnseatedSeats = (room: Room): void => {
  for (const participant of room.players.values()) {
    if (participant.teamId === null) {
      placeSeat(room, participant)
    }
  }
}

/**
 * Turns the teams off when the table cannot field them, at the round that
 * takes the room out of the lobby: past it the teams are locked, so this is
 * the last moment a table of one is still told it plays alone. A count the
 * seats cannot fill comes down to the most they can, so the seats of the teams
 * it takes out are placed again rather than left as teams of one. Teams
 * answering aloud hold no seats and are the host's to count.
 */
export const standDownTeamsShortOfPlayers = (room: Room): void => {
  const { teams } = room.settings

  if (teams.kind !== 'drawn' && teams.kind !== 'chosen') {
    return
  }

  const mostTeams = mostTeamsFor(room.players.size)

  if (teams.count > mostTeams && mostTeams >= MIN_TEAMS) {
    room.settings = {
      ...room.settings,
      teams: { ...teams, count: mostTeams }
    }
    fitTeamsToSettings(room)
  }

  placeUnseatedSeats(room)

  const filledTeamCount = room.teams.filter(
    (team) => seatsOf(room, team.id).length > 0
  ).length

  if (fieldsTeams({ filledTeamCount, seatCount: room.players.size })) {
    return
  }

  room.settings = { ...room.settings, teams: DEFAULT_TEAMS_SETTINGS }
  fitTeamsToSettings(room)
}

const placeSeat = (room: Room, participant: Participant): void => {
  participant.teamId = teamForLateSeat(
    room.teams.map((team) => ({
      connectedSeatCount: seatsOf(room, team.id).filter(
        (seat) => seat.isConnected
      ).length,
      id: team.id
    }))
  )
}

/** What the round on screen pays a team to the thousandth, which walks its pawn. */
const liveRoundPay = (room: Room, teamId: TeamId): number =>
  room.round === null
    ? 0
    : liveSeatsResult({ awards: room.round.awards, room, teamId }) +
      hostPaid({ round: room.round, teamId })

/** What the round on screen adds to a team's score: its seats' printed points, so the table's sum is the board's. */
export const liveRoundResult = (room: Room, teamId: TeamId): number =>
  room.round === null
    ? 0
    : countedPoints(
        liveSeatsResult({
          awards: room.round.awards.map((award) => ({
            playerId: award.playerId,
            points: countedPoints(award.points)
          })),
          room,
          teamId
        })
      ) + hostPaid({ round: room.round, teamId })

const hostPaid = ({
  round,
  teamId
}: {
  round: NonNullable<Room['round']>
  teamId: TeamId
}): number =>
  round.teamAwards
    .filter((award) => award.teamId === teamId)
    .reduce((total, award) => total + award.points, 0)

/**
 * Whether the team's round on screen holds a perfect answer: a seat's, read
 * the way its result is added up, or a whole round the host paid the team.
 */
const liveRoundIsPerfect = (room: Room, teamId: TeamId): boolean =>
  room.round !== null &&
  (isTeamRoundPerfect({
    answersAsOne: answersAsOneIn(room),
    awards: room.round.awards,
    openedWithPlayerIds: room.round.openedWithPlayerIds,
    scoring: room.settings.teamScoring,
    seatIds: seatsOf(room, teamId).map((seat) => seat.id)
  }) ||
    room.round.teamAwards.some(
      (award) => award.teamId === teamId && isPerfectPay(award.points)
    ))

/** What the team's seats earned on the round on screen, read off `awards`. */
const liveSeatsResult = ({
  awards,
  room,
  teamId
}: {
  awards: readonly PaidSeat[]
  room: Room
  teamId: TeamId
}): number =>
  room.round === null
    ? 0
    : teamRoundResult({
        answersAsOne: answersAsOneIn(room),
        awards,
        openedWithPlayerIds: room.round.openedWithPlayerIds,
        scoring: room.settings.teamScoring,
        seatIds: seatsOf(room, teamId).map((seat) => seat.id)
      })

/**
 * A duel, a challenge's placing and a spoken round pay a team one attempt
 * held by every seat it was stamped on, rather than one per seat.
 */
const answersAsOneIn = (room: Room): boolean =>
  room.round !== null &&
  (room.round.duel !== null ||
    room.round.content.kind === 'challenge' ||
    isSpokenRound(room.round))

/** How much of the team's round the clock paid: its seats' results with and without their speed bonus. */
const liveSpeedBonus = (room: Room, teamId: TeamId): number => {
  const awards = room.round?.awards ?? []
  const answersOnly = awards.map((award) => ({
    playerId: award.playerId,
    points: award.points - award.speedBonus
  }))

  return (
    liveSeatsResult({ awards, room, teamId }) -
    liveSeatsResult({ awards: answersOnly, room, teamId })
  )
}

/** Whose pawn walks, what the round on screen paid it, how much of that the clock did, and when it answered. */
type TrackPawn = {
  holder: Participant | RoomTeam
  isPerfect: boolean
  points: number
  scoredAfterMs: number | null
  speedBonus: number
  tookHelp: boolean
}

/**
 * Whether every scoring award among these was a right duo or square: help
 * bought, not an answer short of right.
 */
const tookHelpOn = ({
  awards,
  stakes
}: {
  awards: readonly Award[]
  stakes: ReadonlyMap<PlayerId, Stake>
}): boolean => {
  const scoring = awards.filter((award) => award.points > 0)

  return (
    scoring.length > 0 &&
    scoring.every((award) => {
      const stake = stakes.get(award.playerId)

      return stake === 'duo' || stake === 'square'
    })
  )
}

/** The quickest perfect answer among these awards, on the round's clock — `null` where the clock raced none. */
const quickestPerfectMs = (awards: readonly Award[]): number | null => {
  const times = awards.flatMap((award) =>
    award.isPerfect && award.scoredAfterMs !== null ? [award.scoredAfterMs] : []
  )

  return times.length > 0 ? Math.min(...times) : null
}

/**
 * The teams in a room that plays in teams, and every seat otherwise — save a
 * seat that arrived after the round opened, which plays from the next one and
 * so stands where it is through this one.
 */
const trackPawnsOf = (room: Room): TrackPawn[] => {
  if (room.teams.length > 0) {
    return room.teams.map((team) => {
      const seatIds = new Set(seatsOf(room, team.id).map((seat) => seat.id))
      const isPerfect = liveRoundIsPerfect(room, team.id)

      return {
        holder: team,
        isPerfect,
        points: liveRoundPay(room, team.id),
        scoredAfterMs: isPerfect
          ? quickestPerfectMs(
              (room.round?.awards ?? []).filter((award) =>
                seatIds.has(award.playerId)
              )
            )
          : null,
        speedBonus: liveSpeedBonus(room, team.id),
        tookHelp: tookHelpOn({
          awards: (room.round?.awards ?? []).filter((award) =>
            seatIds.has(award.playerId)
          ),
          stakes: room.round?.stakes ?? new Map()
        })
      }
    })
  }

  const openedWithPlayerIds = room.round?.openedWithPlayerIds ?? null

  return [...room.players.values()]
    .filter(
      (seat) => !hasJoinedAfterStart({ openedWithPlayerIds, playerId: seat.id })
    )
    .map((seat) => {
      const awards = (room.round?.awards ?? []).filter(
        (award) => award.playerId === seat.id
      )

      return {
        holder: seat,
        isPerfect: awards.some((award) => award.isPerfect),
        points: awards.reduce((total, award) => total + award.points, 0),
        scoredAfterMs: quickestPerfectMs(awards),
        speedBonus: awards.reduce(
          (total, award) => total + award.speedBonus,
          0
        ),
        tookHelp: tookHelpOn({
          awards,
          stakes: room.round?.stakes ?? new Map()
        })
      }
    })
}

/**
 * The track a room on points walks its pawns on, drawn by no screen: no end
 * to stop at and no catch-up, which is a setting of the track the host lays.
 */
const UNSEEN_TRACK: TrackSettings = {
  ...DEFAULT_TRACK_SETTINGS,
  length: Number.POSITIVE_INFINITY
}

/** What a correction in points walks the pawn no screen shows. */
const casesWorth = (points: number): number =>
  Math.round(points / POINTS_PER_CASE)

/**
 * What the round on screen walks each pawn, from the cases they stood on
 * before it. A room on points walks them too, unseen, so a track laid mid-game
 * finds every pawn where the rounds already played put it.
 */
export const liveMoves = (room: Room): PawnMove[] => {
  if (room.round === null) {
    return []
  }

  const board =
    room.settings.board.kind === 'track' ? room.settings.board : UNSEEN_TRACK
  const pawns = trackPawnsOf(room)

  return advanceOnTrack({
    catchUp: board.catchUp,
    length: board.length,
    positions: new Map(
      pawns.map((pawn) => [pawn.holder.id, pawn.holder.bankedCase])
    ),
    results: pawns.map((pawn) => ({
      isPerfect: pawn.isPerfect,
      pawnId: pawn.holder.id,
      points: pawn.points,
      scoredAfterMs: pawn.scoredAfterMs,
      speedBonus: pawn.speedBonus,
      tookHelp: pawn.tookHelp,
      wasClocked: room.round?.paysForSpeed === true
    })),
    strategy: board.strategy
  }).moves
}

const moveOf = (moves: readonly PawnMove[], pawnId: PawnId): number =>
  moves.find((move) => move.pawnId === pawnId)?.cases ?? 0

/**
 * The round on screen paid into each team and each pawn for good, called just
 * before it is left behind — by the next round, or by the final board.
 */
export const bankRound = (room: Room): void => {
  const moves = liveMoves(room)

  if (room.round !== null) {
    room.paidRounds[room.round.index - 1] = roundTotalsOf(room.round.awards)
  }

  for (const team of room.teams) {
    team.bankedScore += liveRoundResult(room, team.id)
  }

  for (const pawn of trackPawnsOf(room)) {
    pawn.holder.bankedCase += moveOf(moves, pawn.holder.id)
  }
}

/**
 * A host's correction walks the pawn, never behind the start nor past the end
 * once the round's own move is counted, and answers how far it went.
 */
const adjustCase = ({
  cases,
  holder,
  room
}: {
  cases: number
  holder: Participant | RoomTeam
  room: Room
}): number => {
  const { board } = room.settings

  if (board.kind === 'points') {
    return 0
  }

  const move = moveOf(liveMoves(room), holder.id)
  const from = holder.bankedCase

  holder.bankedCase = Math.min(
    board.length - move,
    Math.max(-move, from + cases)
  )

  return holder.bankedCase - from
}

/**
 * The case the leading pawn stands on as a screen draws it — the round's move
 * from its reveal and not before — walked unseen on points too. A track laid
 * or shortened mid-game must reach past it.
 */
export const furthestCase = (room: Room): number => {
  const moves = room.phase === 'revealed' ? liveMoves(room) : []
  const holders =
    room.teams.length > 0 ? room.teams : [...room.players.values()]

  return Math.max(
    0,
    ...holders.map((holder) => holder.bankedCase + moveOf(moves, holder.id))
  )
}

export const resetTeamScores = (room: Room): void => {
  for (const team of room.teams) {
    team.bankedCase = 0
    team.bankedScore = 0
  }
}

/**
 * The pawn as every screen draws it. The round's move shows from its reveal
 * and not before: a pawn that walks while the round is open has said who is
 * answering right.
 */
const boardPositionOf = ({
  holder,
  moves,
  room
}: {
  holder: Participant | RoomTeam
  moves: readonly PawnMove[]
  room: Room
}): BoardPosition | null => {
  if (room.settings.board.kind === 'points') {
    return null
  }

  const walked =
    room.phase === 'revealed'
      ? moves.find((each) => each.pawnId === holder.id)
      : undefined
  const move = walked?.cases ?? 0

  return {
    case: Math.max(0, holder.bankedCase + move),
    move
  }
}

/**
 * Each seat's pawn, in a room on a track that plays without teams; empty
 * otherwise, where a seat carries none.
 */
export const toSeatBoards = (room: Room): Map<PlayerId, BoardPosition> => {
  if (room.teams.length > 0 || room.settings.board.kind === 'points') {
    return new Map()
  }

  const moves = liveMoves(room)

  return new Map(
    [...room.players.values()].flatMap((seat) => {
      const position = boardPositionOf({ holder: seat, moves, room })

      return position === null ? [] : [[seat.id, position] as const]
    })
  )
}

export const toTeamViews = (room: Room): Team[] => {
  const moves = liveMoves(room)

  return room.teams.map((team) => {
    const roundResult = liveRoundResult(room, team.id)

    return {
      board: boardPositionOf({ holder: team, moves, room }),
      colour: team.colour,
      gain: room.phase === 'revealed' ? roundResult : 0,
      id: team.id,
      name: team.name,
      score: Math.max(0, team.bankedScore + roundResult),
      seatIds: seatsOf(room, team.id).map((seat) => seat.id)
    }
  })
}
