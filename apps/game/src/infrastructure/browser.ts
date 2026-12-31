import { Result } from '@adrienlcp/result'

import { allowTranslation, forbidTranslation } from '@/helpers/page-translation'
import { usableLocaleTags } from '@/helpers/usable-locale-tags'
import { BUILD_META } from '@/infrastructure/api/build-file'

/**
 * The socket shares the page's origin: in dev the Vite proxy forwards `/ws` to
 * the server, in production the same host serves both. That is what lets the
 * QR code encode `location.origin` and keeps CORS out of the picture.
 */
export const socketOrigin = (): string =>
  `${location.protocol === 'https:' ? 'wss:' : 'ws:'}//${location.host}`

/** Most-preferred first, as BCP-47 tags — `['fr-FR', 'fr', 'en-US']`. */
export const preferredLocales = (): readonly string[] =>
  usableLocaleTags(navigator.languages)

/**
 * The path the document was served at, which is where the language it is
 * written in is named. Read here rather than through the router because the
 * attribute on `<html>` has to be right before the router exists.
 */
export const servedPath = (): string => location.pathname

/**
 * Closes the page to a browser's translator, or hands it back. The shell is
 * served closed and a prerendered document open, but a room is also reached
 * from the shelf with no document loaded, and left for it the same way — so
 * the page being drawn says which, whatever document it was served in.
 */
export const setPageTranslatable = (isTranslatable: boolean): void => {
  if (isTranslatable) {
    allowTranslation(document)
  } else {
    forbidTranslation(document)
  }
}

export { canShareLinks, reloadPage, shareLink } from '@adrienlcp/browser'

/**
 * Fetches again, past the browser's own cache, every module this page asked
 * for ahead: a damaged copy cached for good is what each reload would read
 * again.
 */
export const refetchAskedModules = (): void => {
  for (const link of document.querySelectorAll<HTMLLinkElement>(
    'link[rel="modulepreload"]'
  )) {
    fetch(link.href, { cache: 'reload' }).catch(() => undefined)
  }
}

/** What an error report says about the screen it happened on; the agent is the caller's to boil down. */
export const describeScreen = (): {
  devicePixelRatio: number
  path: string
  userAgent: string
  viewport: { height: number; width: number }
} => ({
  devicePixelRatio: window.devicePixelRatio || 1,
  path: location.pathname,
  userAgent: navigator.userAgent,
  viewport: { height: window.innerHeight, width: window.innerWidth }
})

/** A script of another origin — the audience tracker — says only this, and nothing to act on. */
const OPAQUE_SCRIPT_ERROR = 'Script error.'

/** What no handler caught: a throw outside React, and a promise nobody awaited. */
export const onUnhandledFaults = ({
  onError,
  onRejection
}: {
  onError: (error: unknown) => void
  onRejection: (reason: unknown) => void
}): void => {
  window.addEventListener('error', (event) => {
    if (event.error == null && event.message === OPAQUE_SCRIPT_ERROR) {
      return
    }

    onError(event.error ?? event.message)
  })
  window.addEventListener('unhandledrejection', (event) => {
    onRejection(event.reason)
  })
}

/** The thumb landing, and the server's answer to it one round trip later. */
export type BuzzMoment = 'lost' | 'press' | 'won'

/**
 * Written as a set because what tells a thumb which of these it is holding is
 * the contrast between them, never the length of any one: an acknowledging
 * tick, one firm thud at three times its length for the floor, and two shorter
 * knocks for a refusal — a shape no single pulse can be mistaken for, on a
 * motor this coarse.
 */
const BUZZ_PATTERNS: Record<BuzzMoment, VibratePattern> = {
  lost: [45, 65, 45],
  press: 30,
  won: 100
}

/**
 * Absent on iOS Safari, and silently so. Nothing may be built on top of it —
 * it confirms a buzz that the screen already confirmed.
 */
export const buzzFeedback = (moment: BuzzMoment): void => {
  navigator.vibrate?.(BUZZ_PATTERNS[moment])
}

/** A round about to run out under a thumb still in it, and running out. */
export type ClockMoment = 'closing' | 'timeUp'

