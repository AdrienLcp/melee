import type { AtlasPlaces } from '@melee/protocol/atlas'
import type { Difficulty } from '@melee/protocol/difficulty'
import type { AtlasSettings, GameSettings } from '@melee/protocol/game'
import type { RoundId, SessionId } from '@melee/protocol/identifiers'
import { byLocale } from '@melee/protocol/locale'
import type { OpeningRefusal } from '@melee/protocol/room'

import { randomUnit, shuffled } from '@melee/core/helpers/random'
import { drawPlayableNumbers } from '@melee/core/makenumber/playable-draw'
import { isOwnLineId } from '@melee/core/room/evening-decks'
import { playedPerEntry } from '@melee/core/room/next-game'
import { withNextEntryDealt } from '@melee/core/room/running-order'
import { dealScalePair } from '@melee/core/scale/scale-pairs'

import type { AtlasRoundTarget, Room, Round } from '@/domain/room/room'
import type { RoomDeadlineKind } from '@/domain/room/room-deadlines'
import {
  releaseAbandonedSeats,
  updateSettings
} from '@/domain/room/room-service'
import { fitTeamsToSettings } from '@/domain/room/team-service'
import {
  blackSquareContent,
  canTakeSpokenTurn
} from '@/domain/round/black-square-round'
import { challengeContent } from '@/domain/round/challenge-round'
import { dealtLabelOf, isDealtFromBank } from '@/domain/round/dealt-label'
import {
  nextDeckBlackSquareTheme,
  nextDeckPair,
  nextDeckQuantity,
  nextDeckQuestion,
  nextDeckSlateKeys,
  nextDeckTimelineRound,
  unplayedEveningLines
} from '@/domain/round/deck-dealer'
import { estimateContent } from '@/domain/round/estimate-round'
import {
  climbOnTime,
  climbWhenEveryoneGuessed,
  fiveCluesContent
} from '@/domain/round/five-clues-round'
import { drawFresh } from '@/domain/round/fresh-draw'
import {
  bankedPairOf,
  higherLowerContent
} from '@/domain/round/higher-lower-round'
import { innerclockContent } from '@/domain/round/innerclock-round'
import { lightsContent, settleLightsPublish } from '@/domain/round/lights-round'
import { longestWordContent } from '@/domain/round/longest-word-round'
import { makeNumberContent } from '@/domain/round/make-number-round'
import {
  matchsticksContent,
  playedPuzzleId
} from '@/domain/round/matchsticks-round'
import { mostLikelyContent } from '@/domain/round/most-likely-round'
import { mysteryWordContent } from '@/domain/round/mystery-word-round'
import {
  pairsBrawlContent,
  seatPairsBrawl,
  settlePairsBrawlPublish
} from '@/domain/round/pairs-brawl-round'
import {
  closePetitBacSheets,
  isPetitBacWriting,
  petitBacContent
} from '@/domain/round/petit-bac-round'
import {
  dealRemainingBoards,
  puzzlesContent
} from '@/domain/round/puzzles-round'
import {
  atlasContent,
  blindtestContent,
  closeRound,
  countInMs,
  everyoneIsDone,
  finishGame,
  holdRoundClock,
  isDrawnOnCandidates,
  isFinalRound,
  openRound,
  quizContent,
  reflexContent,
  releaseBuzz,
  restartGame,
  resumeRoundClock,
  startRoundClock,
  TRACK_DRAW_LEAD_MS,
  timeOutBuzz
} from '@/domain/round/round-service'
import { rushContent } from '@/domain/round/rush-round'
import { scaleContent } from '@/domain/round/scale-round'
import { slateContent } from '@/domain/round/slate-round'
import { swatchContent } from '@/domain/round/swatch-round'
import { thinkAlikeContent } from '@/domain/round/think-alike-round'
import { timelineContent } from '@/domain/round/timeline-round'
import {
  discardPoolIfStale,
  drawPlayableTrack,
  replacementTrackFor
} from '@/domain/round/track-pool'
import { newClipId, newRoundId } from '@/infrastructure/ids'
import { logger } from '@/infrastructure/logging/logger'
import {
  dealtLogFields,
  dealtSettingsLogFields,
  roomLogFields
} from '@/infrastructure/logging/room-log-fields'
import { countryShapeOf } from '@/infrastructure/map/world-atlas'
import { isOutage, NOTHING_PLAYABLE } from '@/infrastructure/music/music-source'
import {
  drawBlackSquareTheme,
  playedBlackSquareThemeId
} from '@/infrastructure/questions/black-square-bank'
import {
  type ChallengePick,
  keepChallengeAhead,
  pickChallengeLabels
} from '@/infrastructure/questions/challenge-dealer'
import { drawCity, playedCityId } from '@/infrastructure/questions/city-bank'
import {
  drawCountry,
  playedCountryId
} from '@/infrastructure/questions/country-bank'
import { drawFiveCluesCard } from '@/infrastructure/questions/five-clues-bank'
import { namingOf } from '@/infrastructure/questions/map-naming'
import {
  drawMostLikelyLine,
  playedMostLikelyLineId
} from '@/infrastructure/questions/most-likely-bank'
import {
  bankQuestionOf,
  drawPairs,
  drawQuantity,
  pairPictureOf,
  playedPairedQuantityId,
  playedQuantityId
} from '@/infrastructure/questions/quantity-bank'
import {
  drawQuestion,
  hostQuestionOf
} from '@/infrastructure/questions/question-bank'
import { drawThinkAlikePrompt } from '@/infrastructure/questions/think-alike-bank'
import {
  drawTimelineEvents,
  playedTimelineEventId
} from '@/infrastructure/questions/timeline-bank'
import {
  drawLongestWord,
  drawMysteryWord,
  playedMysteryWordId
} from '@/infrastructure/questions/word-bank'
import {
  drawCapital,
  playedCapitalId
} from '@/infrastructure/questions/world-capitals'
import { servedScaleFigures } from '@/infrastructure/scale/scale-figures'

