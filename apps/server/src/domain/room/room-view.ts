import { type AtlasTarget, placesOfTarget } from '@melee/protocol/atlas'
import type { ValuedHigherLowerPair } from '@melee/protocol/higher-lower'
import type { PlayerId } from '@melee/protocol/identifiers'
import type { PetitBacProgress } from '@melee/protocol/petit-bac'
import {
  CONTENT_ID_MAX_LENGTH,
  RECENT_CONTENT_MAX
} from '@melee/protocol/recent-content'
import type {
  HostRoomView,
  HostRoundContent,
  PlayerRoomView,
  PublicPlayer,
  RoundContent,
  RoundView,
  WallRoomView,
  WallRoundContent
} from '@melee/protocol/room'
import type { Verdict } from '@melee/protocol/scoring'
import type { SlateLine } from '@melee/protocol/slate'
import type { WallScreen } from '@melee/protocol/sound'
import type { HostTrack, TrackIdentity } from '@melee/protocol/track'

import { tallyBallots } from '@melee/core/mostlikely/tally'
import { precisionNeededFor } from '@melee/core/quiz/quantity'
import { answerInEveryLanguage } from '@melee/core/quiz/question-answer'
import { isBankContentId } from '@melee/core/room/evening-decks'
import { playedPerEntry } from '@melee/core/room/next-game'
import { playedGamesOf } from '@melee/core/room/played-games'
import { isStillExpected } from '@melee/core/room/seat-presence'
import { isBlankAnswer } from '@melee/core/round/answer-groups'
import { hasJoinedAfterStart } from '@melee/core/round/round-roster'
import { pointsFor } from '@melee/core/scoring/verdict'
import {
  filledCountsPerItem,
  filledLineCount,
  itemVerdictFor,
  lineVerdict,
  slateItemStateOf
} from '@melee/core/slate/sheet-marking'
import { earliestFirst } from '@melee/core/timeline/deal'

import {
  blackSquareContentView,
  blackSquareGrid
} from '@/domain/round/black-square-round'
import { deckSummariesOf } from '@/domain/round/deck-dealer'
import {
  fiveCluesContentView,
  heldFiveCluesAnswers
} from '@/domain/round/five-clues-round'
import { isHeldPick, pickedIndexIn } from '@/domain/round/held-pick'
import { lightsContentView } from '@/domain/round/lights-round'
import { longestWordContentView } from '@/domain/round/longest-word-round'
import { makeNumberContentView } from '@/domain/round/make-number-round'
import { mysteryWordContentView } from '@/domain/round/mystery-word-round'
import { pairsBrawlContentView } from '@/domain/round/pairs-brawl-round'
import {
  canCancelPetitBacStop,
  petitBacLinesFor,
  petitBacRowsFor,
  votingCategoryIndex
} from '@/domain/round/petit-bac-round'
import { puzzlesContentView } from '@/domain/round/puzzles-round'
import {
  elapsedRoundMs,
  flipsAtOf,
  isFinalRound
} from '@/domain/round/round-service'
import { scaleContentView } from '@/domain/round/scale-round'
import { answerGroupsFor, blankPlayerIdsFor } from '@/domain/round/slate-round'
import { hidesAtOf, isColourShown } from '@/domain/round/swatch-round'
import { thinkAlikeContentView } from '@/domain/round/think-alike-round'

import { isRoundJudgedByConsole, playingSeatIds } from './console-seat'
import type {
  AtlasRoundTarget,
  PlayerAttempts,
  ReviewFlagger,
  Room,
  Round
} from './room'
import { silentClipOf } from './room-walls'
import { furthestCase, toSeatBoards, toTeamViews } from './team-service'

/**
 * The single seam between the server's model and the wire. Everything secret —
 * session ids, the pool, the track being played — is dropped here, and the
 * three projections are the reason `HostTrack` cannot reach a player or a wall
 * by accident.
 */
