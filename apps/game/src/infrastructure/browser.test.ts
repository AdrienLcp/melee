import { afterEach, describe, expect, it, vi } from 'vite-plus/test'

import { replaceScreen, watchViewTransitions } from './browser'

const startTransitionRejectedWith = (reason: DOMException): ViewTransition => {
  vi.stubGlobal('document', {
    startViewTransition: () => ({
      finished: Promise.resolve(),
      ready: Promise.reject(reason)
    })
  })
  watchViewTransitions()

  return document.startViewTransition()
}

describe('watchViewTransitions', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('[view-transition] says a transition the browser skipped in the words React takes for one', async () => {
    const { ready } = startTransitionRejectedWith(
      new DOMException(
        'Transition was aborted because of invalid state. Document hidden',
        'InvalidStateError'
      )
    )

    await expect(ready).rejects.toMatchObject({
      message: 'Transition was aborted because of invalid state',
      name: 'InvalidStateError'
    })
  })

  it('[view-transition] leaves any other rejection as the browser wrote it', async () => {
    const reason = new DOMException('Transition was skipped', 'AbortError')

    await expect(startTransitionRejectedWith(reason).ready).rejects.toBe(reason)
  })
})

describe('replaceScreen', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('[view-transition] replaces the screen at once on a browser whose transitions take no type', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: false }))
    vi.stubGlobal('ViewTransition', class {})
    vi.stubGlobal('document', {
      startViewTransition: () => {
        throw new TypeError("parameter 1 is not of type 'Function'.")
      }
    })
    const update = vi.fn<() => void>()

    replaceScreen(update)

    expect(update).toHaveBeenCalledOnce()
  })
})