import { unseatConsolesThatMustJudge } from './host-judging'
import { sendError } from './outbound'
import { forgetSeat, hostConnectionIn } from './room-connections'
import {
  closeRoomEngine,
  commitRoom,
  deadlinesOf,
  publishRoom,
  type RoomEngine
} from './room-engine'

/**
 * The least a countdown may last once a replacement clip lands: the console
 * loads it during that second, and a fetch slow enough to eat the whole
 * countdown would otherwise start the round's clock over a clip still loading.
 */
const LEAST_COUNTDOWN_MS = 1_000

/**
 * How long a hold whose draw failed waits before trying again. A room nobody
 * is pressing for has nobody to read the error either, and a catalogue that
 * timed out once usually answers the next request.
 */
const DRAW_RETRY_MS = 3_000

/** How a resized figure is named in the room's played list, so a target comes round again only once every other has. */
const SCALE_PLAYED_PREFIX = 'scale:'

/**
 * A place of `places` the room has not been asked yet, or `null` once it is
 * spent — or for a country the atlas cannot judge.
 */
const drawTargetOf = ({
  difficulty,
  places,
  playedIds
}: {
  difficulty: Difficulty
  places: AtlasPlaces
  playedIds: ReadonlySet<string>
}): AtlasRoundTarget | null => {
  if (places === 'frenchCities' || places === 'portugueseCities') {
    const city = drawCity({ difficulty, places, playedIds })

    return city === null
      ? null
      : { kind: 'city', name: city.name, places, point: city.point }
  }

  if (places === 'worldCapitals') {
    const capital = drawCapital({ difficulty, playedIds })

    return capital === null
      ? null
      : {
          countryCode: capital.countryCode,
          kind: 'capital',
          names: capital.names,
          point: capital.point
        }
  }

  const countryCode = drawCountry({ difficulty, playedIds })

  return countryCode === null || countryShapeOf(countryCode) === null
    ? null
    : { countryCode, kind: 'country' }
}

/**
 * A place of a kind the table ticked, the kind drawn first so a short bank is
 * not swamped by a long one — or `null` once every ticked kind is spent. A
 * `name` round passes over a place it cannot show, and spends it.
 */
const drawAtlasContent = ({
  game,
  isChoice,
  playedIds
}: {
  game: AtlasSettings
  isChoice: boolean
  playedIds: Set<string>
}): Round['content'] | null => {
  const { difficulty } = game

  for (const places of shuffled(game.places)) {
    for (
      let target = drawTargetOf({ difficulty, places, playedIds });
      target !== null;
      target = drawTargetOf({ difficulty, places, playedIds })
    ) {
      playedIds.add(playedTargetId(target))

      if (game.direction === 'place') {
        return atlasContent({ naming: null, target })
      }

      const naming = namingOf({ difficulty, isChoice, target })

      if (naming !== null) {
        return atlasContent({ naming, target })
      }
    }
  }

  return null
}

/** The id a target takes in the room's no-repeat set, so no place is asked twice in one evening. */
const playedTargetId = (target: AtlasRoundTarget): string => {
  switch (target.kind) {
    case 'capital':
      return playedCapitalId(target.countryCode)
    case 'city':
      return playedCityId(target.name)
    case 'country':
      return playedCountryId(target.countryCode)
  }
}

/** What a game the room already holds the question for opens its round on. */
const servedContent = ({
  challenge,
  game,
  innerclockTargetSeconds,
  room,
  slateKeys
}: {
  challenge: ChallengePick
  game: Extract<
    GameSettings,
    {
      kind:
        | 'buzzer'
        | 'challenge'
        | 'innerclock'
        | 'lights'
        | 'petitbac'
        | 'reflex'
        | 'rush'
        | 'slate'
    }
  >
  innerclockTargetSeconds: number | undefined
  room: Room
  slateKeys: readonly (string | null)[]
}): Round['content'] => {
  switch (game.kind) {
    case 'buzzer':
      return { kind: 'buzzer' }
    case 'challenge':
      return challengeContent(pickChallengeLabels(room, challenge))
    case 'innerclock':
      return innerclockContent(innerclockTargetSeconds)
    case 'lights':
      return lightsContent(game)
    case 'petitbac':
      return petitBacContent({ room, settings: game })
    case 'reflex':
      return reflexContent()
    case 'rush':
      return rushContent()
    case 'slate': {
      const fromDeck = nextDeckSlateKeys({
        lineUpAt: room.settings.lineUpAt,
        room
      })

      for (const id of fromDeck?.playedIds ?? []) {
        room.playedContentIds.add(id)
      }

      return slateContent({
        keys: fromDeck?.keys ?? slateKeys,
        settings: game
      })
    }
  }
}

/**
 * Moves an evening off the entry just played when the console's draw never
 * landed (`withNextEntryDealt`), with what a settings frame sets off.
 */
