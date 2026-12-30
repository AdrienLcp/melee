import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'

import { DEFAULT_QUIZ_SETTINGS } from '@melee/protocol/game'
import { pickedChoiceIndexOf } from '@melee/protocol/picked-choice'
import {
  DEFAULT_MODE_SETTINGS,
  DEFAULT_ROOM_SETTINGS,
  type RoomSettings
} from '@melee/protocol/room'
import { MOST_A_ROUND_PAYS } from '@melee/protocol/scoring'

import { startRoomHarness } from './node-room-harness'
import {
  answerShareOf,
  basePointsFor,
  errorsIn,
  hostQuestion,
  hostView,
  leanAndWait,
  playerView,
  QUESTIONS,
  quizRound,
  type RoomHarness,
  waitFor
} from './room-harness'

vi.mock('@/infrastructure/questions/question-bank', async () => {
  const { questionBankStub } = await import('./room-harness')

  return questionBankStub()
})

vi.mock('@/infrastructure/music/deezer-client', async () => {
  const { deezerClientStub } = await import('./room-harness')

  return deezerClientStub()
})

const quizWith = (mode: RoomSettings['mode']): RoomSettings => ({
  ...DEFAULT_ROOM_SETTINGS,
  countdownMs: 20,
  game: { ...DEFAULT_QUIZ_SETTINGS, roundDurationMs: 5_000 },
  mode,
  roundCount: 3
})

const TYPED_QUIZ = quizWith(DEFAULT_MODE_SETTINGS.typed)
const CHOICE_QUIZ = quizWith(DEFAULT_MODE_SETTINGS.choice)
const BUZZER_QUIZ = quizWith(DEFAULT_MODE_SETTINGS.buzzer)

/** Every string a player must never be handed before the answer is public. */
const SECRETS = [
  ...QUESTIONS.flatMap((question) => Object.values(question.answer)),
  ...QUESTIONS.flatMap((question) => question.accepted),
  ...QUESTIONS.flatMap((question) =>
    question.note === null ? [] : Object.values(question.note)
  )
]

const transcriptOf = (peer: { frames: { raw: string }[] }): string =>
  peer.frames.map(({ raw }) => raw).join('')

