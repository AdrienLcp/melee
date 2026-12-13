import type { GameSettings } from '@melee/protocol/game'
import type { RoomSettings } from '@melee/protocol/room'

/** What stands in the table's row for whatever the host typed. */
export const TYPED_TEXT_WITHHELD = '…'

const entryWithoutTypedText = (entry: GameSettings): GameSettings => {
  switch (entry.kind) {
    case 'blindtest':
      switch (entry.source.kind) {
        case 'playlist':
          return {
            ...entry,
            source: { kind: 'playlist', playlistId: TYPED_TEXT_WITHHELD }
          }
        case 'search':
          return {
            ...entry,
            source: { kind: 'search', query: TYPED_TEXT_WITHHELD }
          }
        default:
          return entry
      }
    case 'petitbac':
      return {
        ...entry,
        categories:
          entry.categories?.map((category) =>
            category.kind === 'own'
              ? { kind: 'own', label: TYPED_TEXT_WITHHELD }
              : category
          ) ?? null
      }
    default:
      return entry
  }
}

/**
 * A room's settings as its row in `tables` keeps them: every choice the host
 * made, and none of the words they typed — a line-up's name, a playlist, a
 * search, a category of their own — which the row never holds.
 */
export const settingsWithoutTypedText = (
  settings: RoomSettings
): RoomSettings => ({
  ...settings,
  game: settings.game === null ? null : entryWithoutTypedText(settings.game),
  lineUp: settings.lineUp.map(entryWithoutTypedText),
  lineUpName: null
})