const dealNextEntryIfUndrawn = (engine: RoomEngine): void => {
  const { room } = engine
  const round = room.round

  if (room.phase !== 'revealed' || round === null) {
    return
  }

  const settings = withNextEntryDealt({
    lastAt: round.lineUpAt,
    played: playedPerEntry({
      lineUp: room.settings.lineUp,
      opened: room.openedEntries
    }),
    random: randomUnit,
    roundAt: round.index,
    settings: room.settings
  })

  if (settings === room.settings) {
    return
  }

  const previousGame = room.settings.game

  updateSettings(room, settings, engine.now())
  fitTeamsToSettings(room)
  discardPoolIfStale({ previousGame, room })
  keepChallengeAhead(room)
  unseatConsolesThatMustJudge(engine)
}

/**
 * The time-driven transitions live here rather than in the socket handler: a
 * countdown that lands, a round that runs out, and a reveal that moves on by
 * itself are not messages anyone sent, but they still end in a broadcast.
 *
 * `slateKeys` is what a host prepared before the evening, carried by the press
 * that opens the sheet and set aside when the entry's deck keys the sheet, `challenge` which line a challenge asks the table and
 * `innerclockTargetSeconds` how long a count runs — every path nobody pressed
 * opens with none, and a count is then drawn.
 * `heldUntil` is the instant the hold promised the next clip, on the one path
 * that is the hold running out.
 */
export const beginRound = async (
  engine: RoomEngine,
  press: RoundPress = {}
): Promise<void> => {
  const { room } = engine
  const previousRoundId = room.round?.id ?? null
  const playedBefore = room.playedContentIds.size

  await dealAndOpenRound(engine, press)

  const round = room.round

  // One line whichever game opened it, and none for a press that opened
  // nothing: a refusal, a draw that failed, a room closed meanwhile.
  if (engine.isClosed || round === null || round.id === previousRoundId) {
    return
  }

  // A set keeps its insertion order, so its tail is what this opening dealt;
  // a line the host wrote is left out, its id being their words.
  round.dealtIds = [...room.playedContentIds]
    .slice(playedBefore)
    .filter((id) => !isOwnLineId(id))

  const label = isDealtFromBank(round) ? dealtLabelOf(round.content) : null

  logger.info('Round opened', {
    ...roomLogFields(room),
    startsAt: round.startsAt,
    ...dealtLogFields(round.content),
    ...dealtSettingsLogFields(room.settings.game),
    dealtIds: round.dealtIds,
    ...(label === null ? {} : { dealtLabel: label }),
    playedCount: room.playedContentIds.size,
    ...(round.content.kind === 'blindtest'
      ? { poolSize: room.trackPool.length }
      : {})
  })
}

type RoundPress = {
  challenge?: ChallengePick
  heldUntil?: number | null
  innerclockTargetSeconds?: number
  slateKeys?: readonly (string | null)[]
}

