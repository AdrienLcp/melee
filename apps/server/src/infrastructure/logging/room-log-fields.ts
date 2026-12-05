import type { Room, Round } from '@/domain/room/room'

type RoomLogFields = {
  code: string
  game: string | null
  phase: string
  /** With `roundIndex`, on every line written while the room holds a round: from its countdown to the end of its reveal. */
  roundId?: string
  roundIndex?: number
}

/**
 * What every log line about a room carries, so Workers Logs can filter on a
 * game or a phase, and one evening reads as one thread: its code, then each
 * round's id.
 */
export const roomLogFields = (room: Room): RoomLogFields => ({
  code: room.code,
  game: room.settings.game?.kind ?? null,
  phase: room.phase,
  ...(room.round === null
    ? {}
    : { roundId: room.round.id, roundIndex: room.round.index })
})

/**
 * What a round was dealt, as an id or a number — its bank's words go beside
 * it as `dealtLabel`, when it came from a bank. Nothing for a game whose
 * content carries neither.
 */
export const dealtLogFields = (
  content: Round['content']
): Record<string, number | string> => {
  switch (content.kind) {
    case 'blindtest':
      return { contentId: content.track.id }
    case 'quiz':
      return { contentId: content.question.id }
    case 'innerclock':
      return { targetSeconds: content.targetSeconds }
    case 'reflex':
      return { flipDelayMs: content.flipDelayMs }
    case 'rush':
      return { burst: content.burst }
    case 'puzzles':
      return {
        puzzle: content.puzzle,
        shortest: content.boards
          .map((dealt) => dealt?.shortest ?? '-')
          .join('/')
      }
    default:
      return {}
  }
}

/**
 * The settings a round was dealt under, the ones that narrow its bank: what
 * lets a log say why the same theme came back.
 */
export const dealtSettingsLogFields = (
  game: Room['settings']['game']
): Record<string, string | null> => ({
  ...(game !== null && 'difficulty' in game
    ? { difficulty: game.difficulty }
    : {}),
  ...(game !== null && 'homeCountry' in game
    ? { homeCountry: game.homeCountry }
    : {}),
  ...(game !== null && 'language' in game ? { language: game.language } : {})
})
