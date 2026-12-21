import { beforeEach, describe, expect, it, vi } from 'vite-plus/test'

import { reloadPage } from '@/infrastructure/browser'

import { reloadOnUnreadableView } from './stale-build'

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
