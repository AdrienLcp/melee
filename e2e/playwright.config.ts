import { mkdtempSync, realpathSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { defineConfig, devices } from '@playwright/test'

import { E2E_PORTS } from './support/worktree-ports.ts'

/**
 * Its own ports, never the dev stack's: an end-to-end run must not borrow a
 * server someone left running against the real catalogue, and it must not take
 * the ports of one they are still using — nor another worktree's run.
 */
const APP_PORT = E2E_PORTS.app
const SERVER_PORT = E2E_PORTS.server
const CATALOGUE_PORT = E2E_PORTS.catalogue

// `127.0.0.1`, not `localhost`: the Worker is bound to IPv4 only, and the
// readiness probe resolves `localhost` to `::1` first and never falls back.
const APP_URL = `http://127.0.0.1:${APP_PORT}`
const CATALOGUE_URL = `http://127.0.0.1:${CATALOGUE_PORT}`
const SERVER_URL = `http://127.0.0.1:${SERVER_PORT}`

// Spelled out in full: Windows hands `tmpdir()` out as an 8.3 short path, and
// under one every rate limiter throws inside miniflare, so the readiness
// probe — a counted room lookup — answers 500 until the run times out.
const WORKER_STATE = realpathSync.native(
  mkdtempSync(join(tmpdir(), 'melee-e2e-'))
)

const LAYOUT_SPECS = 'choice-fits.spec.ts'

// The room plays a clip at a stored volume defaulting to 80%, and a run
// started headed would play it out loud. Muted at the process rather than
// through the store, so no journey can forget — WebKit alone has no such
// switch, and is handed the stored volume instead.
const BROWSERS = {
  chromium: {
    ...devices['Desktop Chrome'],
    launchOptions: { args: ['--mute-audio'] }
  },
  firefox: {
    ...devices['Desktop Firefox'],
    launchOptions: { firefoxUserPrefs: { 'media.volume_scale': '0.0' } }
  },
  webkit: {
    ...devices['Desktop Safari'],
    // Two on a Mac's screen, one on the runner's: the same page as the others.
    deviceScaleFactor: 1,
    storageState: {
      cookies: [],
      origins: [
        {
          localStorage: [{ name: 'melee:volume', value: '0' }],
          origin: APP_URL
        }
      ]
    }
  }
}

const isBrowserName = (name: string): name is keyof typeof BROWSERS =>
  Object.hasOwn(BROWSERS, name)

/**
 * What the app does, whichever engine draws it, and what Chromium's own
 * scheduling costs: played once. The other engines are for what they lay out
 * and draw, with `full-game` to play one whole room in each.
 */
const CHROMIUM_ONLY_SPECS = [
  'dead-socket.spec.ts',
  'everyone-answers.spec.ts',
  'menu-opens.spec.ts'
]

/** One engine a run: CI gives each a set of shards of its own. */
const browserName = process.env.MELEE_E2E_BROWSER ?? 'chromium'

if (!isBrowserName(browserName)) {
  throw new Error(
    `MELEE_E2E_BROWSER is "${browserName}": chromium, firefox or webkit`
  )
}

const BROWSER = {
  ...BROWSERS[browserName],
  // Pinned: the locators read accessible names, and those are translated.
  locale: 'en-US'
}

export default defineConfig({
  expect: { timeout: 10_000 },
  forbidOnly: Boolean(process.env.CI),
  // Lets `--shard` split a spec by test rather than by file: CI spreads
  // `choice-fits` over several runners, and over every worker of each.
  fullyParallel: true,
  // Runs once the three servers answer: the app's modules are compiled before
  // the first test asks for them.
  globalSetup: './support/warm-app.ts',
  // Explicit, or a run started from the repository root drops `test-results/`
  // there rather than beside the specs — which is the one thing moving this
  // config into `e2e/` was for.
  outputDir: './test-results',
  // Journeys first: workers take tests in project order, and listed second
  // they waited for every layout test before starting, one at a time.
  projects: [
    {
      name: 'journeys',
      testIgnore: [
        LAYOUT_SPECS,
        ...(browserName === 'chromium' ? [] : CHROMIUM_ONLY_SPECS)
      ],
      use: BROWSER,
      // One server process holds every room, and one journey asserts that a
      // given code is held by nobody. Two of them at once could invent exactly
      // that code. CI runs them in parallel by `--shard` instead, each shard
      // with servers of its own.
      workers: 1
    },
    {
      // Answers its socket in the page and never opens a room on the server,
      // so its tests share nothing but the dev server their pages load from,
      // and take every worker the machine has.
      name: 'layouts',
      testMatch: LAYOUT_SPECS,
      use: BROWSER
    }
  ],
  reporter: 'list',
  testDir: '.',
  timeout: 60_000,
  use: { baseURL: APP_URL, trace: 'retain-on-failure' },
  webServer: [
    {
      command: 'pnpm exec tsx support/deezer-stub.ts',
      reuseExistingServer: false,
      url: `${CATALOGUE_URL}/chart/0/tracks`
    },
    {
      // The Worker under the Workers runtime, so every journey crosses the
      // Durable Object the deployed room lives in. A state directory of the
      // run's own, or a room from the last run would still hold its code.
      command: [
        `pnpm --filter @melee/server migrate:local --persist-to ${WORKER_STATE}`,
        'pnpm --filter @melee/server exec cf dev --mode e2e'
      ].join(' && '),
      env: {
        DEEZER_API_URL: CATALOGUE_URL,
        WORKER_PORT: String(SERVER_PORT),
        WORKER_STATE
      },
      // `cf dev` runs the server in a process group of its own, which it stops
      // on a signal alone: killed outright, it leaves the server alive and
      // the run waiting on it for good. Windows kills the whole tree instead.
      gracefulShutdown: { signal: 'SIGTERM', timeout: 10_000 },
      reuseExistingServer: false,
      timeout: 120_000,
      // Any room code answers `{ exists: false }`, which is all a probe needs.
      url: `${SERVER_URL}/api/rooms/AAAA`
    },
    {
      command: 'pnpm --filter @melee/game dev',
      env: {
        VITE_DEV_PORT: String(APP_PORT),
        VITE_SERVER_ORIGIN: SERVER_URL
      },
      reuseExistingServer: false,
      timeout: 120_000,
      url: APP_URL
    }
  ],
  // Two at most on a developer's machine: every worker drives a browser
  // against the same three local servers, and on a loaded machine four of
  // them starved those servers into resets no code had caused. CI spreads the
  // suite over shards of its own and keeps Playwright's default.
  workers: process.env.CI ? undefined : 2
})
