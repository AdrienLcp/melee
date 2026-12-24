import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { setTimeout as wait } from 'node:timers/promises'

import { type Browser, type Page, chromium } from '@playwright/test'

import { hostConsole, playerScreen } from '../../e2e/support/locators.ts'
import { exitWithError, printStep } from './shell.ts'

const HELP = `table-across-deploy — what a deploy does to a table in play.

Opens a blind test on <origin> (a console on a desk, two players on phones,
every screen muted), keeps it playing on its own, and records on each screen
every socket drop, how long the reconnecting notice showed, the clip's
play/pause and the round as the server described it on either side of the
drop. Start a deploy of <origin> while it runs; it stops after --minutes,
or --after minutes past the build change /api/health shows, then prints one
line per drop and screen and one per screen, and writes the films and the raw
log to --out.

Usage:
  node scripts/operations/table-across-deploy.ts <https://origin> [options]

Options:
  --minutes <n>   How long to keep the table playing (default 8).
  --after <n>     Stop this many minutes after the origin changed build (default 5).
  --out <dir>     Where the films and log.json go (default: a folder under the
                  system temp directory, printed at the end).
  --headed        Show the browsers.
  --help          This text; runs nothing.

Prerequisites: pnpm install (Playwright's Chromium: pnpm exec playwright install chromium).
Writes nothing to the origin but the room it plays. On staging it spends some
hundreds of the Worker requests production plays on: run it there only when
Adrien asks (docs/browser-driving.md, "Local, never staging"). Exit 0 when it recorded,
1 when the table could not be opened.

Example — a staging deploy measured:
  node scripts/operations/table-across-deploy.ts https://staging.melee.adrienlcp.com 
  gh workflow run deploy-production.yaml -f environment=staging -f commit=<sha>`

const SCOPE = 'table-across-deploy'

const nowMs = () => Math.round(performance.timeOrigin + performance.now())

const argv = process.argv.slice(2)

if (argv.includes('--help') || argv.includes('-h')) {
  console.info(HELP)
  process.exit(0)
}

const origin = argv[0]

if (origin === undefined || !origin.startsWith('http')) {
  exitWithError(
    SCOPE,
    'usage: table-across-deploy.ts <https://origin> [--minutes n] [--after n] [--out dir]'
  )
}

const optionOf = (name: string): string | undefined => {
  const at = argv.indexOf(name)

  return at === -1 ? undefined : argv[at + 1]
}

const minutes = Number(optionOf('--minutes') ?? 8)
const afterMs = Number(optionOf('--after') ?? 5) * 60_000
const outDir =
  optionOf('--out') ??
  join(
    process.env.TEMP ?? process.env.TMPDIR ?? '.',
    `melee-deploy-${crypto.randomUUID().slice(0, 8)}`
  )

mkdirSync(outDir, { recursive: true })

/**
 * Runs in every page before its scripts: the volume at zero, and a record of
 * the socket, the notice and the clip on the page's own clock (`Date.now`).
 */
const instrument = () => {
  localStorage.setItem('melee:volume', '0')

  type Entry = { at: number; kind: string; detail?: unknown }
  const log: Entry[] = []
  Object.assign(window, { __deployLog: log })
  const note = (kind: string, detail?: unknown) => {
    log.push({
      at: Math.round(performance.timeOrigin + performance.now()),
      detail,
      kind
    })
  }

  const NativeSocket = window.WebSocket
  window.WebSocket = class extends NativeSocket {
    constructor(url: string | URL, protocols?: string | string[]) {
      super(url, protocols)
      note('socket-open-start')
      this.addEventListener('open', () => note('socket-open'))
      this.addEventListener('close', (event) =>
        note('socket-close', { code: event.code, reason: event.reason })
      )
      this.addEventListener('message', (event) => {
        if (typeof event.data !== 'string') return
        try {
          const message = JSON.parse(event.data)
          if (message.type === 'time.pong') return
          const view = message.view ?? message.room
          note('message', {
            type: message.type,
            code: message.code,
            protocolVersion: message.protocolVersion,
            phase: view?.phase,
            round: view?.round
              ? {
                  id: view.round.id,
                  isPaused: view.round.isPaused,
                  clip: view.round.clip ?? null,
                  deadlines: Object.fromEntries(
                    Object.entries(view.round).filter(
                      ([key, value]) =>
                        typeof value === 'number' && /At$|Ms$/.test(key)
                    )
                  )
                }
              : null
          })
        } catch {
          note('message-unparsed')
        }
      })
    }
  }

  for (const method of ['play', 'pause']) {
    const original: unknown = Reflect.get(HTMLMediaElement.prototype, method)
    Reflect.set(
      HTMLMediaElement.prototype,
      method,
      function (this: HTMLMediaElement) {
        note(`media-${method}`, {
          src: this.src.slice(0, 60),
          time: this.currentTime
        })
        return typeof original === 'function'
          ? Reflect.apply(original, this, [])
          : undefined
      }
    )
  }

  let noticeShown = false
  setInterval(() => {
    const shown =
      document.querySelector('.reconnecting-notice[data-shown]') !== null
    if (shown !== noticeShown) {
      noticeShown = shown
      note(shown ? 'notice-shown' : 'notice-hidden')
    }
  }, 50)

  window.addEventListener('beforeunload', () => {
    note('unload')
    sessionStorage.setItem('__deployLog', JSON.stringify(log))
  })
  const carried = sessionStorage.getItem('__deployLog')
  if (carried !== null) {
    const kept: unknown = JSON.parse(carried)
    if (Array.isArray(kept)) log.unshift(...kept)
    sessionStorage.removeItem('__deployLog')
    note('reloaded')
  }
}

