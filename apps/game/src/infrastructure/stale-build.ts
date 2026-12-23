import { z } from 'zod'

import { decodeMessage } from '@melee/protocol/codec'

import { reloadPage } from '@/infrastructure/browser'
import { nowMs } from '@/infrastructure/clock'
import {
  readStaleBuildReloadAt,
  writeStaleBuildReloadAt
} from '@/infrastructure/storage/stale-build-storage'

/** Long enough to cover a reload, short enough that a later deploy still heals. */
export const STALE_BUILD_RELOAD_COOLDOWN_MS = 10_000

const NEVER_SETTLES: Promise<never> = new Promise(() => undefined)

const lastReloadAtBoot = readStaleBuildReloadAt()

/**
 * This page is the one a stale-build reload just fetched: the screen says it
 * is updating, not connecting, until its socket first opens — the blink a
 * deploy changing the protocol costs reads as what it is rather than a fault.
 */
export const isBootedOntoNewBuild =
  lastReloadAtBoot !== null &&
  nowMs() - lastReloadAtBoot < STALE_BUILD_RELOAD_COOLDOWN_MS

let isReloadingOntoNewBuild = false

/** How long after a page starts to leave a module failing is put down to the leaving. */
const LEAVING_WINDOW_MS = 10_000

let leftAt: number | null = null

let hasLostAModuleLeaving = false

const isLeaving = (): boolean =>
  leftAt !== null && nowMs() - leftAt < LEAVING_WINDOW_MS

/**
 * Reloads onto the deployed build, unless this tab already did inside the
 * cooldown: that is what stops a build genuinely broken from reloading
 * forever, and the second failure inside it is left to surface. Returns
 * whether the reload is on its way.
 */
export const reloadOntoNewBuild = (): boolean => {
  const now = nowMs()
  const lastReloadAt = readStaleBuildReloadAt()

  if (
    lastReloadAt !== null &&
    now - lastReloadAt < STALE_BUILD_RELOAD_COOLDOWN_MS
  ) {
    return false
  }

  isReloadingOntoNewBuild = true
  writeStaleBuildReloadAt(now)
  reloadPage()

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
    } else if (reloadOntoNewBuild()) {
      event.preventDefault()
    }
  })
}

/**
 * Wraps a lazy import so a stale build, or a page being left, leaves the
 * screen as it is until the next one lands. A prevented `vite:preloadError` resolves the import to
 * `undefined`, and reading the export off it would throw into the error screen,
 * shown for the instant before the reload — a flash of "something went wrong"
 * over a page that was about to heal.
 */
export const holdWhileReloading =
  <Loaded>(load: () => Promise<Loaded>) =>
  async (): Promise<Loaded> => {
    try {
      return await load()
    } catch (error) {
      if (isReloadingOntoNewBuild || isLeaving()) {
        return await NEVER_SETTLES
      }

      throw error
    }
  }
