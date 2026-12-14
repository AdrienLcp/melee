import { describe, expect, it } from 'vite-plus/test'

import { tickedShown, tickedStored } from './none-means-every'

const every = ['a', 'b', 'c'] as const

describe('tickedShown', () => {
  it('[settings] draws an empty choice with every option ticked', () => {
    expect(tickedShown({ every, ticked: [] })).toEqual(every)
  })

  it('[settings] draws a narrowed choice as it is', () => {
    expect(tickedShown({ every, ticked: ['b'] })).toEqual(['b'])
  })
})

describe('tickedStored', () => {
  it('[settings] stores every option ticked as none', () => {
    expect(tickedStored({ every, keys: new Set(['c', 'a', 'b']) })).toEqual([])
  })

  it('[settings] stores a narrowed choice in the options’ order', () => {
    expect(tickedStored({ every, keys: new Set(['c', 'a']) })).toEqual([
      'a',
      'c'
    ])
  })

  it('[settings] refuses to untick the last option', () => {
    expect(tickedStored({ every, keys: new Set() })).toBeNull()
  })
})