/**
 * Apart from the buzz's set on purpose: a light double tap reads as a warning
 * rather than an answer, and one long hold as the end of something.
 */
const CLOCK_PATTERNS: Record<ClockMoment, VibratePattern> = {
  closing: [20, 90, 20],
  timeUp: 250
}

/** Absent on iOS Safari like `buzzFeedback`, and the screen says it all too. */
export const clockFeedback = (moment: ClockMoment): void => {
  navigator.vibrate?.(CLOCK_PATTERNS[moment])
}

/**
 * The browser sends Global Privacy Control: the visitor refused measurement
 * once, for every site. Not in TypeScript's DOM types yet.
 */
export const sendsGlobalPrivacyControl = (): boolean =>
  'globalPrivacyControl' in navigator && navigator.globalPrivacyControl === true

/** Opened as an installed app rather than in a browser tab. */
/** A program drives this browser — a test run, a crawler — rather than a person. */
export const isDrivenByProgram = (): boolean => navigator.webdriver

export const isStandaloneDisplay = (): boolean =>
  matchMedia('(display-mode: standalone)').matches ||
  navigator.standalone === true

/**
 * iPhone and iPad install from the Share menu and never fire an install
 * prompt. iPadOS reports itself as a Mac, so a touch screen is what tells.
 */
export const isAppleMobile = (): boolean =>
  /iPhone|iPad|iPod/.test(navigator.userAgent) ||
  (navigator.userAgent.includes('Macintosh') && navigator.maxTouchPoints > 1)

/**
 * Safari on an iPhone keeps fullscreen for a video and refuses it to a page,
 * and an installed app already fills the screen it was given, so the press
 * would change nothing either way. A page the press itself made fullscreen
 * matches `display-mode: fullscreen` too, and must still be offered the way out.
 */
export const canGoFullscreen = (): boolean =>
  isFullscreen() ||
  (document.fullscreenEnabled === true &&
    !isStandaloneDisplay() &&
    !matchMedia('(display-mode: fullscreen)').matches)

export const isFullscreen = (): boolean => document.fullscreenElement !== null

/**
 * The page coming back in front of somebody — shown again, restored from the
 * back-forward cache, or back on a network. A phone suspends a page it hides,
 * so each is a moment its connections may have died without a word.
 */
export const onReturnToForeground = (listener: () => void): (() => void) => {
  const onVisibilityChange = (): void => {
    if (document.visibilityState === 'visible') {
      listener()
    }
  }

  document.addEventListener('visibilitychange', onVisibilityChange)
  window.addEventListener('pageshow', listener)
  window.addEventListener('online', listener)

  return () => {
    document.removeEventListener('visibilitychange', onVisibilityChange)
    window.removeEventListener('pageshow', listener)
    window.removeEventListener('online', listener)
  }
}

/**
 * Whether somebody has pressed something in this document — on an earlier
 * page of the app too, since moving between them keeps the document. Chromium
 * then lets a sound start outside a press; Safari still asks for one.
 */
export const hasPageBeenPressed = (): boolean =>
  navigator.userActivation?.hasBeenActive === true

/**
 * Every press anywhere on the page, heard while it is still a gesture: the
 * events a browser counts as one, a tap ending, a click starting and a key.
 */
export const onEveryPress = (listener: () => void): (() => void) => {
  const onPointerDown = (event: PointerEvent): void => {
    if (event.pointerType === 'mouse') {
      listener()
    }
  }
  const onPointerUp = (event: PointerEvent): void => {
    if (event.pointerType !== 'mouse') {
      listener()
    }
  }

  document.addEventListener('pointerdown', onPointerDown, { capture: true })
  document.addEventListener('pointerup', onPointerUp, { capture: true })
  document.addEventListener('keydown', listener, { capture: true })

  return () => {
    document.removeEventListener('pointerdown', onPointerDown, {
      capture: true
    })
    document.removeEventListener('pointerup', onPointerUp, { capture: true })
    document.removeEventListener('keydown', listener, { capture: true })
  }
}

