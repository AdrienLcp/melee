import type { MatchsticksGoal } from '@melee/protocol/matchsticks'

import { whatTheRoomNames } from '@melee/core/blindtest/typed-answer'
import { COUNTRY_NAMES_FR } from '@melee/core/countries/country-names-fr'
import { isBankContentId } from '@melee/core/room/evening-decks'

import type { Round } from '@/domain/room/room'

/** The bank rows a round dealt: a deck's item and a line the host wrote are theirs, never named. */
export const bankIdsOf = (round: Pick<Round, 'dealtIds'>): string[] =>
  round.dealtIds.filter(isBankContentId)

/**
 * Whether a round's content may be named: it came from a bank, or from the
 * music catalogue — a track is never typed by anyone at the table.
 */
export const isDealtFromBank = (
  round: Pick<Round, 'content' | 'dealtIds'>
): boolean => round.content.kind === 'blindtest' || bankIdsOf(round).length > 0

const BETWEEN_ITEMS = ' · '

/** An equation says its own goal; a number alone does not say which end it is pushed to. */
const NUMBER_GOALS = {
  biggest: 'le plus grand',
  equation: null,
  smallest: 'le plus petit'
} as const satisfies Record<MatchsticksGoal, string | null>

/** The proposals a round showed, in the words `dealtLabelOf` uses and in the order shown; empty for a round with none. */
export const dealtProposalsOf = (content: Round['content']): string[] => {
  switch (content.kind) {
    case 'blindtest':
      return content.choices.map(
        (choice) => `${whatTheRoomNames(choice)} — ${choice.artist}`
      )
    case 'quiz':
    case 'fiveclues':
      return content.choices.map((choice) => choice.fr)
    default:
      return []
  }
}

/**
 * What a round was dealt, in French words a reader of the logs and of
 * `/admin` recognises: the theme, the question, the place, the pair. Bank and
 * catalogue content only — the caller asks for it when the round dealt a
 * bank's row, never for a line the host wrote. `null` for a game whose round
 * deals nothing worth a name.
 */
export const dealtLabelOf = (content: Round['content']): string | null => {
  switch (content.kind) {
    case 'blindtest':
      return `${whatTheRoomNames(content.track)} — ${content.track.artist}`
    case 'quiz':
      return `${content.question.prompt.fr} — ${content.question.answer.fr}`
    case 'challenge':
      return content.labels?.fr ?? null
    case 'blacksquare':
      return content.theme.labels.fr
    case 'timeline':
      return content.events.map((event) => event.labels.fr).join(BETWEEN_ITEMS)
    case 'atlas':
      return content.target.kind === 'city'
        ? content.target.name
        : content.target.kind === 'capital'
          ? content.target.names.fr
          : COUNTRY_NAMES_FR[content.target.countryCode].name
    case 'scale':
      return `${content.target.names.fr} / ${content.reference.names.fr}`
    case 'mostlikely':
      return content.labels.fr
    case 'estimate':
      return content.question.kind === 'bank' ? content.question.names.fr : null
    case 'higherlower':
      return content.pairs
        .map((pair) => `${pair.left.fr} / ${pair.right.fr}`)
        .join(BETWEEN_ITEMS)
    case 'mysteryword':
      return content.word
    case 'thinkalike':
      return content.prompt
    case 'fiveclues':
      return content.answer.answer.fr
    case 'matchsticks':
      return [content.puzzle.glyphs, NUMBER_GOALS[content.puzzle.goal]]
        .filter((part) => part !== null)
        .join(BETWEEN_ITEMS)
    default:
      return null
  }
}
