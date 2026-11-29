import {
  type GameKind,
  type ShelvedGame,
  shelvedGames
} from '@melee/protocol/game'

/**
 * A game played as a way of playing another, with no card of its own: it is
 * served, it has screens and a line-up may hold it, but a host reaches it from
 * its card's settings. _Plus ou moins_ is the estimate dealt as pairs, and
 * _Lumières_ the reflex race run as a chase across nine lights.
 */
const CARD_OF_FORMAT = {
  higherlower: 'estimate',
  lights: 'reflex'
} as const satisfies Partial<Record<ShelvedGame, ShelvedGame>>

/** A game that is a format of another's card. */
export type FormatGame = keyof typeof CARD_OF_FORMAT

/** A game with a card of its own: a spine on the shelf and a page of its own. */
export type ShelfCard = Exclude<ShelvedGame, FormatGame>

const isFormat = (id: string): id is FormatGame =>
  Object.hasOwn(CARD_OF_FORMAT, id)

/** The card a format id is picked under, or `null` when it is not a format. */
export const cardOfFormat = (id: string): ShelvedGame | null =>
  isFormat(id) ? CARD_OF_FORMAT[id] : null

/** The card a game is picked under: its own, or the game it is a format of. */
export const cardOf = (game: GameKind): GameKind => cardOfFormat(game) ?? game

/** Whether a game is a card of its own rather than a format of another's. */
export const isOwnCard = (game: GameKind): boolean => !isFormat(game)

/** Whether a shelved game is a card of its own, narrowed. */
export const isShelfCard = (game: ShelvedGame): game is ShelfCard =>
  !isFormat(game)

/**
 * The games a host picks from — the home page's cards, the lobby's list, the
 * front doors — in `shelvedGames` order.
 */
export const shelfCards: readonly ShelfCard[] = shelvedGames.filter(isShelfCard)