/** Every press, and a scroll: somebody is at the page. */
export const onEverySignOfUse = (listener: () => void): void => {
  onEveryPress(listener)
  document.addEventListener('scroll', listener, {
    capture: true,
    passive: true
  })
}

/** Whether a reload would close something open over the page, or lose what is typed. */
export const holdsUnsentWork = (): boolean =>
  document.querySelector('[role="dialog"], [role="alertdialog"]') !== null ||
  [
    ...document.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(
      'input:read-write, textarea:read-write'
    )
  ].some(({ value }) => value !== '')

/** The build this page was written by, or `null` when none wrote it. */
export const runningBuild = (): string | null =>
  document.querySelector<HTMLMetaElement>(`meta[name="${BUILD_META}"]`)
    ?.content ?? null

/** Leaving by Escape or the browser's own control is announced here too. */
export const onFullscreenChange = (listener: () => void): (() => void) => {
  document.addEventListener('fullscreenchange', listener)

  return () => {
    document.removeEventListener('fullscreenchange', listener)
  }
}

export const toggleFullscreen = async (): Promise<void> => {
  if (isFullscreen()) {
    await document.exitFullscreen()

    return
  }

  await document.documentElement.requestFullscreen()
}

/** What the screen shows of the page, in CSS pixels at the page's own zoom. */
export type ShownViewport = {
  /** The height shown, which an on-screen keyboard or the browser's bars take from. */
  heightPx: number
  /**
   * How far down the layout viewport the shown band sits. An engine that lays
   * its keyboard over the page pans the band down to bring the field above
   * it, and leaves it there; zero while pinch-zoomed, where panning is the
   * reader's own.
   */
  offsetTopPx: number
}

/**
 * When the visual viewport is read again after each of its events. WebKit
 * reads its pan as 0 inside the event and true some 50ms later with no event
 * to say so (bug 237851), and an engine pans again once the page has moved
 * under the field: a value read once, on the event, can be the last one
 * heard while the screen shows somewhere else.
 */
const VIEWPORT_REREAD_DELAYS_MS = [60, 180, 500] as const

/**
 * Calls `listener` now and again whenever an on-screen keyboard, the browser's
 * bars or a pan change what the screen shows — and again a little after each
 * change, until the engine has settled (`VIEWPORT_REREAD_DELAYS_MS`). Safari
 * on iOS and the WebView a messaging app opens a link in leave the layout
 * viewport whole under their keyboard, so `dvh` never shrinks there and only
 * the visual viewport says what is left, and where. Times its scale, so a
 * pinch-zoom is not read as a keyboard.
 */
export const onShownViewportChange = (
  listener: (shown: ShownViewport) => void
): (() => void) => {
  const viewport = window.visualViewport

  if (viewport === null) {
    return () => {}
  }

  const publish = () => {
    const isZoomed = Math.abs(viewport.scale - 1) > 0.01

    listener({
      heightPx: viewport.height * viewport.scale,
      offsetTopPx: isZoomed ? 0 : viewport.offsetTop
    })
  }

  let rereads: ReturnType<typeof setTimeout>[] = []
  const stopRereading = () => {
    for (const reread of rereads) {
      clearTimeout(reread)
    }
  }
  const publishUntilSettled = () => {
    publish()
    stopRereading()
    rereads = VIEWPORT_REREAD_DELAYS_MS.map((delayMs) =>
      setTimeout(publish, delayMs)
    )
  }

  publish()
  viewport.addEventListener('resize', publishUntilSettled)
  viewport.addEventListener('scroll', publishUntilSettled)

  return () => {
    stopRereading()
    viewport.removeEventListener('resize', publishUntilSettled)
    viewport.removeEventListener('scroll', publishUntilSettled)
  }
}

/** The device's own screen, in CSS pixels, whatever the window or a keyboard leaves of it. */
export const deviceScreen = (): { height: number; width: number } => ({
  height: window.screen.height,
  width: window.screen.width
})

/** Whether a finger can press this screen, a touch laptop's included. */
export const isTouchScreen = (): boolean => navigator.maxTouchPoints > 0

