import { bindings, defineConfig, exports, triggers } from 'cf/config'

import { HOSTING } from '../../scripts/operations/hosting.ts'
import * as entrypoint from './src/worker.ts' with { type: 'cf-worker' }

/**
 * `production` is what a build is unless told otherwise, `staging` a Worker of
 * its own, `melee-staging`, whose rooms live in Durable Objects of their own —
 * a test evening never reaches a room on a real table. The other two run on
 * this machine and are never deployed: `development` is `pnpm dev`, `e2e` the
 * journeys and the rollback drill.
 */
const MODES = ['production', 'staging', 'development', 'e2e'] as const

type Mode = (typeof MODES)[number]

const isMode = (mode: string): mode is Mode =>
  MODES.some((known) => known === mode)

/** A variable of the shell, left out of the Worker when the shell holds none. */
const shellText = (name: string) => {
  const value = process.env[name]

  return value === undefined || value === ''
    ? {}
    : { [name]: bindings.text(value) }
}

/** The commit a deploy ships, which the job gives the build: `env.ts` reads both. */
const deployedCommit = () => ({
  ...shellText('GIT_COMMIT'),
  ...shellText('GIT_COMMIT_EPOCH')
})

// The local runtime implements no jurisdiction.
const NO_JURISDICTION = { DURABLE_OBJECT_JURISDICTION: bindings.text('none') }

const variablesOf = (mode: Mode) => {
  switch (mode) {
    case 'production':
      return deployedCommit()
    case 'staging':
      return {
        ...deployedCommit(),
        DEPLOYMENT: bindings.text('staging'),
        INDEXABLE: bindings.text('false'),
        TRIAL_GAMES: bindings.text('true')
      }
    case 'development':
      return {
        ...NO_JURISDICTION,
        // `.dev.vars` holds it: a key declared nowhere never reaches the
        // Worker, and one declared for a deploy is one it cannot do without.
        ADMIN_TOKEN: bindings.secret(),
        TRIAL_GAMES: bindings.text('true'),
        ...shellText('ALLOWED_ORIGINS')
      }
    case 'e2e':
      return { ...NO_JURISDICTION, ...shellText('DEEZER_API_URL') }
  }
}

