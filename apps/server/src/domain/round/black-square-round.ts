import { Result } from '@adrienlcp/result'

import type {
  BlackSquareAnswer,
  BlackSquareAnswerCount,
  BlackSquareBlackWord,
  BlackSquareCell,
  BlackSquareCellTiers,
  BlackSquareLabels,
  BlackSquareSentLine,
  BlackSquareTheme
} from '@melee/protocol/black-square'
import type { Difficulty } from '@melee/protocol/difficulty'
import type { PlayerId, RoundId } from '@melee/protocol/identifiers'
import type { RoundContent } from '@melee/protocol/room'
import type { CellsVerdict, Verdict } from '@melee/protocol/scoring'
import type { TeamId } from '@melee/protocol/team'

import {
  BLACK_SQUARE_WEIGHT_BY_TIER,
  dealBlackSquareAnswers
} from '@melee/core/blacksquare/answer-deal'
import { gradeLine } from '@melee/core/blacksquare/line-match'
import {
  emptySheet,
  isSheetClosed,
  loneCellsOf,
  pointsForCells,
  withCellTicked,
  withLineBanked
} from '@melee/core/blacksquare/sheet-pay'
import { drawSpokenTurn } from '@melee/core/blacksquare/spoken-turn'
import { countedPoints } from '@melee/core/scoring/counted-points'
import { isPerfectPay } from '@melee/core/scoring/perfect-pay'
import { teamForLateSeat } from '@melee/core/team/late-seat'

import type { Room, Round } from '@/domain/room/room'
import { seatsOf } from '@/domain/room/team-service'
import type { AnswerRejection } from '@/domain/round/round-service'
import type { PooledBlackSquareTheme } from '@/infrastructure/questions/black-square-bank'

type BlackSquareContent = Extract<Round['content'], { kind: 'blacksquare' }>

type Named = Pick<BlackSquareTheme['answers'][number], 'aliases' | 'labels'>

/** Every language's names at once: a French table types an English title as often as a French one. */
const namesOf = ({ aliases, labels }: Named): string[] => [
  ...Object.values(labels),
  ...Object.values(aliases).flat()
]

/**
 * A round on `answerCount` answers of the theme's pool, obvious and rare
 * mixed, dealt again for every round: a theme met twice hides other answers.
 * A true answer left out of the deal reads like any other miss — that is the
 * game.
 */
export const blackSquareContent = ({
  answerCount,
  difficulty,
  doublesLoneFinds,
  theme
}: {
  answerCount: BlackSquareAnswerCount
  /** The room's level: `easy` deals no rare cell (`dealBlackSquareAnswers`). */
  difficulty: Difficulty
  doublesLoneFinds: boolean
  theme: Pick<PooledBlackSquareTheme, 'answers' | 'blackWord' | 'labels'>
}): BlackSquareContent => {
  const dealt = dealBlackSquareAnswers({
    count: answerCount,
    difficulty,
    pool: theme.answers
  })

  return {
    doublesLoneFinds,
    kind: 'blacksquare',
    lines: [],
    spoken: null,
    theme: {
      answers: dealt.map(({ aliases, labels, tier }) => ({
        aliases,
        labels,
        tier: BLACK_SQUARE_WEIGHT_BY_TIER[tier]
      })),
      blackWord: theme.blackWord,
      labels: theme.labels,
      leftOut: theme.answers
        .filter((answer) => !dealt.includes(answer))
        .flatMap(namesOf)
    }
  }
}

const cellTiersOf = (content: BlackSquareContent): BlackSquareCellTiers =>
  content.theme.answers.map(({ tier }) => tier)

const connectedSeatsOf = (room: Room, teamId: TeamId): PlayerId[] =>
  seatsOf(room, teamId)
    .filter((seat) => seat.isConnected)
    .map((seat) => seat.id)

/**
 * Whether a spoken round can open: two teams holding a connected seat once
 * every seat still without one is placed, which `openRound` does by the
 * late-seat rule this replays — a host who never dealt the teams has every
 * seat unplaced until the round opens.
 */
export const canTakeSpokenTurn = (room: Room): boolean => {
  const counts = room.teams.map((team) => ({
    connectedSeatCount: connectedSeatsOf(room, team.id).length,
    id: team.id
  }))

  for (const participant of room.players.values()) {
    if (participant.teamId !== null || !participant.isConnected) {
      continue
    }

    const placedId = teamForLateSeat(counts)
    const placed = counts.find(({ id }) => id === placedId)

    if (placed !== undefined) {
      placed.connectedSeatCount += 1
    }
  }

  return counts.filter((team) => team.connectedSeatCount > 0).length > 1
}

