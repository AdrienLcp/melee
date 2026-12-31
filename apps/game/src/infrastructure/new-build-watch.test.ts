import { Result } from '@adrienlcp/result'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'

import { fetchOnlineBuild } from '@/infrastructure/api/melee-api'
import { watchForNewBuild } from '@/infrastructure/new-build-watch'
import { reloadOntoNewBuild } from '@/infrastructure/stale-build'

const page = vi.hoisted(() => ({
  comesBack: (): void => undefined,
  holdsWork: false,
  isUsed: (): void => undefined,
  path: '/fr',
  running: 'old' as string | null
}))

vi.mock('@/infrastructure/api/melee-api', () => ({ fetchOnlineBuild: vi.fn() }))
vi.mock('@/infrastructure/stale-build', () => ({ reloadOntoNewBuild: vi.fn() }))
vi.mock('@/infrastructure/router/navigation', () => ({
  localeOfPath: (path: string) => (path.startsWith('/fr') ? 'fr' : null)
}))
vi.mock('@/infrastructure/browser', () => ({
  holdsUnsentWork: () => page.holdsWork,
  onEverySignOfUse: (listener: () => void) => {
    page.isUsed = listener
  },
  onReturnToForeground: (listener: () => void) => {
    page.comesBack = listener
  },
  runningBuild: () => page.running,
  servedPath: () => page.path
}))

const TEN_MINUTES = 600_000

beforeEach(() => {
  vi.useFakeTimers()
  vi.clearAllMocks()
  Object.assign(page, { holdsWork: false, path: '/fr', running: 'old' })
  vi.mocked(fetchOnlineBuild).mockResolvedValue(Result.success('new'))
})

afterEach(() => {
  vi.useRealTimers()
})

describe('watchForNewBuild', () => {
  it('[new-build] reloads a page left open once another build is online', async () => {
    watchForNewBuild()
    await vi.advanceTimersByTimeAsync(TEN_MINUTES)

    expect(reloadOntoNewBuild).toHaveBeenCalledOnce()
  })

  it('[new-build] asks as the page comes back, unless it was just used', async () => {
    watchForNewBuild()
    await vi.advanceTimersByTimeAsync(120_000)
    page.isUsed()
    page.comesBack()
    expect(fetchOnlineBuild).not.toHaveBeenCalled()

    await vi.advanceTimersByTimeAsync(60_000)
    page.comesBack()
    await vi.advanceTimersByTimeAsync(0)
    expect(reloadOntoNewBuild).toHaveBeenCalledOnce()
  })

  it('[new-build] keeps asking while the same build is online', async () => {
    vi.mocked(fetchOnlineBuild).mockResolvedValue(Result.success('old'))
    watchForNewBuild()
    await vi.advanceTimersByTimeAsync(3 * TEN_MINUTES)

    expect(fetchOnlineBuild).toHaveBeenCalledTimes(3)
    expect(reloadOntoNewBuild).not.toHaveBeenCalled()
  })

  it.each([
    ['in a room', { path: '/play/ABCD' }],
    ['with something typed or open', { holdsWork: true }],
    ['served by the dev server', { running: null }]
  ])('[new-build] never reloads a page %s', async (_name, state) => {
    Object.assign(page, state)
    watchForNewBuild()
    await vi.advanceTimersByTimeAsync(TEN_MINUTES)

    expect(reloadOntoNewBuild).not.toHaveBeenCalled()
  })

  it('[new-build] leaves a page taken up while the answer came', async () => {
    vi.mocked(fetchOnlineBuild).mockImplementation(async () => {
      page.isUsed()

      return Result.success('new')
    })
    watchForNewBuild()
    await vi.advanceTimersByTimeAsync(TEN_MINUTES)

    expect(fetchOnlineBuild).toHaveBeenCalledOnce()
    expect(reloadOntoNewBuild).not.toHaveBeenCalled()
  })
})
