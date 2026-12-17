import { describe, expect, it } from 'vite-plus/test'

import { servedScaleFigures } from '@/infrastructure/scale/scale-figures'

import { scaleContent, scaleContentView } from './scale-round'

const figureOf = (id: string) => {
  const figure = servedScaleFigures().find((candidate) => candidate.id === id)

  if (figure === undefined) {
    throw new Error(`No figure ${id}`)
  }

  return figure
}

describe('scaleContentView', () => {
  it('[scale] reveals a bus by the length a table knows it by, while the stage compares its drawn height', () => {
    const bus = figureOf('bus')
    const view = scaleContentView({
      content: scaleContent({ reference: figureOf('person'), target: bus }),
      isRevealed: true,
      youId: null
    })

    expect(view.revealedMetres?.target).toEqual({
      measure: 'length',
      metres: 12
    })
    expect(bus.heightMetres).toBeLessThan(4)
  })

  it('[scale] reveals a round stored before the stated size by its drawn height', () => {
    const { stated: _stated, ...giraffe } = figureOf('giraffe')
    const view = scaleContentView({
      content: scaleContent({ reference: figureOf('person'), target: giraffe }),
      isRevealed: true,
      youId: null
    })

    expect(view.revealedMetres?.target).toEqual({
      measure: 'height',
      metres: giraffe.heightMetres
    })
  })
})