export const toHostView = ({
  isHostConnected,
  now,
  room,
  seatId,
  walls
}: {
  isHostConnected: boolean
  now: number
  room: Room
  /** The seat this host took, if they took one — they then read what a player reads. */
  seatId: PlayerId | null
  walls: readonly WallScreen[]
}): HostRoomView => {
  const playingSeatId = isRoundJudgedByConsole(room) ? null : seatId

  return {
    ...toBaseView({
      isHostConnected,
      isWallConnected: walls.length > 0,
      now,
      reviewer: 'console',
      room,
      // A console playing no seat holds every candidate, as it holds the answer.
      seesEveryCandidate: playingSeatId === null,
      youId: seatId
    }),
    challengeHand: (room.challengeHand ?? []).map(({ labels }) => labels),
    currentContent:
      room.round === null
        ? null
        : toHostContent({ room, round: room.round, seatId: playingSeatId }),
    deckSummaries: deckSummariesOf(room),
    furthestCase: furthestCase(room),
    lineUpPlayed: playedPerEntry({
      lineUp: room.settings.lineUp,
      opened: room.openedEntries
    }),
    playedContentIds: rememberedContentOf(room),
    remainingPoolSize: room.trackPool.length,
    silentClip: silentClipOf({
      reported: room.sound.silentClip,
      roundId: room.round?.id ?? null,
      walls
    }),
    // A room stored before sound checks existed has no such field.
    soundCheck: room.sound.soundCheck ?? null,
    volume: room.sound.volume,
    wallCount: walls.length,
    walls: [...walls],
    youId: seatId
  }
}

/**
 * The bank ids this table dealt, the newest `RECENT_CONTENT_MAX`, and none
 * while a round is anywhere but the lobby or the final board.
 */
const rememberedContentOf = (room: Room): string[] =>
  room.phase === 'lobby' || room.phase === 'finished'
    ? [...room.playedContentIds]
        .filter(
          (id) => isBankContentId(id) && id.length <= CONTENT_ID_MAX_LENGTH
        )
        .slice(-RECENT_CONTENT_MAX)
    : []

/**
 * What the room's own screen reads: a seatless player's view, plus the clip it
 * plays and the slate pile it shows being marked. Every field is named, from
 * the host's content, so an answer added to that arm later reaches the wall
 * only by somebody writing it here.
 */
export const toWallView = ({
  isHostConnected,
  now,
  room,
  wall,
  wallCount
}: {
  isHostConnected: boolean
  now: number
  room: Room
  wall: { isSpeaker: boolean; number: number }
  wallCount: number
}): WallRoomView => ({
  ...toBaseView({
    isHostConnected,
    isWallConnected: true,
    now,
    reviewer: null,
    room,
    seesEveryCandidate: false,
    youId: null
  }),
  currentContent:
    room.round === null
      ? null
      : toWallContent(toHostContent({ room, round: room.round, seatId: null })),
  isSpeaker: wall.isSpeaker,
  volume: room.sound.volume,
  wallCount,
  wallNumber: wall.number,
  yourVerdict: null
})

const toWallContent = (content: HostRoundContent): WallRoundContent => {
  switch (content.kind) {
    case 'blindtest': {
      return {
        audioUrl: content.audioUrl,
        kind: 'blindtest'
      }
    }

    case 'petitbac': {
      return { kind: 'petitbac', progress: content.progress }
    }

    case 'slate': {
      return {
        correction: content.correction,
        filledCounts: content.filledCounts,
        kind: 'slate',
        progress: content.progress
      }
    }

    default: {
      return { kind: content.kind }
    }
  }
}

/**
 * A seated host reads what a player reads. The blind test keeps `audioUrl`
 * because that screen is still the room's speaker; a quiz has no such second
 * copy — the prompt everyone can see is already on the round — so the seat
 * takes the whole question and leaves nothing behind.
 */
