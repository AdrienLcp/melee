import { type AtlasPlaces, placesOfTarget } from '@melee/protocol/atlas'
import { HIGHER_LOWER_PAIR_COUNT } from '@melee/protocol/higher-lower'
import type { RoomCode } from '@melee/protocol/identifiers'
import type {
  HostRoomView,
  HostRoundContent,
  RoundContent,
  RoundView
} from '@melee/protocol/room'
import { API_ROUTES, fillRoute } from '@melee/protocol/routes'
import type { HalvesVerdict, Verdict } from '@melee/protocol/scoring'
import type { SentColour } from '@melee/protocol/swatch'
import {
  type DatedTimelineEvent,
  TIMELINE_ORDER_SEPARATOR
} from '@melee/protocol/timeline'

import { gapOf } from '@melee/core/estimate/estimate-pay'

import type { MapRegion } from '@/infrastructure/map/world-geometry'

/**
 * A round's content is a union, and a screen only ever renders one arm of it.
 * Narrowing at every call site says nothing there — `content.kind === 'quiz'`
 * beside a component already named for the quiz — so it is spelled once here.
 */
export const blindtestContent = (
  round: RoundView | null | undefined
): Extract<RoundContent, { kind: 'blindtest' }> | null =>
  round?.content.kind === 'blindtest' ? round.content : null

/** The round's clip through our own server, which names no track and which nothing that blocks Deezer stops. */
export const clipRouteFor = ({
  roomCode,
  round
}: {
  roomCode: RoomCode
  round: RoundView | null | undefined
}): string | null => {
  const clipId = blindtestContent(round)?.clipId ?? ''

  return clipId === ''
    ? null
    : fillRoute(API_ROUTES.roomClip, { clipId, code: roomCode })
}

export const quizContent = (
  round: RoundView | null | undefined
): Extract<RoundContent, { kind: 'quiz' }> | null =>
  round?.content.kind === 'quiz' ? round.content : null

export const innerclockContent = (
  round: RoundView | null | undefined
): Extract<RoundContent, { kind: 'innerclock' }> | null =>
  round?.content.kind === 'innerclock' ? round.content : null

export const matchsticksContent = (
  round: RoundView | null | undefined
): Extract<RoundContent, { kind: 'matchsticks' }> | null =>
  round?.content.kind === 'matchsticks' ? round.content : null

export const reflexContent = (
  round: RoundView | null | undefined
): Extract<RoundContent, { kind: 'reflex' }> | null =>
  round?.content.kind === 'reflex' ? round.content : null

export const slateContent = (
  round: RoundView | null | undefined
): Extract<RoundContent, { kind: 'slate' }> | null =>
  round?.content.kind === 'slate' ? round.content : null

export const petitBacContent = (
  round: RoundView | null | undefined
): Extract<RoundContent, { kind: 'petitbac' }> | null =>
  round?.content.kind === 'petitbac' ? round.content : null

export const blackSquareContent = (
  round: RoundView | null | undefined
): Extract<RoundContent, { kind: 'blacksquare' }> | null =>
  round?.content.kind === 'blacksquare' ? round.content : null

export const swatchContent = (
  round: RoundView | null | undefined
): Extract<RoundContent, { kind: 'swatch' }> | null =>
  round?.content.kind === 'swatch' ? round.content : null

export const mostLikelyContent = (
  round: RoundView | null | undefined
): Extract<RoundContent, { kind: 'mostlikely' }> | null =>
  round?.content.kind === 'mostlikely' ? round.content : null

export const estimateContent = (
  round: RoundView | null | undefined
): Extract<RoundContent, { kind: 'estimate' }> | null =>
  round?.content.kind === 'estimate' ? round.content : null

export const higherLowerContent = (
  round: RoundView | null | undefined
): Extract<RoundContent, { kind: 'higherlower' }> | null =>
  round?.content.kind === 'higherlower' ? round.content : null

export const mysteryWordContent = (
  round: RoundView | null | undefined
): Extract<RoundContent, { kind: 'mysteryword' }> | null =>
  round?.content.kind === 'mysteryword' ? round.content : null

export const longestWordContent = (
  round: RoundView | null | undefined
): Extract<RoundContent, { kind: 'longestword' }> | null =>
  round?.content.kind === 'longestword' ? round.content : null

export const makeNumberContent = (
  round: RoundView | null | undefined
): Extract<RoundContent, { kind: 'makenumber' }> | null =>
  round?.content.kind === 'makenumber' ? round.content : null

export const thinkAlikeContent = (
  round: RoundView | null | undefined
): Extract<RoundContent, { kind: 'thinkalike' }> | null =>
  round?.content.kind === 'thinkalike' ? round.content : null

export const fiveCluesContent = (
  round: RoundView | null | undefined
): Extract<RoundContent, { kind: 'fiveclues' }> | null =>
  round?.content.kind === 'fiveclues' ? round.content : null

export const lightsContent = (
  round: RoundView | null | undefined
): Extract<RoundContent, { kind: 'lights' }> | null =>
  round?.content.kind === 'lights' ? round.content : null

