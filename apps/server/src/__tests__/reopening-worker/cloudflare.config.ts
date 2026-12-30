import { bindings, defineConfig, exports } from 'cf/config'

import * as entrypoint from './worker.ts' with { type: 'cf-worker' }

const perMinute = (namespace: string) =>
  bindings.rateLimit({ namespace, simple: { limit: 1000, period: 60 } })

/**
 * The deployed Worker without its static assets, which a test run must not
 * depend on, and with allowances a suite never reaches.
 */
export default defineConfig({
  worker: {
    compatibilityDate: '2026-12-17',
    compatibilityFlags: ['nodejs_compat', 'legacy_module_registry'],
    entrypoint,
    env: {
      // The local runtime implements no jurisdiction.
      DURABLE_OBJECT_JURISDICTION: bindings.text('none'),
      ROOM_CREATION_LIMITER: perMinute('1001'),
      ROOM_LOOKUP_LIMITER: perMinute('1013'),
      ROOM_SOCKET_LIMITER: perMinute('1015')
    },
    exports: {
      RoomObject: exports.durableObject({ storage: 'sqlite' }),
      WallPairingObject: exports.durableObject({ storage: 'sqlite' })
    },
    name: 'melee-test'
  }
})