const toHostContent = ({
  room,
  round,
  seatId
}: {
  room: Room
  round: Round
  seatId: PlayerId | null
}): HostRoundContent => {
  const content = round.content

  if (content.kind === 'buzzer') {
    return { kind: 'buzzer' }
  }

  if (content.kind === 'quiz') {
    return {
      kind: 'quiz',
      question: seatId === null ? content.question : null
    }
  }

  if (content.kind === 'matchsticks') {
    return {
      kind: 'matchsticks',
      solutions: seatId === null ? content.solutions : null
    }
  }

  if (content.kind === 'blacksquare') {
    return {
      grid: seatId === null ? blackSquareGrid(content.theme) : null,
      kind: 'blacksquare'
    }
  }

  if (content.kind === 'timeline') {
    return {
      datedEvents: seatId === null ? earliestFirst(content.events) : null,
      kind: 'timeline'
    }
  }

  if (content.kind === 'atlas') {
    return {
      answer:
        content.naming !== null && seatId === null
          ? atlasTargetView({ isRevealed: true, target: content.target })
          : null,
      kind: 'atlas'
    }
  }

  if (content.kind === 'estimate') {
    return {
      kind: 'estimate',
      value: seatId === null ? content.value : null
    }
  }

  if (content.kind === 'scale') {
    return {
      kind: 'scale',
      ratio: seatId === null ? content.ratio : null
    }
  }

  if (content.kind === 'higherlower') {
    return {
      kind: 'higherlower',
      valuedPairs: seatId === null ? content.pairs.map(valuedPairOf) : null
    }
  }

  if (content.kind === 'mysteryword') {
    return {
      kind: 'mysteryword',
      word: seatId === null ? content.word : null
    }
  }

  if (content.kind === 'longestword') {
    return {
      bestLength: seatId === null ? content.bestLength : null,
      bestWords: seatId === null ? content.bestWords : null,
      kind: 'longestword'
    }
  }

  if (content.kind === 'makenumber') {
    return {
      kind: 'makenumber',
      solution: seatId === null ? content.solution : null
    }
  }

  if (
    content.kind === 'challenge' ||
    content.kind === 'innerclock' ||
    content.kind === 'reflex' ||
    content.kind === 'swatch' ||
    content.kind === 'mostlikely' ||
    content.kind === 'thinkalike' ||
    content.kind === 'lights' ||
    content.kind === 'rush' ||
    content.kind === 'puzzles' ||
    content.kind === 'pairsbrawl'
  ) {
    return { kind: content.kind }
  }

  if (content.kind === 'fiveclues') {
    return {
      answer:
        round.mode.kind === 'buzzer' && seatId === null
          ? { name: content.answer.answer, subject: content.subject }
          : null,
      kind: 'fiveclues'
    }
  }

  if (content.kind === 'slate') {
    return toHostSlateContent({ content, room })
  }

  if (content.kind === 'petitbac') {
    return {
      canCancelStop: canCancelPetitBacStop({ content, room }),
      kind: 'petitbac',
      progress: petitBacProgress({ content, room, round })
    }
  }

  return {
    audioUrl: content.track.previewUrl,
    kind: 'blindtest',
    track: seatId === null ? content.track : null
  }
}

/**
 * The wall's half of the slate. Of an item still open it is counts and the
 * host's own memo — not one answer, because everyone is looking at it.
 */
const toHostSlateContent = ({
  content,
  room
}: {
  content: Extract<Round['content'], { kind: 'slate' }>
  room: Room
}): HostRoundContent => {
  const itemIndex = content.currentItemIndex
  const item = itemIndex === null ? undefined : content.items[itemIndex]

  return {
    correction:
      itemIndex === null || item?.state !== 'closed'
        ? null
        : {
            blankPlayerIds: blankPlayerIdsFor({ itemIndex, room }),
            groups: answerGroupsFor({ itemIndex, room }).map((group) => ({
              isCorrect: lineVerdict({
                answer: group.text,
                marking: item.marking
              }),
              key: group.key,
              playerIds: group.playerIds,
              text: group.text
            }))
          },
    filledCounts: filledCountsPerItem({
      itemCount: content.items.length,
      sheets: [...playingSeatIds(room)].map(
        (playerId) => content.sheets.get(playerId) ?? new Map()
      )
    }),
    keys: content.items.map((_, index) => content.keys.get(index) ?? null),
    kind: 'slate',
    progress: [...playingSeatIds(room)].map((playerId) => ({
      filledCount: filledLineCount(content.sheets.get(playerId) ?? new Map()),
      playerId
    }))
  }
}