const dealAndOpenRound = async (
  engine: RoomEngine,
  {
    challenge = {},
    heldUntil = null,
    innerclockTargetSeconds,
    slateKeys = []
  }: RoundPress
): Promise<void> => {
  const { room } = engine
  // A whole countdown whatever opened it late — an alarm fired past its
  // instant, a draw slower than its lead: one cut short struck its first
  // second for a fraction of one, a "3" gone before anyone read it.
  const startsAtOf = (now: number): number | undefined =>
    heldUntil === null ? undefined : Math.max(heldUntil, now + countInMs(room))

  // Resolving a track is a network call, and the host pressing "start" twice
  // before it answers would open two rounds over each other.
  if (engine.isDrawing) {
    return
  }

  dealNextEntryIfUndrawn(engine)

  const game = room.settings.game

  // Spent here whatever happens next: a hold left standing after an advance
  // that opened nothing would be due again on the very next wake. A held track
  // draw keeps it until the round opens, because it is what says the room
  // still wants that round once the draw lands.
  if (
    room.round !== null &&
    (heldUntil === null || game?.kind !== 'blindtest')
  ) {
    room.round.advancesAt = null
  }

  // Nobody has chosen what the room is playing, so there is nothing to open a
  // round on. The socket refuses `host.startRound` with a code the host can
  // read; this is the floor under the paths nobody pressed — an auto-advance,
  // or a game cleared between two rounds.
  if (game === null) {
    publishRoom(engine)

    return
  }

  // No catalogue, no network call, and nothing to fail — the room already holds
  // the question, or there is no question at all. Opening the round is the whole
  // of serving these six.
  if (
    game.kind === 'buzzer' ||
    game.kind === 'challenge' ||
    game.kind === 'innerclock' ||
    game.kind === 'lights' ||
    game.kind === 'petitbac' ||
    game.kind === 'reflex' ||
    game.kind === 'rush' ||
    game.kind === 'slate'
  ) {
    openRound({
      content: servedContent({
        challenge,
        game,
        innerclockTargetSeconds,
        room,
        slateKeys
      }),
      id: newRoundId(),
      now: engine.now(),
      room,
      startsAt: startsAtOf(engine.now())
    })

    publishRoom(engine)

    return
  }

  // The bank is bundled, so the draw is synchronous and cannot fail on someone
  // else's web server being down. Running out of unplayed questions can still
  // happen, and it is the room's own doing rather than an outage.
  if (game.kind === 'quiz') {
    // A `choiceOnly` row is a question only while its own three decoys are on
    // screen, which is a quiz in `choice` mode and nothing else.
    const showsItsCandidates = room.settings.mode.kind === 'choice'

    const fromDeck = nextDeckQuestion({
      isUsable: (item) => showsItsCandidates || !item.choiceOnly,
      lineUpAt: room.settings.lineUpAt,
      room
    })
    const banked =
      fromDeck === null
        ? drawFresh(room, (playedIds) =>
            drawQuestion({
              homeContent: game.homeContent,
              homeCountry: game.homeCountry,
              isFamilyFriendly: room.settings.isFamilyFriendly,
              isUsable: (row) => showsItsCandidates || !row.choiceOnly,
              playedIds,
              previousCategory:
                room.round?.content.kind === 'quiz'
                  ? room.round.content.question.category
                  : null,
              settings: game
            })
          )
        : null
    const question =
      fromDeck ??
      (banked === null
        ? null
        : hostQuestionOf({ difficulty: game.difficulty, question: banked }))

    if (question === null) {
      refuseOpening(engine, {
        code: 'no_content_available',
        message: 'No unplayed question is left in those categories'
      })

      return
    }

    room.playedContentIds.add(question.id)

    openRound({
      content: quizContent({ question, room }),
      id: newRoundId(),
      now: engine.now(),
      room,
      startsAt: startsAtOf(engine.now())
    })

    publishRoom(engine)

    return
  }

  if (game.kind === 'matchsticks') {
    const content = drawFresh(room, (playedIds) =>
      matchsticksContent({
        game,
        playedIds
      })
    )

    if (content === null) {
      refuseOpening(engine, {
        code: 'no_content_available',
        message: 'No new puzzle is left to deal on those goals'
      })

      return
    }

    room.playedContentIds.add(playedPuzzleId(content.puzzle.glyphs))

    openRound({
      content,
      id: newRoundId(),
      now: engine.now(),
      room,
      startsAt: startsAtOf(engine.now())
    })

    publishRoom(engine)

    return
  }

  if (game.kind === 'blacksquare') {
    if (room.settings.mode.kind === 'spoken' && !canTakeSpokenTurn(room)) {
      refuseOpening(engine, {
        code: 'spoken_needs_two_teams',
        message: 'A spoken round needs two teams with a seat each'
      })

      return
    }

    const fromDeck = nextDeckBlackSquareTheme({
      lineUpAt: room.settings.lineUpAt,
      room
    })
    const banked =
      fromDeck === null
        ? drawFresh(room, (playedIds) =>
            drawBlackSquareTheme({
              difficulty: game.difficulty,
              domains: game.domains,
              homeContent: game.homeContent,
              homeCountry: game.homeCountry,
              playedIds
            })
          )
        : null
    const dealt =
      fromDeck ??
      (banked === null
        ? null
        : { playedId: playedBlackSquareThemeId(banked.id), theme: banked })

    if (dealt === null) {
      refuseOpening(engine, {
        code: 'no_content_available',
        message: 'Every black-square theme has been played in this room'
      })

      return
    }

    room.playedContentIds.add(dealt.playedId)

    openRound({
      content: blackSquareContent({
        answerCount: game.answerCount,
        difficulty: game.difficulty,
        doublesLoneFinds:
          game.doublesLoneFinds && room.settings.mode.kind === 'typed',
        theme: dealt.theme
      }),
      id: newRoundId(),
      now: engine.now(),
      room,
      startsAt: startsAtOf(engine.now())
    })

    publishRoom(engine)

    return
  }

  if (game.kind === 'timeline') {
    const fromDeck = nextDeckTimelineRound({
      lineUpAt: room.settings.lineUpAt,
      room
    })
    const events =
      fromDeck?.events ??
      drawFresh(room, (playedIds) =>
        drawTimelineEvents({
          difficulty: game.difficulty,
          eras: game.eras,
          homeContent: game.homeContent,
          homeCountry: game.homeCountry,
          playedIds,
          themes: game.themes
        })
      )

    if (events === null) {
      refuseOpening(engine, {
        code: 'no_content_available',
        message: 'Not enough unplayed events are left to deal a round'
      })

      return
    }

    for (const id of fromDeck?.playedIds ??
      events.map((event) => playedTimelineEventId(event.id))) {
      room.playedContentIds.add(id)
    }

    openRound({
      content: timelineContent(events),
      id: newRoundId(),
      now: engine.now(),
      room,
      startsAt: startsAtOf(engine.now())
    })

    publishRoom(engine)

    return
  }

  if (game.kind === 'atlas') {
    const content = drawFresh(room, (playedIds) =>
      drawAtlasContent({
        game,
        isChoice: isDrawnOnCandidates(room.settings.mode),
        playedIds
      })
    )

    if (content === null) {
      refuseOpening(engine, {
        code: 'no_content_available',
        message: 'Every place in the bank has been placed'
      })

      return
    }

    openRound({
      content,
      id: newRoundId(),
      now: engine.now(),
      room,
      startsAt: startsAtOf(engine.now())
    })

    publishRoom(engine)

    return
  }

  if (game.kind === 'mostlikely') {
    const fromEvening = unplayedEveningLines({
      game: 'mostlikely',
      lineUpAt: room.settings.lineUpAt,
      room
    })[0]
    const line =
      fromEvening === undefined
        ? drawFresh(room, (playedIds) =>
            drawMostLikelyLine({
              isFamilyFriendly: room.settings.isFamilyFriendly,
              playedIds
            })
          )
        : {
            labels: byLocale(() => fromEvening.text),
            playedId: fromEvening.id
          }

    if (line === null) {
      refuseOpening(engine, {
        code: 'no_content_available',
        message: 'The most-likely bank is empty'
      })

      return
    }

    room.playedContentIds.add(
      'playedId' in line ? line.playedId : playedMostLikelyLineId(line.id)
    )

    openRound({
      content: mostLikelyContent(line.labels),
      id: newRoundId(),
      now: engine.now(),
      room,
      startsAt: startsAtOf(engine.now())
    })

    publishRoom(engine)

    return
  }

  if (game.kind === 'fiveclues') {
    const drawn = drawFresh(room, (playedIds) =>
      drawFiveCluesCard({
        difficulty: game.difficulty,
        homeContent: game.homeContent,
        homeCountry: game.homeCountry,
        playedIds,
        subjects: game.subjects
      })
    )

    if (drawn === null) {
      refuseOpening(engine, {
        code: 'no_content_available',
        message: 'Nothing is left to climb to'
      })

      return
    }

    room.playedContentIds.add(drawn.playedId)

    openRound({
      content: fiveCluesContent({
        answer: drawn.answer,
        clueDurationMs: game.clueDurationMs,
        ladder: drawn.ladder,
        mode: room.settings.mode.kind,
        subject: drawn.subject
      }),
      id: newRoundId(),
      now: engine.now(),
      room,
      startsAt: startsAtOf(engine.now())
    })

    publishRoom(engine)

    return
  }

  if (game.kind === 'thinkalike') {
    const fromEvening = unplayedEveningLines({
      game: 'thinkalike',
      lineUpAt: room.settings.lineUpAt,
      room
    })[0]
    const drawn =
      fromEvening === undefined
        ? drawFresh(room, (playedIds) =>
            drawThinkAlikePrompt({
              difficulty: game.difficulty,
              language: game.language,
              playedIds
            })
          )
        : { playedId: fromEvening.id, prompt: fromEvening.text }

    if (drawn === null) {
      refuseOpening(engine, {
        code: 'no_content_available',
        message: 'The think-alike bank is empty'
      })

      return
    }

    room.playedContentIds.add(drawn.playedId)

    openRound({
      content: thinkAlikeContent(drawn.prompt),
      id: newRoundId(),
      now: engine.now(),
      room,
      startsAt: startsAtOf(engine.now())
    })

    publishRoom(engine)

    return
  }

  if (game.kind === 'estimate') {
    const fromDeck = nextDeckQuantity({
      lineUpAt: room.settings.lineUpAt,
      room
    })
    const row =
      fromDeck ??
      drawFresh(room, (playedIds) =>
        drawQuantity({
          difficulty: game.difficulty,
          homeContent: game.homeContent,
          homeCountry: game.homeCountry,
          playedIds,
          topics: game.topics
        })
      )

    if (row === null) {
      refuseOpening(engine, {
        code: 'no_content_available',
        message: 'Every quantity in the bank has been estimated'
      })

      return
    }

    room.playedContentIds.add(
      'playedId' in row ? row.playedId : playedQuantityId(row)
    )

    openRound({
      content: estimateContent({
        question: 'question' in row ? row.question : bankQuestionOf(row),
        value: row.value
      }),
      id: newRoundId(),
      now: engine.now(),
      room,
      startsAt: startsAtOf(engine.now())
    })

    publishRoom(engine)

    return
  }

  if (game.kind === 'higherlower') {
    const fromDeck = nextDeckPair({
      lineUpAt: room.settings.lineUpAt,
      room
    })
    const banked =
      fromDeck === null
        ? drawFresh(room, (playedIds) =>
            drawPairs({
              difficulty: game.difficulty,
              homeContent: game.homeContent,
              homeCountry: game.homeCountry,
              playedIds
            })
          )
        : null
    const pairs =
      fromDeck === null
        ? (banked?.map(({ left, right }) =>
            bankedPairOf({
              left: { ...left, picture: pairPictureOf(left) },
              right: { ...right, picture: pairPictureOf(right) }
            })
          ) ?? null)
        : [fromDeck.pair]

    if (pairs === null) {
      refuseOpening(engine, {
        code: 'no_content_available',
        message:
          'Too few quantities the room has not compared are left to deal five pairs'
      })

      return
    }

    const playedIds =
      fromDeck === null
        ? (banked ?? []).flatMap(({ left, right }) => [
            playedPairedQuantityId(left),
            playedPairedQuantityId(right)
          ])
        : [fromDeck.playedId]

    for (const id of playedIds) {
      room.playedContentIds.add(id)
    }

    openRound({
      content: higherLowerContent(pairs),
      id: newRoundId(),
      now: engine.now(),
      room,
      startsAt: startsAtOf(engine.now())
    })

    publishRoom(engine)

    return
  }

  if (game.kind === 'longestword') {
    const drawn = drawLongestWord({ language: game.language })

    if (drawn === null) {
      refuseOpening(engine, {
        code: 'no_content_available',
        message: 'No draw held a long enough word'
      })

      return
    }

    openRound({
      content: longestWordContent({ ...drawn, language: game.language }),
      id: newRoundId(),
      now: engine.now(),
      room,
      startsAt: startsAtOf(engine.now())
    })

    publishRoom(engine)

    return
  }

  if (game.kind === 'makenumber') {
    const drawn = drawPlayableNumbers()

    if (drawn === null) {
      refuseOpening(engine, {
        code: 'no_content_available',
        message: 'No draw made its target from three tiles or more'
      })

      return
    }

    openRound({
      content: makeNumberContent(drawn),
      id: newRoundId(),
      now: engine.now(),
      room,
      startsAt: startsAtOf(engine.now())
    })

    publishRoom(engine)

    return
  }

  if (game.kind === 'puzzles') {
    const content = puzzlesContent({
      openedRounds: room.openedEntries.filter(
        (entry) => entry.kind === 'puzzles'
      ).length,
      settings: game
    })

    if (content === null) {
      refuseOpening(engine, {
        code: 'no_content_available',
        message: 'No deal found an easy board'
      })

      return
    }

    openRound({
      content,
      id: newRoundId(),
      now: engine.now(),
      room,
      startsAt: startsAtOf(engine.now())
    })

    publishRoom(engine)

    // Behind the opening frame, which is already on every screen: the round's
    // countdown covers a hard deal's second, and a seat only reaches the next
    // board by clearing the one before.
    if (dealRemainingBoards(room)) {
      publishRoom(engine)
    }

    return
  }

  if (game.kind === 'mysteryword') {
    const { difficulty, language, wordLengths } = game
    // Each round one of the ticked lengths, the next one tried when a length
    // has dealt every word it holds.
    const drawn = drawFresh(room, (playedIds) => {
      for (const length of shuffled(wordLengths)) {
        const word = drawMysteryWord({
          difficulty,
          language,
          length,
          playedIds
        })

        if (word !== null) {
          return word
        }
      }

      return null
    })

    if (drawn === null) {
      refuseOpening(engine, {
        code: 'no_content_available',
        message: 'Every word of that length has been dealt'
      })

      return
    }

    room.playedContentIds.add(
      playedMysteryWordId({ language, word: drawn.word })
    )

    openRound({
      content: mysteryWordContent({ language, word: drawn.word }),
      id: newRoundId(),
      now: engine.now(),
      room,
      startsAt: startsAtOf(engine.now())
    })

    publishRoom(engine)

    return
  }

  if (game.kind === 'pairsbrawl') {
    openRound({
      content: pairsBrawlContent(room),
      id: newRoundId(),
      now: engine.now(),
      room,
      startsAt: startsAtOf(engine.now())
    })
    seatPairsBrawl(room)

    publishRoom(engine)

    return
  }

  if (game.kind === 'scale') {
    const pair = drawFresh(room, (playedIds) =>
      dealScalePair({
        figures: servedScaleFigures(),
        playedTargetIds: new Set(
          [...playedIds]
            .filter((id) => id.startsWith(SCALE_PLAYED_PREFIX))
            .map((id) => id.slice(SCALE_PLAYED_PREFIX.length))
        )
      })
    )

    if (pair === null) {
      refuseOpening(engine, {
        code: 'no_content_available',
        message: 'No two figures make a pair'
      })

      return
    }

    room.playedContentIds.add(`${SCALE_PLAYED_PREFIX}${pair.target.id}`)

    openRound({
      content: scaleContent(pair),
      id: newRoundId(),
      now: engine.now(),
      room,
      startsAt: startsAtOf(engine.now())
    })

    publishRoom(engine)

    return
  }

  if (game.kind === 'swatch') {
    openRound({
      content: swatchContent(game.showMs),
      id: newRoundId(),
      now: engine.now(),
      room,
      startsAt: startsAtOf(engine.now())
    })

    publishRoom(engine)

    return
  }

  engine.isDrawing = true

  let drawn: Awaited<ReturnType<typeof drawPlayableTrack>>
  let isStillWanted = true

  // Still drawing while a held round waits to open: the hold's deadline is
  // already past, and any frame committed in the meantime would wake the room
  // into a second draw for the same round.
  try {
    drawn = await drawPlayableTrack({ room, settings: game })

    if (drawn.status === 'success' && heldUntil !== null) {
      isStillWanted = await waitToOpen(engine, heldUntil)
    }
  } finally {
    engine.isDrawing = false
  }

  // The draw took a network round trip, and the room can have been closed or
  // swept in the meantime.
  if (engine.isClosed) {
    return
  }

  if (drawn.status === 'failure') {
    const log = isOutage(drawn.error.faults) ? logger.error : logger.warn

    log('Could not draw a track', {
      ...roomLogFields(room),
      faults: drawn.error.faults,
      reason: drawn.error.code
    })
    // A source with nothing left to play answers the next request the same.
    if (drawn.error.code === NOTHING_PLAYABLE.code) {
      refuseOpening(engine, {
        code: drawn.error.code,
        message: 'Nothing left to play from the music catalogue'
      })

      return
    }

    tellHost(engine, {
      code: drawn.error.code,
      message: 'Could not load a track from the music catalogue'
    })
    room.openingRefusedFor = drawn.error.code
    retryHeldDraw(engine, heldUntil)
    publishRoom(engine)

    return
  }

  // Whatever moved the hold re-armed nothing while the draw was in flight, and
  // a host who ended the game or went back to choose another one during it
  // left nothing to open the track on.
  if (
    !isStillWanted ||
    room.phase === 'finished' ||
    room.settings.game?.kind !== 'blindtest'
  ) {
    commitRoom(engine)

    return
  }

  if (drawn.data.faults.length > 0) {
    const log = isOutage(drawn.data.faults) ? logger.error : logger.warn

    log('Drew a track past failing catalogue paths', {
      ...roomLogFields(room),
      faults: drawn.data.faults
    })
  }

  openRound({
    content: blindtestContent({
      clipId: newClipId(),
      room,
      track: drawn.data.track
    }),
    id: newRoundId(),
    now: engine.now(),
    room,
    startsAt: startsAtOf(engine.now())
  })

  publishRoom(engine)
}

