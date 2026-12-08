import { describe, expect, it } from 'vite-plus/test'

import {
  bankedThinkAlikePrompts,
  drawThinkAlikePrompt,
  playedThinkAlikePromptId
} from './think-alike-bank'
import bank from './think-alike-bank.json' with { type: 'json' }

describe('the think-alike bank', () => {
  it('[thinkalike] parses every prompt, each id once, in both languages', () => {
    const prompts = bankedThinkAlikePrompts()
    const ids = prompts.map(({ id }) => id)

    expect(prompts.length).toBeGreaterThanOrEqual(150)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('[thinkalike] writes every prompt in Portuguese ahead of the language, as a line', () => {
    expect(
      bank
        .filter(
          ({ labels }) => labels.pt.trim() === '' || /[?.!]$/u.test(labels.pt)
        )
        .map(({ id }) => id)
    ).toEqual([])
  })

  it('[thinkalike] words every prompt as a line, never a question to answer aloud', () => {
    expect(
      bankedThinkAlikePrompts()
        .filter(({ labels }) =>
          Object.values(labels).some((label) => /[?.!]$/u.test(label))
        )
        .map(({ id }) => id)
    ).toEqual([])
  })

  it('[thinkalike] deals a prompt the room has not heard, in its language, and any once every one has been', () => {
    const prompts = bankedThinkAlikePrompts()
    const [kept, ...rest] = prompts

    if (kept === undefined) {
      throw new Error('the bank is empty')
    }

    const allButOne = new Set(
      rest.map(({ id }) => playedThinkAlikePromptId(id))
    )

    expect(
      drawThinkAlikePrompt({
        difficulty: 'mixed',
        language: 'en',
        playedIds: allButOne
      })
    ).toEqual({
      playedId: playedThinkAlikePromptId(kept.id),
      prompt: kept.labels.en
    })

    const all = new Set(prompts.map(({ id }) => playedThinkAlikePromptId(id)))

    expect(
      drawThinkAlikePrompt({
        difficulty: 'mixed',
        language: 'fr',
        playedIds: all
      })
    ).not.toBeNull()
  })

  it('[thinkalike] deals a child only the prompts filed easy, enough for many tables', () => {
    const easy = bankedThinkAlikePrompts().filter(({ tier }) => tier === 'easy')
    const played = new Set<string>()

    for (const _ of easy) {
      const drawn = drawThinkAlikePrompt({
        difficulty: 'easy',
        language: 'fr',
        playedIds: played
      })
      const row = bankedThinkAlikePrompts().find(
        ({ id }) => drawn?.playedId === playedThinkAlikePromptId(id)
      )

      expect(row?.tier).toBe('easy')
      played.add(drawn?.playedId ?? '')
    }

    expect(easy.length).toBeGreaterThan(100)
  })
})