export const toPlayerView = ({
  isHostConnected,
  isWallConnected,
  now,
  room,
  youId
}: {
  isHostConnected: boolean
  isWallConnected: boolean
  now: number
  room: Room
  youId: PlayerId
}): PlayerRoomView => ({
  ...toBaseView({
    isHostConnected,
    isWallConnected,
    now,
    reviewer: youId,
    room,
    seesEveryCandidate: false,
    youId
  }),
  youId
})

const toBaseView = ({
  isHostConnected,
  isWallConnected,
  now,
  reviewer,
  room,
  seesEveryCandidate,
  youId
}: {
  isHostConnected: boolean
  isWallConnected: boolean
  /** Whose flag `isFlaggedForReview` reads: the console's, a seat's, or none on the wall. */
  reviewer: ReviewFlagger | null
  /** The time the frame carrying this view is stamped with. */
  now: number
  room: Room
  /** Whether the reader holds a `staked` round's four before the reveal, whatever it staked. */
  seesEveryCandidate: boolean
  youId: PlayerId | null
}) => ({
  code: room.code,
  isHostConnected,
  isPaused: room.round?.isPaused === true,
  isWallConnected,
  openingRefusedFor: room.openingRefusedFor,
  phase: room.phase,
  playedGames: playedGamesOf({
    lineUp: room.settings.lineUp,
    opened: room.openedEntries,
    paid: room.paidRounds
  }),
  players: toPublicPlayers({ now, room }),
  readyStartsAt: room.readyStartsAt,
  round:
    room.round === null
      ? null
      : toRoundView({
          now,
          reviewer,
          room,
          round: room.round,
          seesEveryCandidate,
          youId
        }),
  roundElapsedMs: room.round === null ? 0 : elapsedRoundMs(room.round, now),
  settings: room.settings,
  soundsEverywhere: room.sound.speaker?.kind === 'everywhere',
  teams: toTeamViews(room),
  yourVerdict:
    youId === null || room.round === null
      ? null
      : yourVerdictIn({ round: room.round, youId })
})

/**
 * What the reader has banked, except a matchstick move or a colour before the
 * reveal: each is one shot, so the verdict helps its seat with nothing, and a
 * seat told it was right has an answer worth whispering to the next one. A
 * pick among candidates waits because it may still be changed, and a seat
 * told it was wrong would only have to press the next one. A
 * longest word's verdict waits too, because it carries how long the draw's
 * longest is.
 */
const yourVerdictIn = ({
  round,
  youId
}: {
  round: Round
  youId: PlayerId
}): Verdict | null => {
  const held = round.attempts.find((entry) => entry.playerId === youId)

  if (held === undefined) {
    return null
  }

  const isWithheld =
    round.content.kind === 'matchsticks' ||
    round.content.kind === 'swatch' ||
    round.content.kind === 'mostlikely' ||
    round.content.kind === 'estimate' ||
    round.content.kind === 'scale' ||
    round.content.kind === 'thinkalike' ||
    round.content.kind === 'higherlower' ||
    round.content.kind === 'longestword' ||
    isHeldPick({ attempts: held, round })

  return isWithheld && !round.revealed ? null : held.verdict
}

/** The candidate the reader holds, as its place among the `choices` this view hands them: a duo seat holds two of the four until the reveal. */
const yourPickIn = ({
  round,
  youId
}: {
  round: Round
  youId: PlayerId | null
}): number | null => {
  if (round.content.kind === 'fiveclues') {
    return youId === null
      ? null
      : (round.content.picks.get(youId)?.choiceIndex ?? null)
  }

  const held = round.attempts.find((entry) => entry.playerId === youId)

  if (held === undefined || !isHeldPick({ attempts: held, round })) {
    return null
  }

  const index = pickedIndexIn({ attempts: held, content: round.content })

  if (
    index === null ||
    round.revealed ||
    round.stakes.get(held.playerId) !== 'duo'
  ) {
    return index
  }

  const place = round.duoChoiceIndexes.indexOf(index)

  return place === -1 ? null : place
}