/**
 * A phone folded or unfolded: the page moves to the other screen, at its size.
 * Said again a little after each resize, which WebKit fires while the screen
 * still reads its old size.
 */
export const onDeviceScreenChange = (listener: () => void): (() => void) => {
  let rereads: ReturnType<typeof setTimeout>[] = []
  const stopRereading = () => {
    for (const reread of rereads) {
      clearTimeout(reread)
    }
  }
  const onResize = () => {
    listener()
    stopRereading()
    rereads = VIEWPORT_REREAD_DELAYS_MS.map((delayMs) =>
      setTimeout(listener, delayMs)
    )
  }

  window.addEventListener('resize', onResize)

  return () => {
    stopRereading()
    window.removeEventListener('resize', onResize)
  }
}

/** The layout viewport's width, scrollbar included, as a script in the head reads it too. */
export const viewportWidth = (): number => window.innerWidth

export const prefersReducedMotion = (): boolean =>
  matchMedia('(prefers-reduced-motion: reduce)').matches

/** Whether an animation may end on `height: auto`, under `interpolate-size: allow-keywords`. */
export const interpolatesToAuto = (): boolean =>
  CSS.supports('interpolate-size', 'allow-keywords')

/**
 * Whether `animate()` takes this easing. A curve a stylesheet drops in silence
 * throws a `TypeError` from the Web Animations API: Safari before 17.2 has no
 * `linear()`, and a console on Safari 16 crashed on every row that travelled.
 */
export const playsEasing = (easing: string): boolean =>
  CSS.supports('animation-timing-function', easing)

let viewTransitionsRunning = 0

const viewTransitionsEndedListeners = new Set<() => void>()

const markViewTransitionEnded = (): void => {
  viewTransitionsRunning -= 1

  if (viewTransitionsRunning === 0) {
    for (const listener of viewTransitionsEndedListeners) {
      listener()
    }

    viewTransitionsEndedListeners.clear()
  }
}

/** Whether a view transition is playing, which `afterViewTransitions` waits out. */
export const isViewTransitionPlaying = (): boolean => viewTransitionsRunning > 0

/**
 * Calls `listener` once no view transition is playing, at once if none is,
 * and answers how to stop waiting. A piece a transition carries, taken out of
 * the page mid-flight, makes the browser drop the whole transition, so what
 * would replace one waits here.
 */
export const afterViewTransitions = (listener: () => void): (() => void) => {
  if (viewTransitionsRunning === 0) {
    listener()

    return () => undefined
  }

  viewTransitionsEndedListeners.add(listener)

  return () => {
    viewTransitionsEndedListeners.delete(listener)
  }
}

/**
 * React lets a transition the browser skipped go by when its message is this
 * one whole. Chromium now writes the reason after it — `. Document hidden` —
 * and React reports each as a fault the page never had.
 */
const SKIPPED_TRANSITION_MESSAGE =
  'Transition was aborted because of invalid state'

const inReactsWords = (reason: unknown): unknown =>
  reason instanceof DOMException && reason.name === 'InvalidStateError'
    ? new DOMException(SKIPPED_TRANSITION_MESSAGE, reason.name)
    : reason

/**
 * Wraps every view transition the page starts, React's included, for two
 * jobs. The browser skips a transition — and rejects its `ready` — when the
 * tab is hidden, or when the viewport changes before the new screen is
 * captured, an address bar retracting as a page is left: the page lands either
 * way, so the rejection is said as the skip it is and never left unhandled.
 * And it counts the transitions still playing, which `replaceScreen` reads so
 * as not to skip one.
 */
export const watchViewTransitions = (): void => {
  if (typeof document.startViewTransition !== 'function') {
    return
  }

  const start = document.startViewTransition.bind(document)

  document.startViewTransition = (update) => {
    const transition = start(update)
    const ready = transition.ready.catch((reason: unknown) => {
      throw inReactsWords(reason)
    })
    ready.catch(() => undefined)
    Object.defineProperty(transition, 'ready', { value: ready })
    viewTransitionsRunning += 1
    transition.finished.then(markViewTransitionEnded, markViewTransitionEnded)

    return transition
  }
}