type Screen = { name: string; page: Page }

const openScreen = async (
  browser: Browser,
  name: string,
  viewport: { height: number; width: number }
): Promise<Screen> => {
  const context = await browser.newContext({
    locale: 'en-GB',
    recordVideo: { dir: join(outDir, name), size: viewport },
    viewport
  })
  await context.addInitScript(instrument)

  return { name, page: await context.newPage() }
}

const DESK = { height: 800, width: 1280 }
const PHONE = { height: 844, width: 390 }

const browser = await chromium.launch({
  args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'],
  headless: !argv.includes('--headed')
})

const host = await openScreen(browser, 'console', DESK)
const players = [
  await openScreen(browser, 'player-1', PHONE),
  await openScreen(browser, 'player-2', PHONE)
]

let joinUrl = ''

try {
  await host.page.goto(`${origin}/host/new?games=blindtest`)
  await host.page.waitForURL(/\/host\/[A-Z0-9]{4}$/)

  joinUrl = await hostConsole(host.page).joinUrl.innerText()

  for (const [index, player] of players.entries()) {
    await player.page.goto(
      joinUrl.startsWith('http') ? joinUrl : `https://${joinUrl}`
    )
    await playerScreen(player.page).nickname.fill(`Probe ${index + 1}`)
    await playerScreen(player.page).sayName.click()
  }

  await hostConsole(host.page).startGame.click()
  printStep(SCOPE, `table ${joinUrl} playing; deploy ${origin} now`)
} catch (error) {
  await browser.close()
  exitWithError(SCOPE, `could not open the table: ${String(error)}`)
}

const screens = [host, ...players]

const pressIfThere = async (page: Page, name: RegExp) => {
  const button = page.getByRole('button', { name }).first()
  if (await button.isEnabled({ timeout: 200 }).catch(() => false)) {
    await button.click({ timeout: 1000 }).catch(() => undefined)
  }
}

const buildOf = async (): Promise<string | null> =>
  fetch(`${origin}/api/health`)
    .then((response) => response.json())
    .then(
      (health: unknown) => {
        const build: unknown =
          typeof health === 'object' && health !== null
            ? Reflect.get(health, 'build')
            : null
        return typeof build === 'string' ? build : null
      },
      () => null
    )

const firstBuild = await buildOf()
let deployedAt: number | null = null
let lateArrivals = 0
/** Half a minute in, and past Cloudflare's default five-minute code-update delay. */
const LATE_ARRIVALS_MS = [30_000, 330_000]
const builds: { at: number; build: string | null }[] = [
  { at: nowMs(), build: firstBuild }
]

/** Each read is one of the account's daily Worker requests. */
const HEALTH_EVERY_MS = 5000
let healthReadAt = nowMs()

const endAt = nowMs() + minutes * 60_000