/**
 * Who says the answers this round and who ticks them, drawn and counted as a
 * spoken round opens — every seat placed by then. `null` in a typed room, and
 * in one that `canTakeSpokenTurn` would have refused.
 */
export const takeSpokenTurn = ({
  content,
  room
}: {
  content: BlackSquareContent
  room: Room
}): BlackSquareContent['spoken'] => {
  if (room.settings.mode.kind !== 'spoken') {
    return null
  }

  const turn = drawSpokenTurn({
    guessesByTeam: room.guessesByTeam,
    keepsBySeat: room.keepsBySeat,
    teams: room.teams.map((team) => ({
      id: team.id,
      seatIds: connectedSeatsOf(room, team.id)
    }))
  })

  if (turn === null) {
    return null
  }

  room.guessesByTeam.set(
    turn.guessingTeamId,
    (room.guessesByTeam.get(turn.guessingTeamId) ?? 0) + 1
  )
  room.keepsBySeat.set(
    turn.keeperId,
    (room.keepsBySeat.get(turn.keeperId) ?? 0) + 1
  )

  return {
    ...turn,
    guessers: seatsOf(room, turn.guessingTeamId).map((seat) => seat.id),
    sheet: emptySheet(cellTiersOf(content))
  }
}

type SpokenTurnHeld = NonNullable<BlackSquareContent['spoken']>

/**
 * Whether the keeper may read the list: it sits in another team than the one
 * guessing. Asked on every frame rather than at the draw, because the host can
 * move a seat between teams mid-round.
 */
const keepsFromAnotherTeam = (room: Room, spoken: SpokenTurnHeld): boolean =>
  room.players.get(spoken.keeperId)?.teamId !== spoken.guessingTeamId

/**
 * The keeper ticking what the guessing team said. `closes` says the round has
 * nothing left to wait for — the black word, or all nine — and the caller
 * closes it, which is what pays the team.
 */
export const tickSpokenCell = ({
  cell,
  isTicked,
  playerId,
  room,
  roundId
}: {
  cell: BlackSquareCell | 'blackWord'
  isTicked: boolean
  playerId: PlayerId
  room: Room
  roundId: RoundId
}): Result<{ closes: boolean }, AnswerRejection> => {
  const round = room.round

  if (round === null || room.phase !== 'playing') {
    return Result.failure('wrong_phase')
  }

  if (round.id !== roundId) {
    return Result.failure('stale_round')
  }

  const content = round.content.kind === 'blacksquare' ? round.content : null
  const spoken = content?.spoken ?? null

  if (
    content === null ||
    spoken === null ||
    (cell !== 'blackWord' && cell >= content.theme.answers.length)
  ) {
    return Result.failure('invalid_message')
  }

  if (spoken.keeperId !== playerId || !keepsFromAnotherTeam(room, spoken)) {
    return Result.failure('not_your_turn')
  }

  spoken.sheet = withCellTicked({ cell, isTicked, sheet: spoken.sheet })

  return Result.success({ closes: isSheetClosed(spoken.sheet) })
}

/**
 * What a spoken round pays: the guessing team's one sheet on each of its seats,
 * the way a challenge pays a placed team — each seat's screen says what the
 * round did to it, and the team, answering as one, is paid it once.
 */
export const payGuessingTeam = (room: Room): void => {
  const round = room.round
  const spoken =
    round?.content.kind === 'blacksquare' ? round.content.spoken : null

  if (round === null || spoken === null) {
    return
  }

  const points = pointsForCells(spoken.sheet)

  round.awards = spoken.guessers.flatMap((playerId) => {
    const participant = room.players.get(playerId)

    if (participant === undefined) {
      return []
    }

    participant.score += countedPoints(points)

    return [
      {
        isPerfect: isPerfectPay(points),
        isUnsent: false,
        playerId,
        points,
        scoredAfterMs: null,
        speedBonus: 0,
        verdict: spoken.sheet
      }
    ]
  })
}

/** Whether a round's team is paid once for what every one of its seats holds. */
export const isSpokenRound = (round: Round): boolean =>
  round.content.kind === 'blacksquare' && round.content.spoken !== null

const isMiss = (line: BlackSquareSentLine): boolean =>
  line.cells.length === 0 && !line.hitBlackWord

/**
 * Keeps the line a seat just sent beside what it found, read off the sheet
 * before and after it: the seat's earlier miss gives way to it.
 */