/**
 * A clip its speaker could not load, swapped before anyone has heard it: the
 * round keeps its id, because nobody is stamped on it until the clip starts,
 * and a pick round deals fresh candidates, because nothing can be answered
 * during a countdown. Once a round plays, what players are answering stays.
 *
 * The countdown waits for the swap, and leaves the speaker time to load the
 * new clip when it lands past the start it promised.
 */
export const replaceUnplayableClip = async (
  engine: RoomEngine,
  { reporter, roundId }: { reporter: SessionId | null; roundId: RoundId }
): Promise<void> => {
  const { room } = engine
  const round = room.round
  const game = room.settings.game

  if (
    engine.isDrawing ||
    engine.clipReplacedOn === roundId ||
    room.phase !== 'countdown' ||
    round?.id !== roundId ||
    round.content.kind !== 'blindtest' ||
    game?.kind !== 'blindtest'
  ) {
    return
  }

  engine.clipReplacedOn = roundId
  engine.isDrawing = true

  let replaced: Awaited<ReturnType<typeof replacementTrackFor>>

  try {
    replaced = await replacementTrackFor({
      room,
      settings: game,
      track: round.content.track
    })
  } finally {
    engine.isDrawing = false
  }

  if (engine.isClosed) {
    return
  }

  if (room.phase !== 'countdown' || room.round?.id !== roundId) {
    commitRoom(engine)

    return
  }

  const faults =
    replaced.status === 'success' ? replaced.data.faults : replaced.error.faults

  if (faults.length > 0) {
    const log = isOutage(faults) ? logger.error : logger.warn

    log('Could not replace a clip that would not load', {
      ...roomLogFields(room),
      faults,
      reason: replaced.status === 'failure' ? replaced.error.code : null
    })
  }

  if (replaced.status === 'failure') {
    room.sound.silentClip = { cause: 'unreachable', roundId, wallId: reporter }
  } else {
    const now = engine.now()

    room.round.content = blindtestContent({
      clipId: newClipId(),
      room,
      track: replaced.data.track
    })

    if (room.round.startsAt !== null) {
      room.round.startsAt = Math.max(
        room.round.startsAt,
        now + LEAST_COUNTDOWN_MS
      )
    }
  }

  publishRoom(engine)
}

