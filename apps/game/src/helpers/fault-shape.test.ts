import { describe, expect, it } from 'vite-plus/test'

import { faultShapeOf } from './fault-shape'

describe('fault shape', () => {
  it('[reports] keeps the three fields of an Error', () => {
    const error = new TypeError('x is undefined')

    expect(faultShapeOf(error)).toEqual({
      message: 'x is undefined',
      name: 'TypeError',
      stack: error.stack
    })
  })

  it('[reports] keeps the fields of an Error built in another realm', () => {
    const foreign = {
      message: 'Na',
      name: 'Error',
      stack: 'injected.js:1:20',
      toString: () => 'Error: Na'
    }

    expect(faultShapeOf(foreign)).toEqual({
      message: 'Na',
      name: 'Error',
      stack: 'injected.js:1:20'
    })
  })

  it('[reports] spells out a plain object rather than [object Object]', () => {
    expect(faultShapeOf({ code: 4, reason: 'gone' })).toEqual({
      message: '{"code":4,"reason":"gone"}',
      name: 'NonError',
      stack: null
    })
  })

  it('[reports] says a bare value as it is', () => {
    expect([faultShapeOf('nope'), faultShapeOf(undefined)]).toEqual([
      { message: 'nope', name: 'NonError', stack: null },
      { message: 'undefined', name: 'NonError', stack: null }
    ])
  })
})