/**
 * Whether `startViewTransition` takes a type beside its update. Chromium 111
 * to 124 takes the update alone and throws on the object, and the update then
 * never runs: a player's screen stayed on the round before.
 */
const playsTypedTransitions = (): boolean =>
  typeof document.startViewTransition === 'function' &&
  typeof ViewTransition === 'function' &&
  'types' in ViewTransition.prototype

const LAYOUT_MOVED_EVENT = 'melee:layout-moved'

const LAYOUT_MOVE_ATTRIBUTE = 'data-layout-move'

let layoutMovesRunning = 0

/** A layout move a stylesheet plays apart from the others, as a view transition type. */
export type LayoutMoveType = 'board-relaid'

const markLayoutMoveEnded = (): void => {
  layoutMovesRunning -= 1

  if (layoutMovesRunning === 0) {
    document.documentElement.removeAttribute(LAYOUT_MOVE_ATTRIBUTE)
  }
}

/**
 * Plays a change of layout as one move from the old screen to the new, where
 * the browser can and the visitor has not asked for less motion. `update` must
 * reach the DOM before it returns, so a React state change goes in `flushSync`.
 *
 * The root carries `data-layout-move` for as long as a move runs, and only
 * then do the panel, the stage and the board take a transition name of their
 * own: on a page change they stay in the page's picture, which the page being
 * left fades over, rather than each fading in on the browser's default.
 *
 * `type` names what a stylesheet must tell apart from any other move —
 * `board-relaid`, a new length laid under the board, travels each case to its
 * new cell where every other move carries the board as one picture.
 */
export const moveLayout = (update: () => void, type?: LayoutMoveType): void => {
  if (prefersReducedMotion() || !playsTypedTransitions()) {
    update()

    return
  }

  layoutMovesRunning += 1
  document.documentElement.setAttribute(LAYOUT_MOVE_ATTRIBUTE, '')

  const transition = document.startViewTransition({
    types: type === undefined ? [] : [type],
    update: () => {
      update()
      window.dispatchEvent(new Event(LAYOUT_MOVED_EVENT))
    }
  })

  transition.finished.then(markLayoutMoveEnded, markLayoutMoveEnded)
}

const TURN_FROM_PRESS_TYPE = 'turn-from-press'

/**
 * Turns the whole screen over from the piece pressed: the new picture opens
 * as a circle growing from its middle over the old one, which holds still
 * (`turn-from-press` in `globals.sass`). `update` must reach the DOM before
 * it returns.
 */
export const turnFromPress = ({
  pressed,
  update
}: {
  pressed: Element | null
  update: () => void
}): void => {
  if (pressed === null || prefersReducedMotion() || !playsTypedTransitions()) {
    update()

    return
  }

  const { height, left, top, width } = pressed.getBoundingClientRect()
  const root = document.documentElement
  root.style.setProperty('--press-x', `${left + width / 2}px`)
  root.style.setProperty('--press-y', `${top + height / 2}px`)
  document.startViewTransition({ types: [TURN_FROM_PRESS_TYPE], update })
}

/**
 * The view transition type a screen swapped inside a page carries, which
 * stylesheets read to tell it from a page change: the page stays, so nothing
 * a page change holds still for it has to be.
 */
const SCREEN_SWAP_TYPE = 'screen-swap'

/**
 * What a stylesheet must tell apart from any other swap: `seat-asked`, a name
 * typed into the seat form, carries the name and the table's code to where
 * the seat's chrome writes them; `lobby-left` and `lobby-reached`, a table
 * leaving its lobby and back in it, carry the invitation's square and code
 * between the stage and the band a wide screen leaves beside it.
 */
export type ScreenSwapType = 'lobby-left' | 'lobby-reached' | 'seat-asked'

/**
 * Plays one screen replaced by another inside a page the way a page change
 * plays: the screen being left fades over the new one, which lays itself
 * down. Unlike `moveLayout`, nothing takes a transition name of its own, so a
 * piece only the new screen holds arrives with it rather than fading in on
 * the browser's default above the screen being left. `update` must reach the
 * DOM before it returns.
 *
 * A transition already playing — a page being left — is never cut for it:
 * starting another skips the one running, and the update lands inside it.
 */
