/** Where the game is hosted. docs/operations/hosting.md describes each piece. */
export const HOSTING = {
  cloudflareAccountId: '431a529079f2d76802b95056e39950f0',
  /** The `adrienlcp.com` zone, home of every personal project. */
  cloudflareZoneId: '7287a21bea71667f9344cb4f80087729',
  /** Error reports and live rooms, bound as `OBSERVABILITY`; the `migrate:*` scripts of `apps/server` name them too. */
  databases: {
    production: {
      id: 'da219bda-5eae-4e68-a8be-8da80db248ae',
      name: 'melee-observability-eu'
    },
    staging: {
      id: 'a40c59bb-5abb-47cd-9061-2128b4ff31fb',
      name: 'melee-staging-observability-eu'
    }
  },
  githubRepository: 'AdrienLcp/melee',
  /** Deployed by `productionWorkflow`, run by hand. */
  productionDomain: 'melee.adrienlcp.com',
  productionWorkflow: 'deploy-production.yaml',
  /** Deployed by every green push to `main`: what `pnpm ship` waits for. */
  stagingDomain: 'staging.melee.adrienlcp.com',
  /** Where cf and cloudflare.config.ts live: `.`, or the Worker's app in a monorepo (`apps/worker`). */
  workerDirectory: 'apps/server',
  workerNames: { production: 'melee', staging: 'melee-staging' }
} as const