const toPublicPlayers = ({
  now,
  room
}: {
  now: number
  room: Room
}): PublicPlayer[] => {
  const seatBoards = toSeatBoards(room)

  return [...room.players.values()].map((participant) => ({
    board: seatBoards.get(participant.id) ?? null,
    colour: participant.colour,
    guestNumber: participant.guestNumber,
    head: participant.head,
    id: participant.id,
    isConnected: isStillExpected(participant, now),
    isReady: participant.isReady,
    nickname: participant.nickname,
    // A correction made mid-round can take back more than the round then pays.
    score: Math.max(0, participant.score)
  }))
}

/**
 * `correctChoiceIndex` is absent from this object, and that absence is the
 * whole anti-cheat story for choice mode. Spreading the round here instead of
 * naming its fields would ship it — `codec.test.ts` is the net under that, and
 * this is the floor above it.
 */
const toRoundView = ({
  now,
  reviewer,
  room,
  round,
  seesEveryCandidate,
  youId
}: {
  now: number
  reviewer: ReviewFlagger | null
  room: Room
  round: Round
  seesEveryCandidate: boolean
  youId: PlayerId | null
}): RoundView => ({
  activeBuzz:
    round.activeBuzz === null
      ? null
      : {
          atServerTime: round.activeBuzz.atServerTime,
          expiresAt: round.activeBuzz.expiresAt,
          playerId: round.activeBuzz.playerId
        },
  advancesAt: round.advancesAt,
  answerMode: round.mode.kind,
  answers: [
    ...round.attempts.map(({ firstGuessedAt, playerId }) => ({
      atServerTime: firstGuessedAt,
      playerId
    })),
    ...heldFiveCluesAnswers(round)
  ],
  awards: round.awards,
  content: toContentView({ now, room, round, seesEveryCandidate, youId }),
  countdownMs: room.settings.countdownMs,
  duel: round.duel,
  durationMs: round.durationMs,
  id: round.id,
  index: round.index,
  isFinal: room.phase === 'revealed' && isFinalRound(room),
  isFlaggedForReview: reviewer !== null && round.reviewFlags.has(reviewer),
  isReadyHold: round.isReadyHold,
  joinedAfterStart:
    youId !== null &&
    !round.lateSeatIds.has(youId) &&
    hasJoinedAfterStart({
      openedWithPlayerIds: round.openedWithPlayerIds,
      playerId: youId
    }),
  lineUpAt: round.lineUpAt,
  lockedOutPlayerIds: [...round.lockedOutPlayerIds],
  openedWithPlayerIds:
    round.openedWithPlayerIds === null ? null : [...round.openedWithPlayerIds],
  revealedAnswers: round.revealed
    ? round.attempts.map((attempts) => ({
        atServerTime: attempts.firstGuessedAt,
        isCorrect: pointsFor(attempts.verdict) > 0,
        playerId: attempts.playerId,
        said: saidBy(attempts)
      }))
    : [],
  stakes: [...round.stakes].map(([playerId, stake]) => ({ playerId, stake })),
  startsAt: round.startsAt,
  yourPick: yourPickIn({ round, youId })
})

/**
 * The candidates a reader holds. A `staked` round hands each seat only what
 * its stake took — the duo's two, the square's four, none for cash or before
 * a stake — and the wall none, since a cash seat reads the wall; the reveal
 * hands every screen the four, so a pick prints in each one's language.
 */
const candidatesSeenBy = <T>({
  choices,
  round,
  seesEveryCandidate,
  youId
}: {
  choices: T[]
  round: Round
  seesEveryCandidate: boolean
  youId: PlayerId | null
}): T[] => {
  if (round.mode.kind !== 'staked' || round.revealed || seesEveryCandidate) {
    return choices
  }

  const stake = youId === null ? undefined : round.stakes.get(youId)

  if (stake === 'square') {
    return choices
  }

  return stake === 'duo'
    ? round.duoChoiceIndexes.flatMap((index) => choices[index] ?? [])
    : []
}

/**
 * What they got, or their last miss when they got nothing — a name on the
 * reveal with nothing beside it reads as a bug rather than as a player who
 * tried.
 */
const saidBy = (attempts: PlayerAttempts): string =>
  attempts.landed.length > 0
    ? attempts.landed.join(' · ')
    : (attempts.lastMiss ?? '')

