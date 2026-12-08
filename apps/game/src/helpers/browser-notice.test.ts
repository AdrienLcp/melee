import { describe, expect, it } from 'vite-plus/test'

import { isBrowserNotice } from './browser-notice'

describe('browser notice', () => {
  it('[reports] takes the resize loop notice every engine raises for a notice', () => {
    expect([
      isBrowserNotice(
        'ResizeObserver loop completed with undelivered notifications.'
      ),
      isBrowserNotice('ResizeObserver loop limit exceeded'),
      isBrowserNotice(
        'Uncaught ResizeObserver loop completed with undelivered notifications.'
      )
    ]).toEqual([true, true, true])
  })

  it('[reports] keeps reporting an Error that says the same words', () => {
    expect(
      isBrowserNotice(
        new Error(
          'ResizeObserver loop completed with undelivered notifications.'
        )
      )
    ).toBe(false)
  })

  it('[reports] keeps reporting any other bare message', () => {
    expect([
      isBrowserNotice('Script error.'),
      isBrowserNotice('undefined is not a function'),
      isBrowserNotice('A ResizeObserver loop completed elsewhere')
    ]).toEqual([false, false, false])
  })

  it('[reports] takes a view transition the browser skipped', () => {
    const skipped = (message: string): DOMException =>
      new DOMException(message, 'InvalidStateError')

    expect([
      isBrowserNotice(
        skipped(
          'Transition was aborted because of invalid state. Viewport size changed'
        )
      ),
      isBrowserNotice(
        skipped('Skipping view transition because viewport size changed.')
      ),
      isBrowserNotice(
        skipped(
          'View transition was skipped because document visibility state is hidden.'
        )
      )
    ]).toEqual([true, true, true])
  })

  it('[reports] keeps reporting any other invalid state', () => {
    expect([
      isBrowserNotice(
        new DOMException(
          'The object is in an invalid state.',
          'InvalidStateError'
        )
      ),
      isBrowserNotice(
        new DOMException(
          'Transition was aborted because of invalid state',
          'AbortError'
        )
      )
    ]).toEqual([false, false])
  })
})