export const keepSheetLine = ({
  after,
  before,
  content,
  line,
  playerId
}: {
  after: CellsVerdict
  before: Verdict | null
  content: BlackSquareContent
  line: string
  playerId: PlayerId
}): void => {
  const held =
    before?.kind === 'cells' ? before : emptySheet(cellTiersOf(content))

  content.lines = content.lines.filter(
    (kept) => kept.playerId !== playerId || !isMiss(kept)
  )
  content.lines.push({
    cells: after.foundCells.filter((cell) => !held.foundCells.includes(cell)),
    hitBlackWord: after.hitBlackWord && !held.hitBlackWord,
    line,
    playerId
  })
}

/** A seat's sheet once this line is read against it. */
export const gradeSheetLine = ({
  content,
  held,
  line
}: {
  content: BlackSquareContent
  /** What the seat banked so far, or `null` for its first line. */
  held: Verdict | null
  line: string
}): CellsVerdict =>
  withLineBanked({
    graded: gradeLine({
      answers: content.theme.answers.map(namesOf),
      blackWord: namesOf(content.theme.blackWord),
      leftOut: content.theme.leftOut,
      line
    }),
    sheet: held?.kind === 'cells' ? held : emptySheet(cellTiersOf(content))
  })

const labelsOf = (labels: BlackSquareTheme['labels']): BlackSquareLabels => ({
  ...labels
})

/** The answers dealt and the black word without a single alias — what a screen allowed to read them shows. */
export const blackSquareGrid = (
  theme: BlackSquareTheme
): { answers: BlackSquareAnswer[]; blackWord: BlackSquareBlackWord } => ({
  answers: theme.answers.map((answer) => ({
    labels: labelsOf(answer.labels),
    tier: answer.tier
  })),
  blackWord: {
    labels: labelsOf(theme.blackWord.labels),
    why: labelsOf(theme.blackWord.why)
  }
})

/** Each seat's sheet — in a spoken round, the guessing team's one sheet on each of its seats. */
const sheetsOf = (
  round: Round
): { playerId: PlayerId; sheet: CellsVerdict }[] => {
  const spoken =
    round.content.kind === 'blacksquare' ? round.content.spoken : null

  if (spoken !== null) {
    return spoken.guessers.map((playerId) => ({
      playerId,
      sheet: spoken.sheet
    }))
  }

  return round.attempts.flatMap(({ playerId, verdict }) =>
    verdict.kind === 'cells' ? [{ playerId, sheet: verdict }] : []
  )
}

/** The cells one seat alone found, in a round playing *Nobody else had it*; none otherwise. */
export const doubledCellsOf = (round: Round): BlackSquareCell[] =>
  round.content.kind === 'blacksquare' && round.content.doublesLoneFinds
    ? loneCellsOf(sheetsOf(round).map(({ sheet }) => sheet))
    : []

/**
 * What every screen holds of a black-square round: the theme, a count of the
 * cells the room has found, and the grid once it is revealed. A voided sheet
 * still found its cells — the black word costs the seat its points, not the
 * room its count.
 */
export const blackSquareContentView = ({
  content,
  room,
  round,
  youId
}: {
  content: BlackSquareContent
  room: Room
  round: Round
  /** The reader's seat, `null` for a screen holding none. */
  youId: PlayerId | null
}): Extract<RoundContent, { kind: 'blacksquare' }> => {
  const sheets = sheetsOf(round)
  const foundBy = (cell: number): PlayerId[] =>
    sheets
      .filter(({ sheet }) => sheet.foundCells.includes(cell))
      .map(({ playerId }) => playerId)

  const grid = blackSquareGrid(content.theme)

  return {
    cellTiers: cellTiersOf(content),
    foundCellCount: new Set(sheets.flatMap(({ sheet }) => sheet.foundCells))
      .size,
    kind: 'blacksquare',
    revealed: round.revealed
      ? {
          answers: grid.answers.map((answer, cell) => ({
            ...answer,
            foundBy: foundBy(cell)
          })),
          blackWord: {
            ...grid.blackWord,
            hitBy: sheets
              .filter(({ sheet }) => sheet.hitBlackWord)
              .map(({ playerId }) => playerId)
          },
          doublesLoneFinds: content.doublesLoneFinds
        }
      : null,
    spoken:
      content.spoken === null
        ? null
        : {
            guessingTeamId: content.spoken.guessingTeamId,
            keeperId: content.spoken.keeperId,
            list:
              youId === content.spoken.keeperId &&
              keepsFromAnotherTeam(room, content.spoken)
                ? grid
                : null,
            tickedCells: [...content.spoken.sheet.foundCells]
          },
    theme: labelsOf(content.theme.labels),
    yourLines:
      youId === null
        ? null
        : content.lines
            .filter(({ playerId }) => playerId === youId)
            .map(({ cells, hitBlackWord, line }) => ({
              cells: [...cells],
              hitBlackWord,
              line
            }))
  }
}