const valuedPairOf = ({
  ask,
  left,
  leftValue,
  pictures,
  right,
  rightValue
}: ValuedHigherLowerPair): ValuedHigherLowerPair => ({
  ask: { ...ask },
  left: { ...left },
  leftValue,
  pictures,
  right: { ...right },
  rightValue
})

/** A map round's target as a screen may hold it: where it stands, and whose capital it is, only once it is revealed. */
const atlasTargetView = ({
  isRevealed,
  target
}: {
  isRevealed: boolean
  target: AtlasRoundTarget
}): AtlasTarget => {
  switch (target.kind) {
    case 'country':
      return target
    case 'city':
      return {
        kind: 'city',
        name: target.name,
        places: target.places,
        point: isRevealed ? { ...target.point } : null
      }
    case 'capital':
      return {
        countryCode: isRevealed ? target.countryCode : null,
        kind: 'capital',
        names: { ...target.names },
        point: isRevealed ? { ...target.point } : null
      }
  }
}

const toContentView = ({
  now,
  room,
  round,
  seesEveryCandidate,
  youId
}: {
  now: number
  room: Room
  round: Round
  seesEveryCandidate: boolean
  youId: PlayerId | null
}): RoundContent => {
  const content = round.content

  if (content.kind === 'buzzer') {
    return { kind: 'buzzer' }
  }

  if (content.kind === 'challenge') {
    return { kind: 'challenge', labels: content.labels }
  }

  if (content.kind === 'innerclock') {
    return {
      hasPressed:
        youId !== null &&
        content.presses.some((press) => press.playerId === youId),
      kind: 'innerclock',
      revealedPresses: round.revealed ? [...content.presses] : null,
      targetSeconds: content.targetSeconds
    }
  }

  if (content.kind === 'matchsticks') {
    return {
      kind: 'matchsticks',
      puzzle: content.puzzle,
      revealedMoves: round.revealed
        ? content.moves.map(({ glyphs, move, playerId }) => ({
            glyphs,
            move,
            playerId
          }))
        : null,
      revealedSolution: round.revealed ? (content.solutions[0] ?? null) : null,
      yourMove:
        content.moves.find(({ playerId }) => playerId === youId)?.move ?? null
    }
  }

  if (content.kind === 'quiz') {
    const {
      answer,
      category,
      figure,
      flag,
      note,
      photo,
      prompt,
      rebus,
      silhouette
    } = content.question
    const {
      accepted,
      decoys,
      prompts = [],
      ...read
    } = answerInEveryLanguage(content.question)

    return {
      answerPrecision: precisionNeededFor({
        decoys,
        expected: [read.answer, ...accepted],
        prompts
      }),
      choices: candidatesSeenBy({
        choices: content.choices,
        round,
        seesEveryCandidate,
        youId
      }),
      kind: 'quiz',
      prompt: { category, figure, flag, photo, prompt, rebus, silhouette },
      revealedQuestion: round.revealed ? { answer, note } : null
    }
  }

  // Nothing is withheld until the reveal, which is this game alone: the presses
  // are the tension of the round rather than a leak, and the moment the screen
  // flips is public by design.
  if (content.kind === 'reflex') {
    return {
      flipsAt: flipsAtOf(round),
      kind: 'reflex',
      presses: [...content.presses]
    }
  }

  // The takes are public, as the reflex race's presses are: who has taken is
  // the tension of the round. The burst is its answer, and waits.
  if (content.kind === 'rush') {
    return {
      burst: round.revealed ? content.burst : null,
      climbMs: content.climbMs,
      climbsFrom: round.startsAt,
      kind: 'rush',
      lastInId: round.revealed ? content.lastInId : null,
      takes: content.takes.map((take) => ({ ...take }))
    }
  }

  if (content.kind === 'blacksquare') {
    return blackSquareContentView({ content, room, round, youId })
  }

  if (content.kind === 'timeline') {
    return {
      events: content.events.map(({ id, labels }) => ({
        id,
        labels: { ...labels }
      })),
      kind: 'timeline',
      revealedEvents: round.revealed
        ? earliestFirst(content.events).map(({ id, labels, year }) => ({
            id,
            labels: { ...labels },
            year
          }))
        : null
    }
  }

  if (content.kind === 'mostlikely') {
    return {
      kind: 'mostlikely',
      labels: content.labels,
      tally: round.revealed ? tallyBallots(content.ballots) : null,
      yourBallot:
        content.ballots.find(({ playerId }) => playerId === youId)?.seatId ??
        null
    }
  }

  if (content.kind === 'estimate') {
    return {
      kind: 'estimate',
      question: content.question,
      revealedGuesses: round.revealed ? content.guesses : null,
      value: round.revealed ? content.value : null,
      yourGuess:
        content.guesses.find(({ playerId }) => playerId === youId)?.guess ??
        null
    }
  }

  if (content.kind === 'higherlower') {
    return {
      kind: 'higherlower',
      pairs: content.pairs.map(({ ask, left, pictures, right }) => ({
        ask: { ...ask },
        left: { ...left },
        pictures,
        right: { ...right }
      })),
      revealedPairs: round.revealed ? content.pairs.map(valuedPairOf) : null,
      revealedSheets: round.revealed
        ? content.sheets.map(({ picks, playerId }) => ({
            picks: [...picks],
            playerId
          }))
        : null,
      yourPicks:
        content.sheets.find(({ playerId }) => playerId === youId)?.picks ?? null
    }
  }

  if (content.kind === 'mysteryword') {
    return mysteryWordContentView({
      content,
      isRevealed: round.revealed,
      youId
    })
  }

  if (content.kind === 'longestword') {
    return longestWordContentView({
      content,
      isRevealed: round.revealed,
      youId
    })
  }

  if (content.kind === 'fiveclues') {
    return fiveCluesContentView({ content, now, room, round, youId })
  }

  if (content.kind === 'lights') {
    return lightsContentView({ content, now, room, round })
  }

  if (content.kind === 'puzzles') {
    return puzzlesContentView({ content, room, round, youId })
  }

  if (content.kind === 'thinkalike') {
    return thinkAlikeContentView({
      content,
      isRevealed: round.revealed,
      youId
    })
  }

  if (content.kind === 'makenumber') {
    return makeNumberContentView({
      content,
      isRevealed: round.revealed,
      leans: round.leans,
      youId
    })
  }

  if (content.kind === 'pairsbrawl') {
    return pairsBrawlContentView({
      at: elapsedRoundMs(round, now),
      content,
      now,
      round
    })
  }

  if (content.kind === 'scale') {
    return scaleContentView({ content, isRevealed: round.revealed, youId })
  }

  if (content.kind === 'swatch') {
    return {
      colour: isColourShown({ now, round }) ? content.colour : null,
      hidesAt: hidesAtOf(round),
      kind: 'swatch',
      revealedColours: round.revealed
        ? content.sent.map(({ colour, playerId }) => ({ colour, playerId }))
        : null,
      yourColour:
        content.sent.find(({ playerId }) => playerId === youId)?.colour ?? null
    }
  }

  if (content.kind === 'atlas') {
    const { naming, target } = content

    return {
      choices: candidatesSeenBy({
        choices: naming?.choices ?? [],
        round,
        seesEveryCandidate,
        youId
      }).map((names) => ({ ...names })),
      direction: naming === null ? 'place' : 'name',
      kind: 'atlas',
      revealedPlacements: round.revealed
        ? content.placements.map(({ playerId, point }) => ({
            playerId,
            point: { latitude: point.latitude, longitude: point.longitude }
          }))
        : null,
      shown:
        naming === null
          ? null
          : {
              kind: target.kind,
              places: placesOfTarget(target),
              point: {
                latitude: naming.shown.latitude,
                longitude: naming.shown.longitude
              }
            },
      target:
        naming !== null && !round.revealed
          ? null
          : atlasTargetView({ isRevealed: round.revealed, target })
    }
  }

  if (content.kind === 'petitbac') {
    return petitBacContentView({ content, room, round, youId })
  }

  if (content.kind === 'slate') {
    return {
      currentItemIndex: content.currentItemIndex,
      itemCount: content.items.length,
      itemStates: content.items.map(slateItemStateOf),
      kind: 'slate',
      revealedKeys: content.items.map((_, index) =>
        content.revealedKeyIndexes.has(index)
          ? (content.keys.get(index) ?? null)
          : null
      ),
      yourSheet: youId === null ? null : toSlateSheet({ content, youId })
    }
  }

  return {
    asksForAFilm: content.track.film !== null,
    choices: candidatesSeenBy({
      choices: content.choices,
      round,
      seesEveryCandidate,
      youId
    }),
    clip: content.clip,
    clipId: content.clipId,
    kind: 'blindtest',
    playback: content.playback,
    revealedTrack: round.revealed ? toTrackIdentity(content.track) : null
  }
}

