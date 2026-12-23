import { afterEach, describe, expect, it, vi } from 'vite-plus/test'

import { audibleCueContext, unlockCues } from './cue-audio'

describe('unlockCues', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('[cue] leaves a browser with no Web Audio silent', () => {
    expect('AudioContext' in globalThis).toBe(false)
    expect(unlockCues).not.toThrow()
    expect(audibleCueContext(1)).toBeNull()
  })

  it('[cue] sounds through the context a press started', async () => {
    const running = { resume: () => Promise.resolve(), state: 'running' }

    vi.stubGlobal(
      'AudioContext',
      vi.fn(function () {
        return running
      })
    )
    unlockCues()
    await Promise.resolve()

    expect(audibleCueContext(1)).toBe(running)
  })
})
