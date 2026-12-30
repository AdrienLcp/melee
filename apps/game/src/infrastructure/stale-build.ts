import { z } from 'zod'

import { decodeMessage } from '@melee/protocol/codec'

import { refetchAskedModules, reloadPage } from '@/infrastructure/browser'
import { nowMs } from '@/infrastructure/clock'
import {
  readStaleBuildReload,
  writeStaleBuildReload
} from '@/infrastructure/storage/stale-build-storage'

/** Long enough to cover a reload and the first try of its socket. */
const JUST_RELOADED_MS = 10_000

/**
 * How long each reload in a row waits after a lost module. For the first
 * minute of a deploy the page can come from the new build and its chunks still
 * answer 404: reports on 23 December, forty seconds after one. A reload at
 * once meets the same 404, and past the last wait the failure is left to
 * surface. A module lost again after the first reload is fetched anew during
 * the wait, past the browser's cache: on 25 December one phone of twelve lost
 * the map at every reload for forty minutes, from a build a day old.
 */
const LOST_MODULE_WAITS_MS: readonly number[] = [0, 5_000, 10_000, 20_000]

/** What is refused again after a reload is not healed by another one. */
const ONE_RELOAD_MS: readonly number[] = [0]

/** A reload older than this, wait included, is another deploy's. */
const RELOADS_IN_A_ROW_MS = 60_000

const NEVER_SETTLES: Promise<never> = new Promise(() => undefined)

const lastReloadAtBoot = readStaleBuildReload()

/**
 * This page is the one a stale-build reload just fetched: the screen says it
 * is updating, not connecting, until its socket first opens — the blink a
 * deploy changing the protocol costs reads as what it is rather than a fault.
 */
export const isBootedOntoNewBuild =
  lastReloadAtBoot !== null && nowMs() - lastReloadAtBoot.at < JUST_RELOADED_MS

let isReloadingOntoNewBuild = false

/** How long after a page starts to leave a module failing is put down to the leaving. */
const LEAVING_WINDOW_MS = 10_000

let leftAt: number | null = null

let hasLostAModuleLeaving = false

const isLeaving = (): boolean =>
  leftAt !== null && nowMs() - leftAt < LEAVING_WINDOW_MS

const isGoingAway = (): boolean => isReloadingOntoNewBuild || isLeaving()

/**
 * Reloads onto the deployed build, the nth reload in a row after the nth of
 * `waitsMs`, until they run out: that is what stops a build genuinely broken
 * from reloading forever. Returns whether a reload is on its way.
 */
export const reloadOntoNewBuild = (waitsMs = ONE_RELOAD_MS): boolean => {
  if (isReloadingOntoNewBuild) {
    return true
  }

  const last = readStaleBuildReload()
  const reloadsInARow =
    last !== null && nowMs() - last.at < RELOADS_IN_A_ROW_MS ? last.count : 0
  const wait = waitsMs[reloadsInARow]

  if (wait === undefined) {
    return false
  }

  const reload = (): void => {
    writeStaleBuildReload({ at: nowMs(), count: reloadsInARow + 1 })
    reloadPage()
  }

  isReloadingOntoNewBuild = true

  if (wait === 0) {
    reload()
  } else {
    refetchAskedModules()
    setTimeout(reload, wait)
  }

  return true
}

const viewFrameSchema = z.object({ type: z.enum(['room.updated', 'welcome']) })

/**
 * A view this screen's schemas refuse came from a newer build: a deploy
 * hands a live room to the new code without closing its sockets, so the
 * `hello` that would have said `protocol_version_mismatch` is never sent
 * again, and a screen dropping every view it cannot read sat frozen on the
 * last one it could. Reloading fetches the build that reads it, and the seat
 * comes back with the session.
 */
export const reloadOnUnreadableView = (raw: string): void => {
  if (decodeMessage(viewFrameSchema, raw).status === 'success') {
    reloadOntoNewBuild()
  }
}

/**
 * A deploy removes the previous build's chunks, so a tab opened before it fails
 * on the first lazy route or stylesheet it had not loaded yet — a page with no
 * style and no icons. Reloading fetches the document naming the new chunks.
 *
 * Seen on a tab left in the background across a deploy, which failed on its
 * very first route the moment it was brought back.
 *
 * A page being left is another matter: Firefox fails every module still
 * loading as a navigation begins, and a reload then replaces the navigation —
 * a press on the home's door before the app had loaded came back to the home.
 * Back from the browser's cache, a page that lost a module so is fetched anew.
 */
export const reloadOnStaleBuild = (): void => {
  window.addEventListener('beforeunload', () => {
    leftAt = nowMs()
  })
  window.addEventListener('pageshow', (event) => {
    if (event.persisted && hasLostAModuleLeaving) {
      reloadPage()
    }
  })
  window.addEventListener('vite:preloadError', (event) => {
    if (isLeaving()) {
      hasLostAModuleLeaving = true
      event.preventDefault()
    } else if (reloadOntoNewBuild(LOST_MODULE_WAITS_MS)) {
      event.preventDefault()
    }
  })
}

const EVALUATION_POLL_MS = 50

/** Past this the module is not late but broken, and the failure is left to surface. */
const EVALUATION_WAIT_MS = 3_000

/**
 * Safari before 27 can resolve an `import()` before the module has run, its
 * exports still `undefined`: on 30 December an iPhone on 26.4 called the
 * soundtrack that way and stayed without music.
 */
const isEvaluated = (loaded: unknown): boolean =>
  typeof loaded === 'object' && loaded !== null
    ? !Object.values(loaded).includes(undefined)
    : loaded !== undefined

/**
 * Wraps a lazy import so a stale build, or a page being left, leaves the
 * screen as it is until the next one lands. A prevented `vite:preloadError`
 * resolves the import to `undefined`, and reading the export off it would throw
 * into the error screen, shown for the instant before the reload — a flash of
 * "something went wrong" over a page that was about to heal — or, outside a
 * render, into an unhandled rejection. **Every `import()` in the app goes
 * through here**, or through `lazyModule`: a bare one is that rejection each
 * time Firefox leaves a page that was still loading. A module Safari hands
 * over before it has run is asked for again here until it has: the same module
 * comes back, and a `load` that picks one export reads it anew.
 */
export const holdWhileReloading =
  <Loaded>(load: () => Promise<Loaded>) =>
  async (): Promise<Loaded> => {
    try {
      const deadline = nowMs() + EVALUATION_WAIT_MS
      let loaded = await load()

      while (!isEvaluated(loaded) && !isGoingAway() && nowMs() < deadline) {
        await new Promise((resolve) => setTimeout(resolve, EVALUATION_POLL_MS))
        loaded = await load()
      }

      if (loaded !== undefined || !isGoingAway()) {
        return loaded
      }
    } catch (error) {
      if (!isGoingAway()) {
        throw error
      }
    }

    return await NEVER_SETTLES
  }