/**
 * A held draw starts ahead of its countdown, and a fast catalogue lands before
 * the countdown is due: the round waits for it rather than counting in from
 * five. `false` when the room stopped wanting it meanwhile — the host left,
 * changed the hold, or ended the game — which the hold says by having moved.
 */
const waitToOpen = async (
  engine: RoomEngine,
  heldUntil: number
): Promise<boolean> => {
  const waitMs = heldUntil - countInMs(engine.room) - engine.now()

  if (waitMs > 0) {
    await new Promise((resolve) => setTimeout(resolve, waitMs))
  }

  const { room } = engine

  return (
    !engine.isClosed &&
    ((room.phase === 'revealed' && room.round?.advancesAt === heldUntil) ||
      (room.phase === 'lobby' && room.readyStartsAt === heldUntil))
  )
}

/**
 * A hold whose draw failed used to leave the reveal on screen with nothing
 * counting, until somebody thought to press for the next round. A catalogue
 * that timed out is tried again, the countdown restarted on every screen
 * beside the reason it restarted (`openingRefusedFor`).
 */
const retryHeldDraw = (engine: RoomEngine, heldUntil: number | null): void => {
  const { room } = engine
  const retriesAt =
    engine.now() + DRAW_RETRY_MS + countInMs(room) + TRACK_DRAW_LEAD_MS

  if (heldUntil === null) {
    return
  }

  if (room.phase === 'lobby') {
    room.readyStartsAt = retriesAt

    return
  }

  if (room.round !== null) {
    room.round.advancesAt = retriesAt
  }
}

