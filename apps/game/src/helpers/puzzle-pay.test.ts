import { describe, expect, it } from 'vite-plus/test'

import { POINT } from '@melee/protocol/scoring'

import { boardPaysOf } from './puzzle-pay'

const pointsOf = (pays: ReturnType<typeof boardPaysOf>): number[] =>
  pays.map((pay) => pay.points)

describe('puzzle pay', () => {
  it('[puzzles] prints each board at what the round paid before the clock', () => {
    const pays = boardPaysOf({
      answerPaid: 45 * POINT,
      verdict: { cleared: 2, covered: 0, kind: 'boards' }
    })

    expect(pointsOf(pays)).toEqual([18, 27, 0])
    expect(pays.map((pay) => pay.state)).toEqual([
      'cleared',
      'cleared',
      'covered'
    ])
  })

  it('[puzzles] fills the board in hand as far as the way covered', () => {
    const pays = boardPaysOf({
      answerPaid: 63 * POINT,
      verdict: { cleared: 1, covered: 0.5, kind: 'boards' }
    })

    expect(pays.map((pay) => pay.fill)).toEqual([1, 0.5, 0])
    expect(pays[2]?.state).toBe('unopened')
  })

  it('[puzzles] pays a round with no clock its whole share', () => {
    const pays = boardPaysOf({
      answerPaid: 100 * POINT,
      verdict: { cleared: 3, covered: 0, kind: 'boards' }
    })

    expect(pointsOf(pays)).toEqual([20, 30, 50])
  })
})