describe('a quiz through the seam', () => {
  let harness: RoomHarness

  beforeEach(async () => {
    harness = await startRoomHarness()
  })

  afterEach(async () => {
    await harness.stop()
  })

  const roundInPlay = async (settings: RoomSettings) => {
    const { code, host } = await harness.openRoom(settings)
    const zoe = await harness.seat({ code, nickname: 'Zoe' })

    host.send({ type: 'host.startRound' })
    await waitFor(
      () => playerView(zoe)?.phase === 'playing',
      'the question to open'
    )

    return { code, host, zoe }
  }

  /**
   * A second seat nobody answers from, for the assertions that need the round
   * to stay open: one player finishing is what closes a simultaneous round, so
   * a solo player's first pick reveals the answer before anything else can be
   * sent.
   */
  const contestedRoundInPlay = async (settings: RoomSettings) => {
    const { code, host } = await harness.openRoom(settings)
    const zoe = await harness.seat({ code, nickname: 'Zoe' })

    await harness.seat({ code, nickname: 'Max' })
    host.send({ type: 'host.startRound' })
    await waitFor(
      () => playerView(zoe)?.phase === 'playing',
      'the question to open'
    )

    return { code, host, zoe }
  }

  it('[quiz] opens a round with no catalogue behind it', async () => {
    const { host, zoe } = await roundInPlay(TYPED_QUIZ)

    expect(quizRound(playerView(zoe))?.prompt.prompt).toEqual(
      QUESTIONS[0]?.prompt
    )
    expect(hostQuestion(host)?.answer).toEqual(QUESTIONS[0]?.answer)
  })

  /**
   * The stage-01 assertion, over the game that made the seam necessary: a leak
   * in any frame of a whole round is a leak, and searching the transcript is
   * what catches one that a later frame tidied away.
   */
  it('[quiz] tells a player nothing they could answer with, all round', async () => {
    const { host, zoe } = await roundInPlay(TYPED_QUIZ)

    const roundId = playerView(zoe)?.round?.id ?? ''

    zoe.send({
      answer: { guess: 'somewhere in the alps', kind: 'typed' },
      roundId,
      type: 'player.answer'
    })
    await waitFor(
      () => (playerView(zoe)?.round?.answers.length ?? 0) === 1,
      'the guess to land'
    )

    const beforeTheReveal = transcriptOf(zoe)

    for (const secret of SECRETS) {
      expect(beforeTheReveal).not.toContain(secret)
    }

    expect(beforeTheReveal).not.toContain('correctChoiceIndex')
    expect(beforeTheReveal).not.toContain('accepted')

    host.send({ roundId, type: 'host.reveal' })
    await waitFor(
      () => quizRound(playerView(zoe))?.revealedQuestion !== null,
      'the answer to be published'
    )

    const revealed = quizRound(playerView(zoe))?.revealedQuestion

    expect(revealed?.answer).toEqual(QUESTIONS[0]?.answer)
    expect(revealed?.note).toEqual(QUESTIONS[0]?.note)
  })

  it('[quiz] hands out four candidates and never which is right', async () => {
    const { zoe } = await roundInPlay(CHOICE_QUIZ)

    const choices = quizRound(playerView(zoe))?.choices ?? []

    expect(choices).toHaveLength(4)
    expect(choices.map(({ en }) => en).toSorted()).toEqual(
      [QUESTIONS[0]?.answer, ...(QUESTIONS[0]?.decoys ?? [])]
        .map((choice) => choice?.en)
        .toSorted()
    )
    expect(transcriptOf(zoe)).not.toContain('correctChoiceIndex')
  })

  it('[quiz] pays a typed answer and a pick the same', async () => {
    const typed = await roundInPlay(TYPED_QUIZ)

    typed.zoe.send({
      answer: { guess: 'le cervin', kind: 'typed' },
      roundId: playerView(typed.zoe)?.round?.id ?? '',
      type: 'player.answer'
    })
    await waitFor(
      () => playerView(typed.zoe)?.phase === 'revealed',
      'the typed round to close'
    )

    // The whole claim, with whatever the clock paid taken back off — that
    // share falls with real elapsed time and is the same in both modes.
    expect(
      basePointsFor({
        playerId: playerView(typed.zoe)?.youId ?? null,
        view: playerView(typed.zoe)
      })
    ).toBe(answerShareOf(MOST_A_ROUND_PAYS))

    await harness.stop()
    harness = await startRoomHarness()

    const picked = await roundInPlay(CHOICE_QUIZ)
    const choices = quizRound(playerView(picked.zoe))?.choices ?? []

    picked.zoe.send({
      answer: {
        choiceIndex: choices.findIndex(
          ({ en }) => en === QUESTIONS[0]?.answer.en
        ),
        kind: 'choice'
      },
      roundId: playerView(picked.zoe)?.round?.id ?? '',
      type: 'player.answer'
    })
    await waitFor(
      () => playerView(picked.zoe)?.phase === 'revealed',
      'the pick round to close'
    )

    expect(
      basePointsFor({
        playerId: playerView(picked.zoe)?.youId ?? null,
        view: playerView(picked.zoe)
      })
    ).toBe(answerShareOf(MOST_A_ROUND_PAYS))
  })

  /**
   * What the second game found wrong with the first: a claim the server judges
   * in silence needs the same feedback a pair of halves does. Without it a
   * player who is already right keeps typing, and the refusal reads as a
   * lockout rather than as a win.
   */
  it('[quiz] grades the line left in a field as one last guess, after a miss sent, with no speed bonus', async () => {
    const { code, host } = await harness.openRoom(TYPED_QUIZ)
    const zoe = await harness.seat({ code, nickname: 'Zoe' })
    const max = await harness.seat({ code, nickname: 'Max' })
    const lou = await harness.seat({ code, nickname: 'Lou' })

    host.send({ type: 'host.startRound' })
    await waitFor(
      () => playerView(zoe)?.phase === 'playing',
      'the question to open'
    )

    const roundId = playerView(zoe)?.round?.id ?? ''

    await leanAndWait({
      answer: { guess: 'le cervin', kind: 'typed' },
      roundId,
      seat: zoe
    })
    max.send({
      answer: { guess: 'mont blanc', kind: 'typed' },
      roundId,
      type: 'player.answer'
    })
    await waitFor(
      () => playerView(max)?.yourVerdict !== null,
      'the miss to be graded'
    )
    await leanAndWait({
      answer: { guess: 'cervin', kind: 'typed' },
      roundId,
      seat: max
    })
    await leanAndWait({
      answer: { guess: 'cervin', kind: 'typed' },
      roundId,
      seat: lou
    })
    await leanAndWait({ answer: null, roundId, seat: lou })
    host.send({ roundId, type: 'host.reveal' })
    await waitFor(() => hostView(host)?.phase === 'revealed', 'the reveal')

    const awardOf = (seat: typeof zoe) =>
      hostView(host)?.round?.awards.find(
        (award) => award.playerId === playerView(seat)?.youId
      )

    for (const seat of [zoe, max]) {
      expect(awardOf(seat)).toMatchObject({
        isUnsent: true,
        points: answerShareOf(MOST_A_ROUND_PAYS),
        speedBonus: 0,
        verdict: { isCorrect: true, kind: 'single' }
      })
    }
    expect(awardOf(lou)?.points ?? 0).toBe(0)
  })

  it('[quiz] tells a player they already hold the answer', async () => {
    const { zoe } = await roundInPlay(TYPED_QUIZ)

    const roundId = playerView(zoe)?.round?.id ?? ''

    zoe.send({
      answer: { guess: 'mont blanc', kind: 'typed' },
      roundId,
      type: 'player.answer'
    })
    await waitFor(
      () => playerView(zoe)?.yourVerdict !== null,
      'the miss to be graded'
    )

    expect(playerView(zoe)?.yourVerdict).toEqual({
      isCorrect: false,
      kind: 'single'
    })

    zoe.send({
      answer: { guess: 'cervin', kind: 'typed' },
      roundId,
      type: 'player.answer'
    })
    await waitFor(
      () => playerView(zoe)?.phase === 'revealed',
      'the accepted spelling to close the round'
    )

    expect(playerView(zoe)?.yourVerdict).toEqual({
      isCorrect: true,
      kind: 'single'
    })
  })

  it('[quiz] changes a pick, and keeps typing open until it lands', async () => {
    const picked = await contestedRoundInPlay(CHOICE_QUIZ)

    for (const choiceIndex of [0, 1]) {
      picked.zoe.send({
        answer: { choiceIndex, kind: 'choice' },
        roundId: playerView(picked.zoe)?.round?.id ?? '',
        type: 'player.answer'
      })
    }

    await waitFor(
      () => playerView(picked.zoe)?.round?.yourPick === 1,
      'the change to land'
    )
    expect(playerView(picked.zoe)?.phase).toBe('playing')
    expect(playerView(picked.zoe)?.yourVerdict).toBeNull()
    expect(errorsIn(picked.zoe)).toEqual([])

    await harness.stop()
    harness = await startRoomHarness()

    const typed = await contestedRoundInPlay(TYPED_QUIZ)
    const typedRoundId = playerView(typed.zoe)?.round?.id ?? ''

    for (const guess of ['not it', 'still not it']) {
      typed.zoe.send({
        answer: { guess, kind: 'typed' },
        roundId: typedRoundId,
        type: 'player.answer'
      })
    }

    await waitFor(
      () => playerView(typed.zoe)?.round?.answers.length === 1,
      'both guesses to be taken'
    )
    expect(errorsIn(typed.zoe)).toEqual([])
  })

  /**
   * The verdict is the game's, and a host socket is as forgeable as a player's.
   * A `halves` verdict here would pay two points for one question.
   */
  it('[quiz] refuses a verdict of the blind test’s shape', async () => {
    const { code, host } = await harness.openRoom(BUZZER_QUIZ)
    const zoe = await harness.seat({ code, nickname: 'Zoe' })

    host.send({ type: 'host.startRound' })
    await waitFor(
      () => playerView(zoe)?.phase === 'playing',
      'the question to open'
    )

    const roundId = playerView(zoe)?.round?.id ?? ''

    zoe.send({ roundId, type: 'player.buzz' })
    await waitFor(
      () => hostView(host)?.round?.activeBuzz !== null,
      'the floor to be taken'
    )

    host.send({
      playerId: playerView(zoe)?.youId ?? '',
      roundId,
      type: 'host.judge',
      verdict: { artistCorrect: true, kind: 'halves', titleCorrect: true }
    })

    await waitFor(() => errorsIn(host).length > 0, 'the refusal')
    expect(errorsIn(host)[0]).toMatchObject({ code: 'invalid_message' })
    expect(playerView(zoe)?.players[0]?.score).toBe(0)

    host.send({
      playerId: playerView(zoe)?.youId ?? '',
      roundId,
      type: 'host.judge',
      verdict: { isCorrect: true, kind: 'single' }
    })
    await waitFor(
      () => playerView(zoe)?.phase === 'revealed',
      'the round to close on a granted claim'
    )

    expect(playerView(zoe)?.players[0]?.score).toBe(MOST_A_ROUND_PAYS)
  })

  const playUntil = async ({
    category,
    host,
    zoe
  }: {
    category: string
    host: Awaited<ReturnType<typeof roundInPlay>>['host']
    zoe: Awaited<ReturnType<typeof roundInPlay>>['zoe']
  }) => {
    while (quizRound(playerView(zoe))?.prompt.category !== category) {
      const round = playerView(zoe)?.round?.index ?? 0

      host.send({
        roundId: playerView(zoe)?.round?.id ?? '',
        type: 'host.reveal'
      })
      await waitFor(
        () => playerView(zoe)?.phase === 'revealed',
        `round ${round} to close`
      )
      host.send({ type: 'host.nextRound' })
      await waitFor(
        () => playerView(zoe)?.round?.index === round + 1,
        `round ${round + 1} to open`
      )
    }
  }

  it('[quiz] draws a flag on every screen and says nobody’s', async () => {
    const { host, zoe } = await roundInPlay({
      ...TYPED_QUIZ,
      roundCount: QUESTIONS.length
    })

    await waitFor(() => playerView(zoe)?.round?.index === 1, 'round 1 to open')
    await playUntil({ category: 'flags', host, zoe })

    expect(quizRound(playerView(zoe))?.prompt.flag).toBe('0123456789ab.svg')
    expect(hostQuestion(host)?.flag).toBe('0123456789ab.svg')

    for (const name of ['Japan', 'Japon', 'Japão']) {
      expect(transcriptOf(zoe)).not.toContain(name)
    }
  })

  const FRENCH_CHOICE_QUIZ: RoomSettings = {
    ...CHOICE_QUIZ,
    game: { ...DEFAULT_QUIZ_SETTINGS, language: 'fr', roundDurationMs: 5_000 },
    roundCount: QUESTIONS.length
  }

  it('[quiz] reads a flag in every language a screen speaks, whatever the room’s', async () => {
    const { host, zoe } = await contestedRoundInPlay(FRENCH_CHOICE_QUIZ)

    await playUntil({ category: 'flags', host, zoe })

    const round = quizRound(playerView(zoe))

    expect(round?.prompt.prompt).toEqual({
      en: 'Whose flag is this?',
      fr: 'À qui est ce drapeau ?',
      pt: 'De quem é esta bandeira?'
    })
    expect(round?.choices.map(({ pt }) => pt).toSorted()).toEqual(
      ['Bangladesh', 'Coreia do Sul', 'Japão', 'Palau'].toSorted()
    )

    for (const choice of round?.choices ?? []) {
      const sameCountry =
        QUESTIONS[3]?.decoys.find(({ en }) => en === choice.en) ??
        QUESTIONS[3]?.answer

      expect(choice).toEqual(sameCountry)
    }
  })

  it('[quiz] records a pick by its place among the four, in no language', async () => {
    const { host, zoe } = await contestedRoundInPlay(FRENCH_CHOICE_QUIZ)

    await playUntil({ category: 'flags', host, zoe })
    await waitFor(
      () => playerView(zoe)?.phase === 'playing',
      'the flag to open'
    )

    const roundId = playerView(zoe)?.round?.id ?? ''
    const japan =
      quizRound(playerView(zoe))?.choices.findIndex(
        ({ en }) => en === 'Japan'
      ) ?? -1

    zoe.send({
      answer: { choiceIndex: japan, kind: 'choice' },
      roundId,
      type: 'player.answer'
    })
    await waitFor(
      () => (playerView(zoe)?.round?.answers.length ?? 0) === 1,
      'the pick to land'
    )
    host.send({ roundId, type: 'host.reveal' })
    await waitFor(() => hostView(host)?.phase === 'revealed', 'the reveal')

    const said = hostView(host)?.round?.revealedAnswers.find(
      ({ playerId }) => playerId === playerView(zoe)?.youId
    )?.said

    expect(pickedChoiceIndexOf(said ?? '')).toBe(japan)
    expect(quizRound(playerView(zoe))?.revealedQuestion?.answer).toEqual({
      en: 'Japan',
      fr: 'Japon',
      pt: 'Japão'
    })
  })

  it('[quiz] takes a flag typed in a language the room is not playing', async () => {
    const { host, zoe } = await roundInPlay({
      ...TYPED_QUIZ,
      game: {
        ...DEFAULT_QUIZ_SETTINGS,
        language: 'fr',
        roundDurationMs: 5_000
      },
      roundCount: QUESTIONS.length
    })

    await playUntil({ category: 'flags', host, zoe })
    await waitFor(
      () => playerView(zoe)?.phase === 'playing',
      'the flag to open'
    )

    zoe.send({
      answer: { guess: 'Japão', kind: 'typed' },
      roundId: playerView(zoe)?.round?.id ?? '',
      type: 'player.answer'
    })
    await waitFor(
      () => playerView(zoe)?.yourVerdict !== null,
      'the guess to be graded'
    )

    expect(playerView(zoe)?.yourVerdict).toEqual({
      isCorrect: true,
      kind: 'single'
    })
  })

  it('[quiz] draws a rebus on every screen and keeps its title', async () => {
    const { host, zoe } = await roundInPlay({
      ...TYPED_QUIZ,
      roundCount: QUESTIONS.length
    })

    await waitFor(() => playerView(zoe)?.round?.index === 1, 'round 1 to open')
    await playUntil({ category: 'rebus', host, zoe })

    expect(quizRound(playerView(zoe))?.prompt.rebus).toBe('🧊🚢💔')
    expect(hostQuestion(host)?.rebus).toBe('🧊🚢💔')
    expect(transcriptOf(zoe)).not.toMatch(/titanic/i)
  })

  it('[quiz] never asks the same question twice in one game', async () => {
    const { host, zoe } = await roundInPlay(TYPED_QUIZ)

    const asked = new Set<string>()

    for (let round = 0; round < 3; round++) {
      await waitFor(
        () => playerView(zoe)?.round?.index === round + 1,
        `round ${round + 1} to open`
      )

      const prompt = quizRound(playerView(zoe))?.prompt.prompt.en ?? ''

      expect(asked.has(prompt)).toBe(false)
      asked.add(prompt)

      host.send({
        roundId: playerView(zoe)?.round?.id ?? '',
        type: 'host.reveal'
      })
      await waitFor(
        () => playerView(zoe)?.phase === 'revealed',
        `round ${round + 1} to close`
      )

      if (round < 2) {
        host.send({ type: 'host.nextRound' })
      }
    }

    expect(asked.size).toBe(3)
  })
})
