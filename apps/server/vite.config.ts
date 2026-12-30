import { resolve } from 'node:path'

import { cloudflare } from '@cloudflare/vite-plugin'
import { defineConfig } from 'vite-plus'

/** Where a run that must start empty keeps its rooms, as the journeys and the rollback drill do. */
const statePath = process.env.WORKER_STATE

const ADDRESS = {
  host: '127.0.0.1',
  // Offset from 8787 like the app from 5173: this repo runs beside the other
  // dev servers on the machine, and Vite proxies `/api` and `/ws` here.
  port: Number(process.env.WORKER_PORT) || 3100,
  strictPort: true
}

/** The Worker, over the game `apps/game` builds first: `publicDir` is copied into the build. */
export default defineConfig({
  plugins: [
    cloudflare({
      persistState: statePath === undefined ? true : { path: statePath }
    })
  ],
  preview: ADDRESS,
  publicDir: '../game/dist',
  resolve: {
    alias: {
      '@': resolve(import.meta.dirname, './src')
    }
  },
  server: ADDRESS
})
