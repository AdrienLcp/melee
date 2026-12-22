import type {
  HostRoomView,
  HostRoundContent,
  WallRoomView,
  WallRoundContent
} from '@melee/protocol/room'

/**
 * The wall's view in the shape the room's stage draws: the host's, with every
 * secret in the state the host's own view already has for "not held" — a
 * `null` track, a `null` question, no key noted. The stage then needs no second
 * reading of the round, and has nothing on the wall to leak because the wall
 * was never sent it.
 */
export const asRoomScreenView = ({
  isSpeaker: _isSpeaker,
  wallCount: _wallCount,
  wallNumber: _wallNumber,
  ...view
}: WallRoomView): HostRoomView => ({
  ...view,
  challengeHand: [],
  currentContent:
    view.currentContent === null ? null : withheld(view.currentContent),
  deckSummaries: [],
  furthestCase: 0,
  lineUpPlayed: [],
  playedContentIds: [],
  remainingPoolSize: 0,
  silentClip: null,
  soundCheck: null,
  wallCount: 1,
  walls: [],
  youId: null
})

const withheld = (content: WallRoundContent): HostRoundContent => {
  switch (content.kind) {
    case 'blindtest': {
      return { ...content, track: null }
    }

    case 'matchsticks': {
      return { ...content, solutions: null }
    }

    case 'quiz': {
      return { ...content, question: null }
    }

    case 'slate': {
      return { ...content, keys: content.filledCounts.map(() => null) }
    }

    case 'blacksquare': {
      return { ...content, grid: null }
    }

    case 'timeline': {
      return { ...content, datedEvents: null }
    }

    case 'petitbac': {
      return { ...content, canCancelStop: false }
    }

    case 'atlas': {
      return { ...content, answer: null }
    }

    case 'estimate': {
      return { ...content, value: null }
    }

    case 'scale': {
      return { ...content, ratio: null }
    }

    case 'higherlower': {
      return { ...content, valuedPairs: null }
    }

    case 'mysteryword': {
      return { ...content, word: null }
    }

    case 'longestword': {
      return { ...content, bestLength: null, bestWords: null }
    }

    case 'makenumber': {
      return { ...content, solution: null }
    }

    case 'fiveclues': {
      return { ...content, answer: null }
    }

    default: {
      return content
    }
  }
}
