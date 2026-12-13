import { describe, expect, it } from 'vite-plus/test'

import { markedEntries } from './settings-diff'

const quiz = { kind: 'quiz', mode: null, words: ['History', 'Medium', '20 s'] }
const atlas = { kind: 'atlas', mode: null, words: ['World cities', '30 s'] }

describe('markedEntries', () => {
  it('[admin] keeps every word of a table that loaded nothing', () => {
    expect(markedEntries({ loaded: null, played: [quiz] })).toEqual([
      {
        kind: 'quiz',
        status: 'kept',
        words: quiz.words.map((word) => ({ status: 'kept', word }))
      }
    ])
  })

  it('[admin] marks a value the host changed, and the one it replaced', () => {
    const [entry] = markedEntries({
      loaded: [quiz],
      played: [{ ...quiz, words: ['History', 'Hard', '20 s'] }]
    })

    expect(entry?.words).toEqual([
      { status: 'kept', word: 'History' },
      { status: 'changed', word: 'Hard' },
      { status: 'dropped', word: 'Medium' },
      { status: 'kept', word: '20 s' }
    ])
  })

  it('[admin] matches a game moved along the line-up, and lists one taken out last', () => {
    const rows = markedEntries({
      loaded: [quiz, atlas, { kind: 'reflex', mode: null, words: [] }],
      played: [atlas, quiz, { kind: 'lights', mode: null, words: ['20 s'] }]
    })

    expect(rows.map(({ kind, status }) => `${kind} ${status}`)).toEqual([
      'atlas kept',
      'quiz kept',
      'lights added',
      'reflex removed'
    ])
    expect(rows[0]?.words.every(({ status }) => status === 'kept')).toBe(true)
  })

  it('[admin] takes a mode set as an entry is drawn for no change', () => {
    const [entry] = markedEntries({
      loaded: [quiz],
      played: [{ ...quiz, mode: 'Four choices' }]
    })

    expect(entry?.words[0]).toEqual({ status: 'kept', word: 'Four choices' })
  })

  it('[admin] marks a mode the host changed', () => {
    const [entry] = markedEntries({
      loaded: [{ ...quiz, mode: 'Four choices' }],
      played: [{ ...quiz, mode: 'Buzzer' }]
    })

    expect(entry?.words).toContainEqual({ status: 'changed', word: 'Buzzer' })
    expect(entry?.words).toContainEqual({
      status: 'dropped',
      word: 'Four choices'
    })
  })
})
