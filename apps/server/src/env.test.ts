import { describe, expect, it } from 'vite-plus/test'

import { parsedEnv } from './env'

describe('parsedEnv', () => {
  it('[env] keeps a deployment unlisted when INDEXABLE says false', () => {
    expect(parsedEnv({ INDEXABLE: 'false' }).INDEXABLE).toBe(false)
  })

  it('[env] reads 0 as false, as a shell would mean it', () => {
    expect(parsedEnv({ INDEXABLE: '0' }).INDEXABLE).toBe(false)
  })

  it('[env] lists a deployment that says true', () => {
    expect(parsedEnv({ INDEXABLE: 'true' }).INDEXABLE).toBe(true)
  })

  it('[env] lists a deployment that says nothing, as production does', () => {
    expect(parsedEnv({}).INDEXABLE).toBe(true)
  })

  it('[env] lets no other origin in unless the deployment names one', () => {
    expect(parsedEnv({}).ALLOWED_ORIGINS).toBe('')
  })

  it('[env] takes an origin written as a browser sends it', () => {
    expect(
      parsedEnv({ ALLOWED_ORIGINS: 'https://a.example, http://b.example:8080' })
        .ALLOWED_ORIGINS
    ).toBe('https://a.example, http://b.example:8080')
  })

  it.each([
    'https://a.example/',
    'HTTPS://A.example',
    'a.example',
    'https://a.example/path'
  ])('[env] refuses an origin no browser would send: %s', (entry) => {
    expect(() => parsedEnv({ ALLOWED_ORIGINS: entry })).toThrow(
      /ALLOWED_ORIGINS/
    )
  })

  it('[env] keeps the games on trial off unless the deployment turns them on', () => {
    expect(parsedEnv({}).TRIAL_GAMES).toBe(false)
    expect(parsedEnv({ TRIAL_GAMES: 'true' }).TRIAL_GAMES).toBe(true)
  })

  it('[env] refuses a value it cannot read rather than guessing', () => {
    expect(() => parsedEnv({ INDEXABLE: 'nope' })).toThrow(/INDEXABLE/)
  })

  it('[env] creates every room in the Union unless the deployment says otherwise', () => {
    expect(parsedEnv({}).DURABLE_OBJECT_JURISDICTION).toBe('eu')
  })

  it('[env] refuses a jurisdiction it does not know rather than creating rooms outside the Union', () => {
    expect(() => parsedEnv({ DURABLE_OBJECT_JURISDICTION: 'us' })).toThrow(
      /DURABLE_OBJECT_JURISDICTION/
    )
  })
})
