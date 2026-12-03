import { describe, expect, it } from 'vitest'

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

  it('[env] refuses a value it cannot read rather than guessing', () => {
    expect(() => parsedEnv({ INDEXABLE: 'nope' })).toThrow(/INDEXABLE/)
  })
})
