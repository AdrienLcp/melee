import { writeSilhouetteDrawings } from './silhouette-drawings'
import { exitOnHelp } from './usage'

exitOnHelp(
  'Usage: pnpm --filter @melee/server silhouettes:drawings\n\nCopies the hand-drawn silhouettes. Run it after drawing one in\nscripts/silhouette-drawings/.\nWrites apps/game/public/silhouettes/.'
)

/**
 * Copies the hand-drawn silhouettes — landmarks, characters, animals — from
 * `scripts/silhouette-drawings/` to `apps/game/public/silhouettes/`. Run it
 * with `pnpm --filter @melee/server silhouettes:drawings` after drawing one.
 */
console.info(`${await writeSilhouetteDrawings()} silhouette drawings copied`)
