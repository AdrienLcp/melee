import { describe, expect, it } from 'vite-plus/test'

import {
  withClipFields,
  withHoldFields,
  withHoldRecord,
  withLocalizedFiveClues,
  withLocalizedQuiz,
  withStakes
} from './stored-round'

describe('a round stored before a seat could stake', () => {
  it('[stored] reads as staked by nobody, with no duo drawn', () => {
    expect(withStakes({ revealed: false })).toEqual({
      duoChoiceIndexes: [],
      revealed: false,
      stakes: new Map()
    })
  })
})

describe('a round stored before the ready hold', () => {
  it('[stored] reads as counting the setting’s hold, with nothing waived', () => {
    expect(withHoldFields({ advancesAt: 42_000 })).toEqual({
      advancesAt: 42_000,
      isHoldWaived: false,
      isReadyHold: false,
      settingHoldEndsAt: 42_000
    })
  })

  it('[stored] keeps the fields a current round already carries', () => {
    const current = {
      advancesAt: 5_000,
      isHoldWaived: false,
      isReadyHold: true,
      settingHoldEndsAt: 20_000
    }

    expect(withHoldFields(current)).toEqual(current)
  })
})

describe('a round stored before a hold was timed', () => {
  it('[stored] reads as held from nowhere, with nothing refused and its reveal still to log', () => {
    expect(withHoldRecord({ revealed: false })).toEqual({
      heldSince: null,
      isRevealLogged: false,
      refusals: { host_away: 0, joined_mid_round: 0, room_paused: 0 },
      revealed: false
    })
  })

  it('[stored] writes no line for a reveal that was already up', () => {
    expect(withHoldRecord({ revealed: true }).isRevealLogged).toBe(true)
  })

  it('[stored] keeps the record a current round already carries', () => {
    const current = {
      heldSince: 42_000,
      isRevealLogged: false,
      refusals: { host_away: 1, joined_mid_round: 0, room_paused: 2 },
      revealed: true
    }

    expect(withHoldRecord(current)).toEqual(current)
  })
})

describe('a blind test round stored before a flash existed', () => {
  const track = {
    artist: 'Toto',
    coverUrl: null,
    film: null,
    id: '1079668',
    previewUrl: 'https://cdn.example/africa.mp3',
    title: 'Africa'
  }
  const stored = {
    content: {
      choices: [],
      correctChoiceIndex: null,
      kind: 'blindtest' as const,
      playback: { isPaused: false, restarts: 0 },
      track
    }
  }

  it('[stored] plays its whole clip from the top', () => {
    expect(withClipFields(stored).content).toEqual({
      ...stored.content,
      clip: { startMs: 0, windowMs: null },
      clipId: '',
      playback: { hasEnded: false, isPaused: false, restarts: 0 }
    })
  })

  it('[stored] keeps the span and the ended clip a current round carries', () => {
    const current = {
      content: {
        ...stored.content,
        clip: { startMs: 10_000, windowMs: 1_000 },
        clipId: 'clip-1',
        playback: { hasEnded: true, isPaused: false, restarts: 1 }
      }
    }

    expect(withClipFields(current)).toEqual(current)
  })
})

describe('a quiz round stored before a question was read in every language', () => {
  const question = {
    accepted: ['Cervin'],
    answer: 'Le Cervin',
    category: 'geography' as const,
    decoys: ['Le Chasseral', 'Le Suchet', 'Le Roti'] as const,
    flag: null,
    id: 'question-1',
    note: null,
    photo: null,
    prompt: 'Which mountain is the most recognisable in Switzerland?',
    rebus: null,
    silhouette: null
  }
  const stored = {
    content: {
      choices: ['Le Suchet', 'Le Cervin', 'Le Roti', 'Le Chasseral'],
      correctChoiceIndex: 1,
      kind: 'quiz' as const,
      question
    }
  }
  const everywhere = (text: string) => ({ en: text, fr: text, pt: text })

  it('[stored] reads its one language’s text in every locale, the right pick kept', () => {
    expect(withLocalizedQuiz(stored).content).toEqual({
      choices: ['Le Suchet', 'Le Cervin', 'Le Roti', 'Le Chasseral'].map(
        everywhere
      ),
      correctChoiceIndex: 1,
      kind: 'quiz',
      question: {
        ...question,
        answer: everywhere('Le Cervin'),
        decoys: question.decoys.map(everywhere),
        figure: null,
        prompt: everywhere(question.prompt)
      }
    })
  })

  it('[stored] reads a note written in one language in every locale, with no figure', () => {
    const noted = {
      content: {
        ...stored.content,
        question: { ...question, note: 'Zermatt sits at its foot.' }
      }
    }

    expect(withLocalizedQuiz(noted).content).toMatchObject({
      question: { figure: null, note: everywhere('Zermatt sits at its foot.') }
    })
  })

  it('[stored] keeps a question already read in every language', () => {
    const current = withLocalizedQuiz(stored)

    expect(withLocalizedQuiz(current)).toEqual(current)
  })
})

describe('a five clues round stored while it dealt one language for the table', () => {
  const stored = {
    content: {
      answer: {
        accepted: ['Peru'],
        answer: 'Pérou',
        decoys: ['Équateur', 'Mali', 'Chili']
      },
      choices: ['Mali', 'Pérou', 'Chili', 'Équateur'],
      clueDurationMs: 10_000,
      clueOpenedAtElapsedMs: 0,
      correctChoiceIndex: 1,
      kind: 'fiveclues' as const,
      ladder: [
        { kind: 'text' as const, text: 'Nazca' },
        { kind: 'text' as const, text: 'Andean' },
        { kind: 'text' as const, text: 'Titicaca' },
        { cities: ['Cuzco', 'Arequipa'], kind: 'cities' as const },
        {
          capital: 'Lima',
          flag: 'abcdef012345.svg',
          kind: 'flag' as const
        }
      ],
      openClueIndex: 2,
      seats: new Map(),
      subject: 'country' as const
    }
  }
  const everywhere = (text: string) => ({ en: text, fr: text, pt: text })

  it('[stored] reads its one language’s names and rungs in every locale, the right pick and the grading kept', () => {
    expect(withLocalizedFiveClues(stored).content).toEqual({
      ...stored.content,
      answer: {
        accepted: ['Peru'],
        answer: everywhere('Pérou'),
        decoys: ['Équateur', 'Mali', 'Chili'].map(everywhere)
      },
      choices: ['Mali', 'Pérou', 'Chili', 'Équateur'].map(everywhere),
      ladder: [
        { kind: 'text', text: everywhere('Nazca') },
        { kind: 'text', text: everywhere('Andean') },
        { kind: 'text', text: everywhere('Titicaca') },
        { cities: ['Cuzco', 'Arequipa'].map(everywhere), kind: 'cities' },
        { capital: everywhere('Lima'), flag: 'abcdef012345.svg', kind: 'flag' }
      ],
      picks: new Map()
    })
  })

  it('[stored] keeps a round already read in every language', () => {
    const current = withLocalizedFiveClues(stored)

    expect(withLocalizedFiveClues(current)).toEqual(current)
  })
})
