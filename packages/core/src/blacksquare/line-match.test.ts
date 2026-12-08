import { describe, expect, it } from 'vite-plus/test'

import { gradeLine } from './line-match'

const ANSWERS = [
  ['Pulp Fiction'],
  ['Django Unchained', 'Django'],
  ['Kill Bill: Volume 1', 'Kill Bill'],
  ['Kill Bill: Volume 2', 'Kill Bill'],
  ['Reservoir Dogs'],
  ['Jackie Brown'],
  ['Once Upon a Time in Hollywood'],
  ['Death Proof', 'Boulevard de la mort'],
  ['The Hateful Eight']
]

const BLACK_WORD = ['True Romance']

const graded = (line: string) =>
  gradeLine({ answers: ANSWERS, blackWord: BLACK_WORD, leftOut: [], line })

describe('a black-square line', () => {
  it('[blacksquare] finds the cell it names, in either language', () => {
    expect(graded('pulp fiction')).toEqual({ cells: [0], kind: 'cells' })
    expect(graded('Boulevard de la mort')).toEqual({
      cells: [7],
      kind: 'cells'
    })
  })

  it('[blacksquare] forgives a slipped finger', () => {
    expect(graded('Pulp Fictions')).toEqual({ cells: [0], kind: 'cells' })
  })

  it('[blacksquare] never forgives one answer into its neighbour', () => {
    expect(graded('Kill Bill Volume 3')).toEqual({ kind: 'nothing' })
  })

  it('[blacksquare] finds every cell a shared name names', () => {
    expect(graded('kill bill')).toEqual({ cells: [2, 3], kind: 'cells' })
  })

  it('[blacksquare] lands on the black word', () => {
    expect(graded('true romance')).toEqual({ kind: 'blackWord' })
  })

  it('[blacksquare] matches a line whole, never searching inside it', () => {
    expect(graded('pulp fiction ou django')).toEqual({ kind: 'nothing' })
  })

  it('[blacksquare] says nothing of a line that names nothing', () => {
    expect(graded('Four Rooms')).toEqual({ kind: 'nothing' })
  })

  it('[blacksquare] never forgives a true answer the deal left out into a cell dealt', () => {
    const board = { answers: [['Iceland']], blackWord: ['Greenland'] }

    expect(gradeLine({ ...board, leftOut: [], line: 'Ireland' })).toEqual({
      cells: [0],
      kind: 'cells'
    })
    expect(
      gradeLine({ ...board, leftOut: ['Ireland'], line: 'Ireland' })
    ).toEqual({
      kind: 'nothing'
    })
  })

  it('[blacksquare] never forgives a true answer the deal left out into the black word', () => {
    const board = { answers: [['Newt']], blackWord: ['Salamander'] }

    expect(gradeLine({ ...board, leftOut: [], line: 'Salamanders' })).toEqual({
      kind: 'blackWord'
    })
    expect(
      gradeLine({ ...board, leftOut: ['Salamanders'], line: 'Salamanders' })
    ).toEqual({
      kind: 'nothing'
    })
  })
})