type PetitBacContent = Extract<Round['content'], { kind: 'petitbac' }>

/** How many lines each seat has filled, and never what: the wall and the console read the same. */
const petitBacProgress = ({
  content,
  room,
  round
}: {
  content: PetitBacContent
  room: Room
  round: Round
}): PetitBacProgress[] =>
  [...room.players.keys()]
    .filter(
      (playerId) =>
        !hasJoinedAfterStart({
          openedWithPlayerIds: round.openedWithPlayerIds,
          playerId
        })
    )
    .map((playerId) => ({
      filled: content.categories.filter(
        (_, index) =>
          !isBlankAnswer(content.sheets.get(playerId)?.get(index) ?? null)
      ).length,
      playerId
    }))

/**
 * A seat's own sheet and nothing of anybody else's until the vote: a
 * category's rows reach every screen once it is voted, and its lines once it
 * has settled.
 */
const petitBacContentView = ({
  content,
  room,
  round,
  youId
}: {
  content: PetitBacContent
  room: Room
  round: Round
  youId: PlayerId | null
}): RoundContent => {
  const votingAt = votingCategoryIndex(content)
  const sheet = youId === null ? undefined : content.sheets.get(youId)
  const isSeated =
    youId !== null &&
    !hasJoinedAfterStart({
      openedWithPlayerIds: round.openedWithPlayerIds,
      playerId: youId
    })
  const yourRefusals =
    votingAt === null || youId === null
      ? []
      : [...(content.refusals.get(votingAt) ?? new Map())]
          .filter(([, refusedBy]) => refusedBy.has(youId))
          .map(([rowKey]) => rowKey)

  return {
    barredStopperIds: [...content.barredStoppers],
    categories: [...content.categories],
    categoryStates: [...content.categoryStates],
    kind: 'petitbac',
    letter: content.letter,
    lines: content.categoryStates.map((state, categoryIndex) =>
      state === 'settled' ? petitBacLinesFor({ categoryIndex, room }) : null
    ),
    rows:
      votingAt === null
        ? null
        : petitBacRowsFor({ categoryIndex: votingAt, room }),
    sheetsClosed: content.sheetsClosed,
    stopClosesAtElapsedMs: content.stopClosesAtElapsedMs,
    stoppedBy: content.stoppedBy,
    stopsWhenFull: content.stopsWhenFull,
    votesDone: [...content.votesDone],
    yourRefusals,
    yourSheet: isSeated
      ? content.categories.map((_, index) => sheet?.get(index) ?? '')
      : null
  }
}

/**
 * The reader's lines and nobody else's. An item that closed before the reader
 * held a seat was never asked of them, so it owes no verdict rather than a
 * wrong one.
 */
const toSlateSheet = ({
  content,
  youId
}: {
  content: Extract<Round['content'], { kind: 'slate' }>
  youId: PlayerId
}): SlateLine[] => {
  const sheet = content.sheets.get(youId)

  return content.items.map((item, index) => {
    const answer = sheet?.get(index) ?? null

    return {
      answer,
      closedBeforeYou: item.state === 'closed' && !item.roster.has(youId),
      verdict: itemVerdictFor({ answer, item, playerId: youId })
    }
  })
}

const toTrackIdentity = (track: HostTrack): TrackIdentity => ({
  artist: track.artist,
  coverUrl: track.coverUrl,
  film: track.film,
  id: track.id,
  title: track.title
})
