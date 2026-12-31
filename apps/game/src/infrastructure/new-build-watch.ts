import { fetchOnlineBuild } from '@/infrastructure/api/melee-api'
import {
  holdsUnsentWork,
  onEverySignOfUse,
  onReturnToForeground,
  runningBuild,
  servedPath
} from '@/infrastructure/browser'
import { nowMs } from '@/infrastructure/clock'
import { localeOfPath } from '@/infrastructure/router/navigation'
import { reloadOntoNewBuild } from '@/infrastructure/stale-build'

const CHECK_EVERY_MS = 10 * 60_000

/** Nobody is reading or pressing any more: a reload is then seen by no one. */
const UNUSED_AFTER_MS = 60_000

/**
 * Moves a page left open onto the build a deploy put online, which nothing
 * else tells it: `stale-build.ts` only heals a page that broke. Asked every
 * ten minutes and as the page comes back in front of somebody.
 *
 * Only on the pages that name a language. A room, its pairing and the compose
 * page hold what a reload would interrupt or lose; a room's screens have the
 * protocol version to say when they must reload.
 */
export const watchForNewBuild = (): void => {
  const running = runningBuild()

  // `pnpm dev` serves pages no build wrote.
  if (running === null) {
    return
  }

  let lastUsedAt = nowMs()
  let asking = new AbortController()

  const canReloadUnseen = (): boolean =>
    nowMs() - lastUsedAt >= UNUSED_AFTER_MS &&
    localeOfPath(servedPath()) !== null &&
    !holdsUnsentWork()

  const check = async (): Promise<void> => {
    if (!canReloadUnseen()) {
      return
    }

    asking.abort()
    asking = new AbortController()
    const online = await fetchOnlineBuild({ signal: asking.signal })

    // Asked again: the page may have been taken up while the answer came.
    if (
      online.status === 'success' &&
      online.data !== running &&
      canReloadUnseen()
    ) {
      reloadOntoNewBuild()
    }
  }

  const checkLater = (): void => {
    setTimeout(() => {
      void check().then(checkLater)
    }, CHECK_EVERY_MS)
  }

  onEverySignOfUse(() => {
    lastUsedAt = nowMs()
  })
  onReturnToForeground(() => {
    void check()
  })
  checkLater()
}
