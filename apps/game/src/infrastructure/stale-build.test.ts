import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'

import { reloadPage } from '@/infrastructure/browser'

import { reloadOnStaleBuild, reloadOnUnreadableView } from './stale-build'

vi.mock('@/infrastructure/browser', () => ({ reloadPage: vi.fn() }))
vi.mock('@/infrastructure/storage/stale-build-storage', () => ({
  readStaleBuildReloadAt: () => null,
  writeStaleBuildReloadAt: () => undefined
}))

describe('reloadOnUnreadableView', () => {
  beforeEach(() => {
    vi.mocked(reloadPage).mockClear()
  })

  it('[stale-build] reloads onto the new build on a view this build cannot read', () => {
    reloadOnUnreadableView(
      JSON.stringify({ type: 'room.updated', view: { shape: 'newer' } })
    )

    expect(reloadPage).toHaveBeenCalledOnce()
  })

  it('[stale-build] leaves the page alone on any other frame it cannot read', () => {
    reloadOnUnreadableView(JSON.stringify({ type: 'wall.testSound' }))
    reloadOnUnreadableView('not json')

    expect(reloadPage).not.toHaveBeenCalled()
  })
})

describe('reloadOnStaleBuild', () => {
  const page = new EventTarget()
  const loseAModule = (): void => {
    page.dispatchEvent(new Event('vite:preloadError', { cancelable: true }))
  }

  beforeEach(() => {
    vi.useFakeTimers()
    vi.stubGlobal('window', page)
    vi.mocked(reloadPage).mockClear()
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('[stale-build] reloads on a lost module, unless the page is being left', () => {
    reloadOnStaleBuild()

    page.dispatchEvent(new Event('beforeunload'))
    loseAModule()
    expect(reloadPage).not.toHaveBeenCalled()

    // The navigation never landed: a module lost later is a stale build again.
    vi.advanceTimersByTime(60_000)
    loseAModule()
    expect(reloadPage).toHaveBeenCalledOnce()
  })
})