export const replaceScreen = (
  update: () => void,
  type?: ScreenSwapType
): void => {
  if (
    prefersReducedMotion() ||
    !playsTypedTransitions() ||
    viewTransitionsRunning > 0
  ) {
    update()

    return
  }

  document.startViewTransition({
    types: type === undefined ? [SCREEN_SWAP_TYPE] : [SCREEN_SWAP_TYPE, type],
    update
  })
}

/**
 * The browser holds every `ResizeObserver` back until a transition has
 * captured the new screen, so whatever lays itself out by measuring measures
 * again here, or it is captured at its old size and jumps once the move ends.
 */
export const onLayoutMoved = (listener: () => void): (() => void) => {
  window.addEventListener(LAYOUT_MOVED_EVENT, listener)

  return () => {
    window.removeEventListener(LAYOUT_MOVED_EVENT, listener)
  }
}

/** Hands `text` to the browser as a file to save under `name`. */
export const saveTextFile = ({
  name,
  text
}: {
  name: string
  text: string
}): void => {
  const url = URL.createObjectURL(
    new Blob([text], { type: 'application/json' })
  )
  const link = document.createElement('a')

  link.download = name
  link.href = url
  link.click()
  // Safari drops a download whose URL is revoked in the same task as the click.
  setTimeout(() => {
    URL.revokeObjectURL(url)
  })
}

/** The text of a file the visitor picked; `unreadable` when the browser refuses it. */
export const readFileText = async (
  file: File
): Promise<Result<string, 'unreadable'>> => {
  try {
    return Result.success(await file.text())
  } catch {
    return Result.failure('unreadable')
  }
}

/** The longest an idle task waits on a page that never goes quiet. */
const IDLE_TASK_DEADLINE_MS = 3000

/**
 * Runs `task` once the page has nothing better to do, and returns what cancels
 * it. Safari has no `requestIdleCallback`, and waits the deadline out instead.
 */
export const onceIdle = (task: () => void): (() => void) => {
  if (typeof requestIdleCallback === 'function') {
    const handle = requestIdleCallback(task, { timeout: IDLE_TASK_DEADLINE_MS })

    return () => {
      cancelIdleCallback(handle)
    }
  }

  const handle = setTimeout(task, IDLE_TASK_DEADLINE_MS)

  return () => {
    clearTimeout(handle)
  }
}

type ScreenDetail = Record<string, string | number | boolean | null>

/** One thing the screen went through, in the words of `bugReportEventTypes`. */
export type ScreenChange = {
  detail: ScreenDetail
  type:
    | 'focus-in'
    | 'focus-out'
    | 'orientation'
    | 'viewport-resize'
    | 'viewport-scroll'
    | 'visibility'
    | 'window-resize'
}

const ELEMENT_CLASS_MAX = 80
const ELEMENT_DATA_MAX = 200

/** Two decimals: a visual viewport reports fractions of a pixel, and the rest is noise. */
const roundedPx = (value: number): number => Math.round(value * 100) / 100

/** The visual viewport this moment, to two decimals; `null` where the browser has none. */
export const visualViewportNow = (): {
  height: number
  offsetLeft: number
  offsetTop: number
  scale: number
  width: number
} | null => {
  const viewport = window.visualViewport

  return viewport === null
    ? null
    : {
        height: roundedPx(viewport.height),
        offsetLeft: roundedPx(viewport.offsetLeft),
        offsetTop: roundedPx(viewport.offsetTop),
        scale: roundedPx(viewport.scale),
        width: roundedPx(viewport.width)
      }
}

/**
 * Which element took or lost the focus, by what the code gave it — its tag,
 * role, type, name, class and `data-*` attributes — and never by its value
 * or its text, which is what somebody typed or read.
 */