// `cf workers types` gives no mode.
export default defineConfig(({ mode = 'production' }) => {
  if (!isMode(mode)) {
    throw new Error(`No Worker for mode "${mode}": ${MODES.join(', ')}`)
  }

  const isStaging = mode === 'staging'
  const environment = isStaging ? 'staging' : 'production'

  /**
   * An address's allowance over a minute. `namespace` is production's, an odd
   * number; staging counts apart, in the even one that follows.
   */
  const perMinute = (limit: number, namespace: number) =>
    bindings.rateLimit({
      namespace: String(isStaging ? namespace + 1 : namespace),
      simple: { limit, period: 60 }
    })

  return {
    worker: {
      assets: {
        notFoundHandling: 'none',
        // The last block is every page that names no language
        // (`LOCALE_FREE_PAGES`), which the Worker serves with the `lang` the
        // request asks for. The match is case-sensitive, and a QR code encodes
        // its link in upper case. `/assets/*` stays out: a file the asset
        // server holds is free, and one through the Worker counts against the
        // 100 000 requests a day the account has. `none` above hands whatever
        // the asset server does not hold to the Worker, which answers a lost
        // file 404 and any other address the shell: `single-page-application`
        // answered both with the shell, a lost file's kept a year by
        // `_headers` (`probe.ts` checks it).
        runWorkerFirst: [
          '/',
          '/api/*',
          '/mcp',
          '/ws/*',
          '/robots.txt',
          '/sitemap.xml',
          '/admin',
          '/admin/*',
          '/host',
          '/host/*',
          '/invite',
          '/invite/*',
          '/pair',
          '/pair/*',
          '/PAIR/*',
          '/play',
          '/play/*',
          '/PLAY/*',
          '/wall',
          '/wall/*'
        ]
      },
      compatibilityDate: '2026-12-17',
      // `process.env` is how `env.ts` reads its variables on both runtimes. The
      // module registry every date from 2026-11-17 defaults to takes this
      // bundle's startup from ~100 ms to ~480 ms of the second Cloudflare
      // allows (`docs/refused-ideas.md`), so the legacy one stays.
      compatibilityFlags: ['nodejs_compat', 'legacy_module_registry'],
      // Declared here so a deploy keeps the custom domain attached rather than
      // detaching what was set up outside this file.
      domains: [isStaging ? HOSTING.stagingDomain : HOSTING.productionDomain],
      entrypoint,
      env: {
        ...variablesOf(mode),
        // Sixty admin requests a minute, counted before the key is checked:
        // /admin refreshes its live rooms every ten seconds.
        ADMIN_LIMITER: perMinute(60, 1025),
        ASSETS: bindings.assets(),
        // Per address whatever room a report names, which the sender writes:
        // ten bug reports a minute, apart from the error reports
        // (`REPORT_ADDRESS_LIMITER`), so screens looping on a crash never use
        // up the button.
        BUG_REPORT_ADDRESS_LIMITER: perMinute(10, 1011),
        // Two reports a minute from one address in one room: a report is sent
        // by hand, and the menu itself waits thirty seconds between two.
        BUG_REPORT_LIMITER: perMinute(2, 1007),
        // One mail to the owner for each report sent from the menu
        // (`docs/observability.md`, _Alerts_): Email Routing is on for
        // adrienlcp.com, and the binding sends to that one verified address.
        BUG_REPORT_MAIL: bindings.sendEmail({
          destinationAddress: 'adrienlcp@gmail.com'
        }),
        // Thirty catalogue previews a minute, search and playlist together:
        // each is a Deezer request on a quota every table shares, and a host
        // previews a source by hand.
        CATALOGUE_LIMITER: perMinute(30, 1017),
        // Six hundred clips a minute: a browser asks for one file in several
        // ranges, and a full table with its sound on shares one network.
        CLIP_LIMITER: perMinute(600, 1031),
        // Three hundred covers a minute: a reveal shows one on every screen, so
        // a full table behind one network fits several reveals a minute.
        COVER_LIMITER: perMinute(300, 1027),
        // A hundred and twenty content policy reports a minute: a page breaking
        // the policy reports once a violation, a full table shares one network,
        // and each report is one log line, so a sample is all that is needed.
        CSP_REPORT_LIMITER: perMinute(120, 1029),
        // Sixty assistant calls a minute: a conversation reads a handful of notes.
        MCP_LIMITER: perMinute(60, 1023),
        // Error reports and the live-room list (`docs/observability.md`), one
        // database per environment, created in the `eu` jurisdiction so it runs
        // and stores its rows in the European Union alone
        // (`docs/operations/hosting.md`). Its migrations are applied by the
        // deploy job before the Worker ships, and by `pnpm dev` on the local copy.
        OBSERVABILITY: bindings.d1(HOSTING.databases[environment]),
        // Sixty error reports a minute from one address, whatever room they name.
        REPORT_ADDRESS_LIMITER: perMinute(60, 1009),
        // A room, or a screen in none by its address, keeps twenty reports a
        // minute: one table's screens all hitting one bug is one allowance.
        REPORT_LIMITER: perMinute(20, 1003),
        ROOM_CREATION_LIMITER: perMinute(10, 1001),
        // A hundred and twenty room lookups a minute: a full table of
        // twenty-four opening the invite on one Wi-Fi spends a fifth, and
        // walking the 614 656 codes from one address takes three months.
        ROOM_LOOKUP_LIMITER: perMinute(120, 1013),
        // Three hundred socket upgrades a minute: twenty-six screens of a full
        // room behind one address, reconnecting through a minute of flapping
        // Wi-Fi on the client's backoff, stay under it, and each upgrade wakes
        // a room.
        ROOM_SOCKET_LIMITER: perMinute(300, 1015),
        // Ten sound checks a minute from one address: each is a Deezer request.
        SOUND_CHECK_LIMITER: perMinute(10, 1005),
        // Ten pairings a minute: a host pairs a wall by hand, and a wrong host
        // token answers apart from a wrong code.
        WALL_PAIRING_LIMITER: perMinute(10, 1019),
        // A hundred and twenty screen code checks a minute: a wall waiting to
        // be paired asks every second and a half, so three walls on one network
        // fit.
        WALL_POLL_LIMITER: perMinute(120, 1021)
      },
      // The free plan only offers Durable Objects backed by SQLite.
      exports: {
        RoomObject: exports.durableObject({ storage: 'sqlite' }),
        WallPairingObject: exports.durableObject({ storage: 'sqlite' })
      },
      name: HOSTING.workerNames[environment],
      // No line per request on staging: test browsers load the whole game each
      // time, and on 23 December they alone wrote most of the 0.5 GB of logs a
      // day the Free plan gives the account, production included.
      observability: isStaging
        ? { enabled: true, logs: { enabled: true, invocationLogs: false } }
        : { enabled: true },
      // The daily purge: reports past thirty days, live-room rows a day stale.
      // Then the hourly check of the account's daily ceilings, production's
      // alone: one account, one mail (`USAGE_CHECK_CRON`).
      triggers: [
        triggers.scheduled({ schedule: '23 3 * * *' }),
        ...(mode === 'production'
          ? [triggers.scheduled({ schedule: '47 * * * *' })]
          : [])
      ],
      // The workers.dev address was never shared: the game is only served at
      // its own domain.
      workersDev: false
    }
  }
})
