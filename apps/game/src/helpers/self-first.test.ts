import { describe, expect, it } from 'vite-plus/test'

import { selfFirst } from './self-first'

describe('selfFirst', () => {
  it('[order] puts the reader first and keeps everyone else in order', () => {
    expect(
      selfFirst(['ada', 'bo', 'cy', 'di'], (name) => name === 'cy')
    ).toEqual(['cy', 'ada', 'bo', 'di'])
  })

  it('[order] leaves the list as it is when nobody is the reader', () => {
    expect(selfFirst(['ada', 'bo'], () => false)).toEqual(['ada', 'bo'])
  })
})
