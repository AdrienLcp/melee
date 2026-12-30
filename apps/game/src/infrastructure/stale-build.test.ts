import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'

import { refetchAskedModules, reloadPage } from '@/infrastructure/browser'
import { nowMs } from '@/infrastructure/clock'
import type { StaleBuildReload } from '@/infrastructure/storage/stale-build-storage'

vi.mock('@/infrastructure/browser', () => ({
  refetchAskedModules: vi.fn(),
  reloadPage: vi.fn()
}))
vi.mock('@/infrastructure/storage/stale-build-storage', () => ({
  readStaleBuildReload: () => tab.lastReload,
  writeStaleBuildReload: (reload: StaleBuildReload) => {
    tab.lastReload = reload
  }
}))

const tab = vi.hoisted((): { lastReload: StaleBuildReload | null } => ({
  lastReload: null
}))

const page = new EventTarget()

const loseAModule = (): Event => {
  const lost = new Event('vite:preloadError', { cancelable: true })

  page.dispatchEvent(lost)

  return lost
}

/** The app as a page load finds it: what a reload forgets, and what the tab keeps. */
const loadPage = async () => {
  vi.resetModules()

  return await import('./stale-build')
}

beforeEach(() => {
  tab.lastReload = null
  vi.mocked(refetchAskedModules).mockClear()
  vi.mocked(reloadPage).mockClear()
})

describe('reloadOnUnreadableView', () => {
  it('[stale-build] reloads onto the new build on a view this build cannot read', async () => {
    const { reloadOnUnreadableView } = await loadPage()

    reloadOnUnreadableView(
      JSON.stringify({ type: 'room.updated', view: { shape: 'newer' } })
    )

    expect(reloadPage).toHaveBeenCalledOnce()
  })

  it('[stale-build] leaves the page alone on any other frame it cannot read', async () => {
    const { reloadOnUnreadableView } = await loadPage()

    reloadOnUnreadableView(JSON.stringify({ type: 'wall.testSound' }))
    reloadOnUnreadableView('not json')

    expect(reloadPage).not.toHaveBeenCalled()
  })
})

describe('reloadOnStaleBuild', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.stubGlobal('window', page)
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('[stale-build] reloads on a lost module, unless the page is being left', async () => {
    const { reloadOnStaleBuild } = await loadPage()

    reloadOnStaleBuild()

    page.dispatchEvent(new Event('beforeunload'))
    loseAModule()
    expect(reloadPage).not.toHaveBeenCalled()

    // The navigation never landed: a module lost later is a stale build again.
    vi.advanceTimersByTime(60_000)
    loseAModule()
    expect(reloadPage).toHaveBeenCalledOnce()
  })
  it('[stale-build] waits longer before each reload in a row, then lets the failure show', async () => {
    const reloads: number[] = []

    for (let load = 0; load < 5; load += 1) {
      const lastPage = new EventTarget()
      vi.stubGlobal('window', lastPage)
      const { reloadOnStaleBuild } = await loadPage()
      reloadOnStaleBuild()

      const lost = new Event('vite:preloadError', { cancelable: true })
      const lostAt = nowMs()
      vi.mocked(reloadPage).mockImplementationOnce(() => {
        reloads.push(nowMs() - lostAt)
      })
      lastPage.dispatchEvent(lost)
      vi.advanceTimersByTime(20_000)

      expect(lost.defaultPrevented).toBe(load < 4)
      // Every wait but the first reload's, and none once they have run out.
      expect(refetchAskedModules).toHaveBeenCalledTimes(Math.min(load, 3))
    }

    expect(reloads).toEqual([0, 5_000, 10_000, 20_000])
  })

  it('[stale-build] holds an import a page being left resolved to nothing', async () => {
    const { holdWhileReloading, reloadOnStaleBuild } = await loadPage()
    reloadOnStaleBuild()
    const settled = vi.fn()

    page.dispatchEvent(new Event('beforeunload'))
    void holdWhileReloading(async () => undefined)().then(settled, settled)
    await vi.advanceTimersByTimeAsync(0)

    expect(settled).not.toHaveBeenCalled()
  })

  it('[stale-build] waits for a module Safari hands over before it has run', async () => {
    const { holdWhileReloading } = await loadPage()
    const module: { Page: string | undefined } = { Page: undefined }
    const settled = vi.fn()

    // As a route does: the export is read inside the load.
    void holdWhileReloading(async () => ({ Component: module.Page }))().then(
      settled
    )
    await vi.advanceTimersByTimeAsync(200)
    expect(settled).not.toHaveBeenCalled()

    module.Page = 'page'
    await vi.advanceTimersByTimeAsync(50)
    expect(settled).toHaveBeenCalledWith({ Component: 'page' })
  })

  it('[stale-build] hands over a module that never runs, so its failure shows', async () => {
    const { holdWhileReloading } = await loadPage()
    const settled = vi.fn()

    void holdWhileReloading(async () => ({ start: undefined }))().then(settled)
    await vi.advanceTimersByTimeAsync(3_100)

    expect(settled).toHaveBeenCalledOnce()
  })
})