/**
 * The round the room was waiting for cannot open. The console is told why, and
 * so is every other screen: a table that pressed ready would otherwise watch a
 * countdown run out on nothing, and the hold it armed would be due again on the
 * very next wake, refused the same way, for as long as the table stayed ready.
 * Every ready is let go, and a reveal's own hold with it, so the room waits for
 * its host — who changes the settings, or the teams, and opens it.
 */
const refuseOpening = (
  engine: RoomEngine,
  { code, message }: { code: OpeningRefusal; message: string }
): void => {
  const { room } = engine

  tellHost(engine, { code, message })

  for (const seat of room.players.values()) {
    seat.isReady = false
  }

  room.readyStartsAt = null
  room.openingRefusedFor = code

  if (room.round !== null) {
    room.round.advancesAt = null
    room.round.isReadyHold = false
    room.round.settingHoldEndsAt = null
  }

  publishRoom(engine)
}

const tellHost = (
  engine: RoomEngine,
  {
    code,
    message
  }: { code: Parameters<typeof sendError>[1]['code']; message: string }
): void => {
  const host = hostConnectionIn(engine)

  if (host !== null) {
    sendError(host, { code, fatal: false, message })
  }
}

/**
 * Whatever the scheduler woke the room for is read again from the room rather
 * than trusted: one deadline per wake, the earliest, and the commit that
 * follows aims the next wake at whatever is due after it.
 */
