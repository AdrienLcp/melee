/**
 * What the browser raises on `window` when a `ResizeObserver` callback resized
 * something already measured that frame: Chromium, Firefox and WebKit say the
 * first, an older Chromium the second. The measurement is delivered a frame
 * later and nothing breaks, so it belongs in a report's trail, never in a
 * report of its own.
 */
const RESIZE_LOOP_NOTICE =
  /^(Uncaught )?ResizeObserver loop (completed with undelivered notifications|limit exceeded)/

/**
 * What a view transition is rejected with when the browser skips it — the
 * page hidden, or the viewport resized before the new screen was captured.
 * The update still lands. React swallows these by their exact wording, and
 * Chromium 157 added a sentence to the last (_… invalid state. Viewport size
 * changed_), so React hands it to `reportError` and it reaches `window`.
 */
const SKIPPED_TRANSITION_NOTICE =
  /^(Transition was aborted because of invalid state|Skipping view transition|View transition was skipped)/

const isSkippedTransition = (error: unknown): boolean =>
  typeof error === 'object' &&
  error !== null &&
  Reflect.get(error, 'name') === 'InvalidStateError' &&
  SKIPPED_TRANSITION_NOTICE.test(String(Reflect.get(error, 'message')))

/**
 * Says whether a `window` `error` is a browser notice rather than a fault. A
 * resize loop arrives as a bare message with no `Error` behind it: an `Error`
 * that happens to say the same words was thrown by somebody, and is reported.
 * A skipped view transition arrives as the browser's own `InvalidStateError`.
 */
export const isBrowserNotice = (error: unknown): boolean =>
  (typeof error === 'string' && RESIZE_LOOP_NOTICE.test(error)) ||
  isSkippedTransition(error)
