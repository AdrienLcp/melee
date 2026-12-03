import { config } from 'zod/v4'

/**
 * Stands in for `zod` in the Vite builds, client and prerender alike
 * (`resolve.alias` in `vite.config.ts`). Zod compiles a fast parser per object schema with
 * `new Function`, probing for it once, and the content policy names no
 * `'unsafe-eval'`: the probe alone reported a violation on every screen, and
 * an enforced policy would refuse it. The switch is read as each schema is
 * built, and the bundler runs the schemas' chunk before the entry's own code,
 * so it is set here, in the module every schema imports, rather than in
 * `main.tsx`.
 */
config({ jitless: true })

export * from 'zod/v4'
export { default } from 'zod/v4'