export const rushContent = (
  round: RoundView | null | undefined
): Extract<RoundContent, { kind: 'rush' }> | null =>
  round?.content.kind === 'rush' ? round.content : null

export const pairsBrawlContent = (
  round: RoundView | null
): Extract<RoundContent, { kind: 'pairsbrawl' }> | null =>
  round?.content.kind === 'pairsbrawl' ? round.content : null

export const scaleContent = (
  round: RoundView | null
): Extract<RoundContent, { kind: 'scale' }> | null =>
  round?.content.kind === 'scale' ? round.content : null

export const puzzlesContent = (
  round: RoundView | null | undefined
): Extract<RoundContent, { kind: 'puzzles' }> | null =>
  round?.content.kind === 'puzzles' ? round.content : null

export const timelineContent = (
  round: RoundView | null | undefined
): Extract<RoundContent, { kind: 'timeline' }> | null =>
  round?.content.kind === 'timeline' ? round.content : null

export const atlasContent = (
  round: RoundView | null | undefined
): Extract<RoundContent, { kind: 'atlas' }> | null =>
  round?.content.kind === 'atlas' ? round.content : null

const MAP_REGION_OF_PLACES = {
  countries: 'world',
  frenchCities: 'france',
  portugueseCities: 'portugal',
  worldCapitals: 'world'
} as const satisfies Record<AtlasPlaces, MapRegion>

/** The map a place set is played on: its country's own for a city, the world for a country or a capital. */
export const mapRegionOfPlaces = (places: AtlasPlaces): MapRegion =>
  MAP_REGION_OF_PLACES[places]

/** The map a round is played on, which its target or what it shows names. */
export const mapRegionOf = (
  content: Extract<RoundContent, { kind: 'atlas' }>
): MapRegion => {
  const places =
    content.shown?.places ??
    (content.target === null ? null : placesOfTarget(content.target))

  return places === null ? 'world' : mapRegionOfPlaces(places)
}

/** The same over the half only the host is sent. */
export const blindtestHostContent = (
  view: HostRoomView | null | undefined
): Extract<HostRoundContent, { kind: 'blindtest' }> | null =>
  view?.currentContent?.kind === 'blindtest' ? view.currentContent : null

export const quizHostContent = (
  view: HostRoomView | null | undefined
): Extract<HostRoundContent, { kind: 'quiz' }> | null =>
  view?.currentContent?.kind === 'quiz' ? view.currentContent : null

export const slateHostContent = (
  view: HostRoomView | null | undefined
): Extract<HostRoundContent, { kind: 'slate' }> | null =>
  view?.currentContent?.kind === 'slate' ? view.currentContent : null

/**
 * Whether the host still holds what this round is judged against. A host who
 * took a seat is sent neither the track nor the question — that screen is a
 * player's then — so the panel that judges a buzz would have nothing to show,
 * which is why the seat is refused in buzzer mode rather than the panel being
 * rendered empty.
 *
 * A game whose question the room owns is always holding it: it never left.
 */
export const holdsTheAnswer = (content: HostRoundContent): boolean => {
  switch (content.kind) {
    case 'blindtest':
      return content.track !== null
    // Neither hands this screen an answer a seat could take away: the bare
    // buzzer's question is the room's, and the reflex race has no answer
    // anywhere, only who was first. The slate's console is never seated, so
    // its sheets never leave it.
    case 'buzzer':
    case 'challenge':
    case 'innerclock':
    case 'petitbac':
    case 'reflex':
    case 'rush':
    case 'slate':
    case 'pairsbrawl':
    case 'atlas':
    case 'swatch':
    case 'mostlikely':
    case 'thinkalike':
    case 'lights':
    case 'puzzles':
    case 'scale':
      return true
    case 'blacksquare':
      return content.grid !== null
    case 'matchsticks':
      return content.solutions !== null
    case 'quiz':
      return content.question !== null
    case 'timeline':
      return content.datedEvents !== null
    case 'estimate':
      return content.value !== null
    case 'higherlower':
      return content.valuedPairs !== null
    case 'mysteryword':
      return content.word !== null
    case 'longestword':
      return content.bestWords !== null
    case 'makenumber':
      return content.solution !== null
    case 'fiveclues':
      return content.answer !== null
  }
}

/**
 * And over what the reader has banked, which a typed field reads to know what
 * is still owed — two halves in the blind test, one claim everywhere else.
 */
export const bankedHalves = (
  verdict: Verdict | null | undefined
): HalvesVerdict | null => (verdict?.kind === 'halves' ? verdict : null)

/** How far a seat's marker landed from the country or the city, `null` for a seat that placed none or a round off the map. */
export const distanceOf = (
  round: RoundView,
  playerId: string
): number | null => {
  const verdict = round.awards.find(
    (award) => award.playerId === playerId
  )?.verdict

  return verdict?.kind === 'distance' ? verdict.distanceKm : null
}

