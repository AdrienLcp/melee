import { readFileSync } from 'node:fs'

import { describe, expect, it } from 'vite-plus/test'

import { linearEasingOf } from './spring-easing'
import { springs } from './springs'

const TOKENS = readFileSync(
  new URL('../styles/_tokens.sass', import.meta.url),
  'utf8'
)

const tokenOf = (name: string): string | undefined =>
  new RegExp(String.raw`--${name}: (linear\([^)]*\))`).exec(TOKENS)?.[1]

describe('springs', () => {
  it('[motion] the CSS easing tokens are the Motion springs, sampled', () => {
    expect(tokenOf('ease-glide')).toBe(linearEasingOf(springs.glide))
    expect(tokenOf('ease-land')).toBe(linearEasingOf(springs.land))
  })
})