const describeElement = (target: EventTarget | null): ScreenDetail => {
  if (!(target instanceof Element)) {
    return { tag: null }
  }

  const data = Object.entries(
    target instanceof HTMLElement ? target.dataset : {}
  )
    .map(([name, value]) => `${name}=${value ?? ''}`)
    .join(';')

  return {
    class: target.getAttribute('class')?.slice(0, ELEMENT_CLASS_MAX) ?? null,
    data: data.slice(0, ELEMENT_DATA_MAX) || null,
    inputMode: target.getAttribute('inputmode'),
    name: target.getAttribute('name'),
    role: target.getAttribute('role'),
    tag: target.tagName.toLowerCase(),
    type: target.getAttribute('type')
  }
}

/**
 * Everything that moves the page under a person — the keyboard opening and
 * panning the visual viewport, a rotation, the focus going to a field, the
 * tab going to the background — from the first script on, for the report
 * somebody may send once it has broken. Passive and capturing, so no
 * handler of the page can hide one from it.
 */
export const onScreenChanges = (
  listener: (change: ScreenChange) => void
): void => {
  const options = { capture: true, passive: true }
  const viewport = window.visualViewport
  const visualDetail = (): ScreenDetail => ({
    ...visualViewportNow(),
    innerHeight: window.innerHeight
  })

  viewport?.addEventListener('resize', () => {
    listener({ detail: visualDetail(), type: 'viewport-resize' })
  })
  viewport?.addEventListener('scroll', () => {
    listener({ detail: visualDetail(), type: 'viewport-scroll' })
  })
  window.addEventListener('resize', () => {
    listener({
      detail: {
        clientHeight: document.documentElement.clientHeight,
        height: window.innerHeight,
        width: window.innerWidth
      },
      type: 'window-resize'
    })
  })
  screen.orientation?.addEventListener('change', () => {
    listener({
      detail: {
        angle: screen.orientation.angle,
        type: screen.orientation.type
      },
      type: 'orientation'
    })
  })
  document.addEventListener(
    'focusin',
    (event) => {
      listener({ detail: describeElement(event.target), type: 'focus-in' })
    },
    options
  )
  document.addEventListener(
    'focusout',
    (event) => {
      listener({ detail: describeElement(event.target), type: 'focus-out' })
    },
    options
  )
  document.addEventListener('visibilitychange', () => {
    listener({
      detail: { state: document.visibilityState },
      type: 'visibility'
    })
  })
}

type KeyboardLayoutSource = {
  getLayoutMap: () => Promise<ReadonlyMap<string, string>>
}

const isKeyboardLayoutSource = (
  value: unknown
): value is KeyboardLayoutSource =>
  typeof value === 'object' &&
  value !== null &&
  'getLayoutMap' in value &&
  typeof value.getLayoutMap === 'function'

/**
 * What each physical key prints on this device's own layout, by
 * `KeyboardEvent.code` — `KeyQ` reads `a` on a French keyboard. Empty where
 * the browser cannot say (only Chromium can), and the caller falls back on
 * the code's own letter.
 */
export const keyLabelsOf = async (
  codes: readonly string[]
): Promise<ReadonlyMap<string, string>> => {
  const source: unknown = Reflect.get(navigator, 'keyboard')

  if (!isKeyboardLayoutSource(source)) {
    return new Map()
  }

  const layout = await source
    .getLayoutMap()
    .catch((): ReadonlyMap<string, string> => new Map())

  return new Map(
    codes.flatMap((code) => {
      const label = layout.get(code)

      return label === undefined ? [] : [[code, label] as const]
    })
  )
}

/**
 * A key going down anywhere on the page, by its physical place and its
 * printed character, held keys repeating left out. Ignored while a field has
 * the focus, so a seat typing elsewhere never plays by accident.
 */
export const onPhysicalKeyDown = (
  listener: (press: { code: string; key: string }) => void
): (() => void) => {
  const handle = (event: KeyboardEvent): void => {
    const target = event.target

    if (
      event.repeat ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey ||
      (target instanceof HTMLElement &&
        (target.isContentEditable ||
          target instanceof HTMLInputElement ||
          target instanceof HTMLTextAreaElement))
    ) {
      return
    }

    listener({ code: event.code, key: event.key })
  }

  window.addEventListener('keydown', handle)

  return () => {
    window.removeEventListener('keydown', handle)
  }
}