/** How far a seat's colour fell from the one shown, in OKLab, `null` for a seat that sent none or a round with no colour. */
export const colourDistanceOf = (
  round: RoundView,
  playerId: string
): number | null => {
  const verdict = round.awards.find(
    (award) => award.playerId === playerId
  )?.verdict

  return verdict?.kind === 'colour' ? verdict.distance : null
}

/** A seat's guess over the true value, `null` before the reveal and for a seat that sent none. */
export const estimateRatioOf = (
  round: RoundView,
  playerId: string
): number | null => {
  const verdict = round.awards.find(
    (award) => award.playerId === playerId
  )?.verdict

  return verdict?.kind === 'number' ? verdict.ratio : null
}

/** A seat's size over the true one, `null` before the reveal and for a seat that sent none. */
export const sizeMissOfSeat = (
  round: RoundView,
  playerId: string
): number | null => {
  const verdict = round.awards.find(
    (award) => award.playerId === playerId
  )?.verdict

  return verdict?.kind === 'size' ? verdict.ratio : null
}

/** How many pairs a seat put the wrong way round, `null` for a seat that sent no order or a round off the timeline. */
export const swappedPairsOf = (
  round: RoundView,
  playerId: string
): number | null => {
  const verdict = round.awards.find(
    (award) => award.playerId === playerId
  )?.verdict

  return verdict?.kind === 'order' ? verdict.swappedPairs : null
}

/**
 * How many better results lie above the one a seat's move made — `0` for the
 * answer — and `null` before the reveal, for a move that answers nothing, and
 * for a seat that sent none.
 */
export const placesFromBestOf = (
  round: RoundView,
  playerId: string
): number | null => {
  const verdict = round.awards.find(
    (award) => award.playerId === playerId
  )?.verdict

  return verdict?.kind === 'move' ? verdict.placesFromBest : null
}

/**
 * The order a seat sent, read back from its revealed answer with every year
 * now on it, or `null` before the reveal and for a seat that sent none. Its
 * own screen forgets the order on a reload, and the server's line is the one
 * record of it.
 */
export const sentOrderOf = (
  round: RoundView,
  playerId: string | null
): DatedTimelineEvent[] | null => {
  const dated = timelineContent(round)?.revealedEvents ?? null
  const said = round.revealedAnswers.find(
    (answer) => answer.playerId === playerId
  )?.said

  if (dated === null || said === undefined) {
    return null
  }

  const sent = said
    .split(TIMELINE_ORDER_SEPARATOR)
    .map((id) => dated.find((event) => event.id === id))
    .filter((event) => event !== undefined)

  return sent.length === dated.length ? sent : null
}

/**
 * How far a seat landed from the answer — kilometres on the map, pairs swapped
 * on the timeline, better results above a moved stick's, how far off a
 * rebuilt colour, how many times off an estimate — every seat without
 * one level last: a subtraction of two
 * infinities is `NaN`, which no sort survives.
 */
export const nearnessOf = (round: RoundView, playerId: string): number =>
  distanceOf(round, playerId) ??
  swappedPairsOf(round, playerId) ??
  placesFromBestOf(round, playerId) ??
  colourDistanceOf(round, playerId) ??
  estimateGapOf(round, playerId) ??
  wrongPairsOf(round, playerId) ??
  Number.MAX_VALUE

/** How many of its five pairs a seat picked the right way, `null` before the reveal and for a seat that sent no sheet. */
export const rightPairsOf = (
  round: RoundView,
  playerId: string
): number | null => {
  const verdict = round.awards.find(
    (award) => award.playerId === playerId
  )?.verdict

  return verdict?.kind === 'pairs' ? verdict.rightPairs : null
}

const wrongPairsOf = (round: RoundView, playerId: string): number | null => {
  const rightPairs = rightPairsOf(round, playerId)

  return rightPairs === null ? null : HIGHER_LOWER_PAIR_COUNT - rightPairs
}

const estimateGapOf = (round: RoundView, playerId: string): number | null => {
  const ratio = estimateRatioOf(round, playerId)

  return ratio === null ? null : gapOf(ratio)
}

/** Every seat's rebuilt colour, nearest the one shown first; empty before the reveal and in every other game. */
export const revealedColoursInOrder = (round: RoundView): SentColour[] =>
  (swatchContent(round)?.revealedColours ?? []).toSorted(
    (left, right) =>
      nearnessOf(round, left.playerId) - nearnessOf(round, right.playerId)
  )

/**
 * The answers in the order the reveal reads them: nearest first on the world
 * map, the timeline, a moved stick, a rebuilt colour, an estimate and a sheet of pairs, where how far is the result, and as the server sent
 * them in every other game.
 */
export const revealedInOrder = (
  round: RoundView
): RoundView['revealedAnswers'] =>
  atlasContent(round) === null &&
  timelineContent(round) === null &&
  matchsticksContent(round) === null &&
  swatchContent(round) === null &&
  estimateContent(round) === null &&
  higherLowerContent(round) === null
    ? round.revealedAnswers
    : round.revealedAnswers.toSorted(
        (left, right) =>
          nearnessOf(round, left.playerId) - nearnessOf(round, right.playerId)
      )
