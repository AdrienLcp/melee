import { resolve } from 'node:path'

import { defineConfig } from 'vite-plus'

export default defineConfig({
  resolve: {
    alias: {
      '@': resolve(import.meta.dirname, './src')
    }
  },
  test: {
    include: ['scripts/**/*.test.ts', 'src/**/*.test.ts']
  }
})
