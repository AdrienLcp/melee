import { globSync } from 'node:fs'
import { basename, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

import { expect, type Page, type Request, test } from '@playwright/test'

const GAME_ROOT = fileURLToPath(new URL('../apps/game', import.meta.url))

/**
 * Not a journey. A phone has no hover, and the press on the menu is often the
 * first thing a hand does on the page, so the menu's chunk has to be in hand
 * before anybody touches anything: fetched as the page arrives, and read
 * without suspending once it has landed. `React.lazy` suspends even on a
 * landed chunk, and React then holds the panel 300ms behind an empty
 * fallback — the first open a player read as "it loads on the first press".
 * Waiting for a first gesture instead left the press that was that gesture
 * paying 1.4s of downloads, and a test that pressed a key first never saw it.
 */

/** The press lands in a click handler, and its render commits before the next frame paints. */
const MOST_FRAMES_TO_DRAW = 2

/**
 * Firefox and WebKit may paint a frame or two before React's commit gets its
 * turn; a suspended menu takes some eighteen, and is still caught.
 */
const MOST_FRAMES_ELSEWHERE = 4

/** Playwright's own `networkidle` window. */
const QUIET_MS = 500

/**
 * Resolves once the menu's chunk has been asked for and nothing has been in
 * flight for `QUIET_MS` since. `networkidle` alone is not that: a cold dev
 * server on a loaded runner spends longer than its window rendering the
 * front door, so it settled before the mount had even asked for the chunk,
 * and the press then fetched the whole menu.
 */
const menuChunkLanded = (page: Page): Promise<void> =>
  new Promise((resolve) => {
    const inFlight = new Set<Request>()
    let isMenuAskedFor = false
    let quiet: ReturnType<typeof setTimeout> | undefined

    const settle = (): void => {
      clearTimeout(quiet)

      if (isMenuAskedFor && inFlight.size === 0) {
        quiet = setTimeout(resolve, QUIET_MS)
      }
    }

    const finish = (request: Request): void => {
      inFlight.delete(request)
      settle()
    }

    page.on('request', (request) => {
      isMenuAskedFor ||= request.url().includes('app-menu-leaflet')
      inFlight.add(request)
      settle()
    })
    page.on('requestfinished', finish)
    page.on('requestfailed', finish)
  })

test('[e2e] the menu opens on the frame after its first press, fetching nothing', async ({
  browserName,
  page
}) => {
  const mostFramesToDraw =
    browserName === 'chromium' ? MOST_FRAMES_TO_DRAW : MOST_FRAMES_ELSEWHERE
  const landed = menuChunkLanded(page)
  await page.goto('/en')
  await landed

  // Read off the page's own clock: Firefox tells Playwright of a request late
  // on a busy runner, and modules in hand before the press came after it.
  const { fetched, framesToDraw } = await page.evaluate(async (mostFrames) => {
    const nextFrame = () =>
      new Promise((resolve) => requestAnimationFrame(resolve))

    // The buffer stops at 250 entries, which a dev page fills on its own.
    performance.clearResourceTimings()
    const pressedAt = performance.now()
    document.querySelector<HTMLElement>('.app-menu .trigger')?.click()

    // The open menu fetches the wall's page a moment later, on purpose: only
    // what was fetched before it drew counts.
    const modulesSincePress = () =>
      performance
        .getEntriesByType('resource')
        .filter(
          ({ name, startTime }) =>
            startTime >= pressedAt &&
            /\.(?:css|js|sass|tsx?)(?:\?|$)/.test(name)
        )
        .map(({ name }) => name)

    for (let frame = 1; frame <= mostFrames * 10; frame += 1) {
      await nextFrame()

      if (document.querySelector('.app-menu-leaflet') !== null) {
        return { fetched: modulesSincePress(), framesToDraw: frame }
      }
    }

    return {
      fetched: modulesSincePress(),
      framesToDraw: Number.POSITIVE_INFINITY
    }
  }, mostFramesToDraw)

  await expect(page.getByRole('dialog')).toBeVisible()
  expect(framesToDraw).toBeLessThanOrEqual(mostFramesToDraw)
  expect(fetched).toEqual([])
})

/** Longer than a fold takes to close, so one drawn open is caught on its way. */
const FRAMES_OF_A_FOLD = 40

test('[e2e] the menu opens with its folds already closed', async ({ page }) => {
  const landed = menuChunkLanded(page)
  await page.goto('/en')
  await landed

  const { folds, tallest } = await page.evaluate(async (frames) => {
    document.querySelector<HTMLElement>('.app-menu .trigger')?.click()
    let folds = 0
    let tallest = 0

    for (let frame = 0; frame < frames; frame += 1) {
      await new Promise((resolve) => requestAnimationFrame(resolve))

      const panels = document.querySelectorAll<HTMLElement>(
        '.app-menu-leaflet .disclosure > .panel'
      )
      folds = Math.max(folds, panels.length)

      for (const panel of panels) {
        tallest = Math.max(tallest, panel.offsetHeight)
      }
    }

    return { folds, tallest }
  }, FRAMES_OF_A_FOLD)

  expect(folds).toBeGreaterThan(0)
  expect(tallest).toBe(0)
})

/** The seat's rows, its exits and its preferences, with the pawn picker still folded away undrawn. */
const MOST_ELEMENTS_IN_A_SEATED_MENU = 200

test('[e2e] a seated player opens the menu again without drawing what it folds away', async ({
  page,
  request
}) => {
  const { code } = await (await request.post('/api/rooms', { data: {} })).json()
  await page.addInitScript(() => {
    localStorage.setItem('melee:volume', '0')
    localStorage.setItem('melee:nickname', 'Menu probe')
  })
  await page.goto(`/play/${code}`)

  const trigger = page.locator('.app-menu .trigger')
  await trigger.click()
  await expect(page.locator('.app-menu-leaflet .menu-pawn')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toBeHidden()

  await trigger.click()
  await expect(page.locator('.app-menu-leaflet .menu-pawn')).toBeVisible()
  const elementCount = await page
    .locator('.app-menu-leaflet')
    .evaluate((menu) => menu.querySelectorAll('*').length)

  expect(elementCount).toBeLessThan(MOST_ELEMENTS_IN_A_SEATED_MENU)
})

/**
 * Every stylesheet the app owns, partials aside — they reach the page only
 * through the sheets that `@use` them. A room's screens load theirs with their
 * route, so reading the front door's `document.styleSheets` left every rule
 * of the console, the player and the wall unchecked.
 */
const STYLESHEETS = globSync('src/**/*.{sass,css}', {
  cwd: GAME_ROOT
})
  .filter((path) => !basename(path).startsWith('_'))
  .map((path) => path.split(sep).join('/'))

test('[e2e] no rule keyed on the root reaches past it through :has()', async ({
  browserName,
  page
}) => {
  test.skip(
    browserName !== 'chromium',
    'It reads the stylesheets, the same in every browser.'
  )
  await page.goto('/en')

  // Chromium answers a `:root:has(…) .descendant` rule by restyling the whole
  // document on every change anywhere in it: the menu's corner was written so
  // and every open of it restyled a console five times over. Sass writes a
  // list of them as `:is(:root:has(…), :root:has(…))`, so that is read too.
  const { offenders, sheetCount } = await page.evaluate(async (paths) => {
    // Imported as a page imports them: the modules the warm-up compiled.
    // `?direct` is another module to the dev server, compiled on the spot.
    await Promise.all(paths.map((path) => import(`/${path}`)))

    const ROOT_HAS = /^\s*(?:(?::is|:where)\(\s*)?(?::root|html):has\(/

    const afterRootHas = (selector: string): string | null => {
      const match = ROOT_HAS.exec(selector)

      if (match === null) {
        return null
      }

      let depth = match[0].split('(').length - 1
      let index = match[0].length

      while (index < selector.length && depth > 0) {
        depth += selector[index] === '(' ? 1 : selector[index] === ')' ? -1 : 0
        index += 1
      }

      return selector.slice(index).trimEnd()
    }

    const hasTopLevelCombinator = (rest: string): boolean => {
      let depth = 0

      for (const character of rest) {
        depth += character === '(' ? 1 : character === ')' ? -1 : 0

        if (depth === 0 && /[\s>~+]/.test(character)) {
          return true
        }
      }

      return false
    }

    const splitTopLevel = (list: string): string[] => {
      const parts: string[] = []
      let depth = 0
      let start = 0

      for (const [index, character] of [...list].entries()) {
        depth += character === '(' ? 1 : character === ')' ? -1 : 0

        if (character === ',' && depth === 0) {
          parts.push(list.slice(start, index))
          start = index + 1
        }
      }

      return [...parts, list.slice(start)]
    }

    const found: string[] = []

    const visit = (path: string, rules: CSSRuleList): void => {
      for (const rule of rules) {
        if (rule instanceof CSSStyleRule) {
          for (const selector of splitTopLevel(rule.selectorText)) {
            const rest = afterRootHas(selector)

            if (rest !== null && hasTopLevelCombinator(rest)) {
              found.push(`${path}: ${selector.trim()}`)
            }
          }
        }

        if ('cssRules' in rule && rule.cssRules instanceof CSSRuleList) {
          visit(path, rule.cssRules)
        }
      }
    }

    const sheets = [...document.styleSheets].map((sheet) => ({
      path:
        sheet.ownerNode instanceof HTMLElement
          ? sheet.ownerNode.dataset.viteDevId
          : undefined,
      rules: sheet.cssRules
    }))

    for (const { path, rules } of sheets) {
      visit(path ?? 'the front door', rules)
    }

    return {
      offenders: found,
      sheetCount: sheets.filter(({ path }) => path !== undefined).length
    }
  }, STYLESHEETS)

  expect(STYLESHEETS.length).toBeGreaterThan(100)
  expect(sheetCount).toBeGreaterThanOrEqual(STYLESHEETS.length)
  expect(offenders).toEqual([])
})