export const wakeRoom = async (engine: RoomEngine): Promise<void> => {
  if (engine.isClosed) {
    return
  }

  const now = engine.now()
  const due = deadlinesOf(engine)
    .filter((deadline) => deadline.at <= now)
    .toSorted((first, second) => first.at - second.at)
    .at(0)

  const drawing =
    due === undefined ? undefined : runDeadline(engine, due.kind, now)

  commitRoom(engine)

  // Returned rather than left floating: a Durable Object's alarm is over when
  // its handler settles, and a draw still in flight then has nothing keeping
  // the object awake to open the round it went for.
  await drawing
}

const runDeadline = (
  engine: RoomEngine,
  kind: RoomDeadlineKind,
  now: number
): Promise<void> | undefined => {
  const { room } = engine
  const roundId = room.round?.id

  switch (kind) {
    case 'countdown': {
      if (roundId !== undefined) {
        startRoundClock({ now, room, roundId })
      }

      publishRoom(engine)

      return
    }

    // The round running out ends it the same way the last answer does, scoring
    // included: whoever did not answer simply did not.
    // A Petit Bac clock running out closes the sheets and opens the vote,
    // which is the round's middle rather than its end, and a five-clues
    // window running out opens the next clue, save on the last.
    case 'round': {
      if (climbOnTime(room, now)) {
        publishRoom(engine)

        return
      }

      if (!isPetitBacWriting(room) || closePetitBacSheets(room)) {
        closeRound(room, now)
      }

      publishRoom(engine)

      return
    }

    // The counts lights taps moved since the last snapshot, sent on a tick
    // rather than on every tap.
    case 'publish': {
      settleLightsPublish(room)
      settlePairsBrawlPublish(room)
      publishRoom(engine)

      return
    }

    case 'answer': {
      if (roundId !== undefined) {
        timeOutBuzz({ now, room, roundId })
      }

      publishRoom(engine)

      return
    }

    case 'advance': {
      if (isFinalRound(room)) {
        finishGame(room, now)
        publishRoom(engine)

        return
      }

      return beginRound(engine, { heldUntil: room.round?.advancesAt ?? null })
    }

    // The table, every seat ready, opening the game or playing it again. A
    // replay is the lobby's start carried on from the final board: the room
    // rewinds with the table still ready and its start still counting, so a
    // seat taking its ready back during a track's draw still calls it off.
    case 'start': {
      const heldUntil = room.readyStartsAt

      if (room.phase === 'finished') {
        restartGame(room, now)

        for (const seat of room.players.values()) {
          seat.isReady = true
        }

        room.readyStartsAt = heldUntil
      }

      return beginRound(engine, { heldUntil })
    }

    case 'presence': {
      room.presenceAnnouncedUntil = now
      climbWhenEveryoneGuessed(room, now)

      if (isWaitingOnlyOnAnswers(room) && everyoneIsDone(room, now)) {
        closeRound(room, now)
      }

      publishRoom(engine)

      return
    }

    case 'seats': {
      releaseSeats(engine, now)

      return
    }

    case 'expiry': {
      logger.info('Closed an abandoned room', roomLogFields(room))
      // The ceiling closes a room screens still hold; the grace, an empty one.
      closeRoomEngine(
        engine,
        engine.connections.all().length > 0 ? 'idle' : 'abandoned'
      )

      return
    }
  }
}

/**
 * The rounds a `player.answer` closes the moment the last expected seat has
 * answered. A sheet closes item by item or on its clock, and a buzzer or a
 * spoken round on the host's word, so a seat dropping out never ends one.
 */
const isWaitingOnlyOnAnswers = (room: Room): boolean => {
  const round = room.round

  return (
    round !== null &&
    room.phase === 'playing' &&
    round.mode.kind !== 'buzzer' &&
    round.mode.kind !== 'spoken' &&
    round.content.kind !== 'slate' &&
    round.content.kind !== 'petitbac' &&
    round.isPaused !== true
  )
}

/**
 * The floor is released with the seats: a room whose answer window is the
 * host's own word can otherwise hold a buzz forever on behalf of a player who
 * is long gone.
 */
const releaseSeats = (engine: RoomEngine, now: number): void => {
  const { room } = engine
  const released = releaseAbandonedSeats(room, now)

  for (const playerId of released) {
    forgetSeat(engine, playerId)
    releaseBuzz({ now, playerId, room })
  }

  logger.info('Released abandoned seats', {
    ...roomLogFields(room),
    released: released.length
  })
  publishRoom(engine)
}

/**
 * The host's browser is the room's speaker and its only judge, so a game that
 * carries on without them carries on in silence, unjudged, burning round time
 * nobody can hear. The round keeps the seconds it had left, and no round
 * deadline falls due while no console is attached — see `roomDeadlines`.
 *
 * There is no grace period on purpose. Freezing costs nothing and undoes
 * itself, where waiting even five seconds spends five seconds of music on an
 * empty room — a host who drops off Wi-Fi for a moment loses the pause, not the
 * round.
 */
export const holdRoundWhileHostIsAway = (engine: RoomEngine): void => {
  holdRoundClock(engine.room, engine.now())
}

/** The mirror, run when a host claims the room again. */
export const resumeRoundForHost = (engine: RoomEngine): void => {
  resumeRoundClock(engine.room, engine.now())
}
