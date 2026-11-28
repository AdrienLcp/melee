import { writeSilhouetteDrawings } from './silhouette-drawings'

/**
 * Copies the hand-drawn silhouettes — landmarks, characters, animals — from
 * `scripts/silhouette-drawings/` to `apps/game/public/silhouettes/`. Run it
 * with `pnpm --filter @melee/server silhouettes:drawings` after drawing one.
 */
console.info(`${await writeSilhouetteDrawings()} silhouette drawings copied`)