while (nowMs() < endAt) {
  await pressIfThere(host.page, /^(Next round|Play again)$/)
  for (const player of players) {
    await pressIfThere(player.page, /^Four choices /)
    const tile = player.page.locator('.answer-tile:enabled').first()
    if (await tile.isVisible({ timeout: 200 }).catch(() => false)) {
      await tile.click({ timeout: 1000 }).catch(() => undefined)
    }
    await pressIfThere(player.page, /^(I’m ready|Ready)$/)
  }
  const isHealthDue = nowMs() - healthReadAt >= HEALTH_EVERY_MS
  if (isHealthDue) healthReadAt = nowMs()
  const build = isHealthDue ? await buildOf() : (builds.at(-1)?.build ?? null)
  if (build !== builds.at(-1)?.build) {
    builds.push({ at: nowMs(), build })
    printStep(SCOPE, `the origin now serves ${build}`)
  }
  if (deployedAt === null && build !== firstBuild && build !== null) {
    deployedAt = nowMs()
  }
  // Screens arriving after the deploy load the new page against the room as
  // it may still run: what a late guest scanning the code meets, inside the
  // objects' code-update delay and past it. Seated as a guest, no name asked.
  const lateDue = LATE_ARRIVALS_MS.filter(
    (delay) => deployedAt !== null && nowMs() - deployedAt >= delay
  ).length
  while (deployedAt !== null && lateArrivals < lateDue) {
    lateArrivals += 1
    const late = await openScreen(browser, `late-${lateArrivals}`, PHONE)
    screens.push(late)
    players.push(late)
    await late.page
      .goto(joinUrl.startsWith('http') ? joinUrl : `https://${joinUrl}`)
      .catch(() => undefined)
  }
  if (deployedAt !== null && nowMs() - deployedAt > afterMs) {
    break
  }
  await wait(1000)
}

type Entry = { at: number; detail?: Record<string, unknown>; kind: string }

const logs: Record<string, Entry[]> = {}

for (const screen of screens) {
  logs[screen.name] = await screen.page
    .evaluate((): Entry[] => Reflect.get(window, '__deployLog') ?? [])
    .catch(() => [])
}

await browser.close()
writeFileSync(
  join(outDir, 'log.json'),
  JSON.stringify({ builds, logs }, null, 2)
)
console.info(JSON.stringify({ builds }))

/** One line per drop: how long the socket was gone, the notice shown, and what the round became. */
for (const [name, log] of Object.entries(logs)) {
  log.forEach((entry, index) => {
    if (entry.kind !== 'socket-close') return
    const before = log
      .slice(0, index)
      .findLast(
        (item) =>
          item.kind === 'message' && item.detail?.type === 'room.updated'
      )
    const reopened = log
      .slice(index)
      .find((item) => item.kind === 'socket-open')
    const after = log
      .slice(index)
      .find(
        (item) =>
          item.kind === 'message' && item.detail?.type === 'room.updated'
      )
    const shown = log.slice(index).find((item) => item.kind === 'notice-shown')
    const hidden = log
      .slice(index)
      .find((item) => item.kind === 'notice-hidden')
    const reloaded = log.slice(index).some((item) => item.kind === 'reloaded')
    console.info(
      JSON.stringify({
        after: after?.detail,
        before: before?.detail,
        closed: entry.detail,
        gapMs: reopened === undefined ? null : reopened.at - entry.at,
        noticeMs: shown === undefined ? 0 : (hidden?.at ?? shown.at) - shown.at,
        reloaded,
        screen: name
      })
    )
  })
}

/** One line per screen: what it went through, the whole run. */
for (const [name, log] of Object.entries(logs)) {
  const count = (kind: string) =>
    log.filter((entry) => entry.kind === kind).length
  let noticeMs = 0
  let shownAt: number | null = null
  for (const entry of log) {
    if (entry.kind === 'notice-shown') shownAt = entry.at
    if (entry.kind === 'notice-hidden' && shownAt !== null) {
      noticeMs += entry.at - shownAt
      shownAt = null
    }
  }
  console.info(
    JSON.stringify({
      closes: count('socket-close'),
      serverProtocols: [
        ...new Set(
          log.flatMap((entry) =>
            entry.detail?.type === 'welcome'
              ? [entry.detail.protocolVersion]
              : []
          )
        )
      ],
      errors: log.flatMap((entry) =>
        entry.detail?.type === 'error' ? [String(entry.detail.code)] : []
      ),
      lastPhase: log.findLast((entry) => entry.kind === 'message')?.detail
        ?.phase,
      noticeMs,
      reloads: count('reloaded'),
      screen: name
    })
  )
}

printStep(SCOPE, `films and log.json in ${outDir}`)
