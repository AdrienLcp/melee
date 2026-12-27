import { readFileSync } from 'node:fs'

import { findContrastFailures, WCAG_AA } from '@adrienlcp/styles/contrast'
import { describe, expect, it } from 'vite-plus/test'

import { shelvedGames } from '@melee/protocol/game'

const TOKENS = readFileSync(new URL('_tokens.sass', import.meta.url), 'utf8')
const PIECE = readFileSync(new URL('_piece.sass', import.meta.url), 'utf8')

const declaredNames = (source: string): Set<string> =>
  new Set(source.match(/^\s+--[a-z0-9-]+(?=:)/gm)?.map((name) => name.trim()))

const PAPER_INKS = declaredNames(
  PIECE.slice(PIECE.indexOf('@mixin paper-inks'), PIECE.indexOf('@mixin card'))
)

const TILES = [1, 2, 3, 4] as const

const PHASE_MARKS = [
  { background: '--track-five', foreground: '--track-ink' },
  { background: '--spine-reflex', foreground: '--on-spine' },
  { background: '--spine-quiz', foreground: '--on-spine' },
  { background: '--primary', foreground: '--on-primary' },
  { background: '--good', foreground: '--on-spine' }
] as const

/** The phase inks a running clock or the reveal's hold drains in: playing, buzzed or marking, revealed. */
const PARTY_FILLS = [
  '--party-best-of',
  '--party-grand-mix',
  '--party-international',
  '--party-family',
  '--party-calm',
  '--party-first-game',
  '--party-music',
  '--party-general-knowledge',
  '--party-quick',
  '--party-trial'
] as const

const ROUND_CLOCK_INKS = ['--spine-quiz', '--primary', '--good'] as const

describe('colour tokens', () => {
  it('[contrast] every ink reads on the ground it is printed on, in both themes', () => {
    expect(
      findContrastFailures(TOKENS, [
        {
          background: '--admin-band',
          foreground: '--admin-band-ink',
          minimum: WCAG_AA.text
        },
        {
          background: '--admin-band',
          foreground: '--admin-band-muted',
          minimum: WCAG_AA.text
        },
        {
          background: '--admin-sheet',
          foreground: '--board-ink',
          minimum: WCAG_AA.text
        },
        {
          background: '--admin-sheet',
          foreground: '--board-muted',
          minimum: WCAG_AA.text
        },
        {
          background: '--admin-sheet',
          foreground: '--admin-accent',
          minimum: WCAG_AA.text
        },
        {
          background: '--admin-sheet',
          foreground: '--admin-up',
          minimum: WCAG_AA.text
        },
        {
          background: '--admin-sheet',
          foreground: '--admin-down',
          minimum: WCAG_AA.text
        },
        {
          background: '--admin-sheet',
          foreground: '--admin-warn',
          minimum: WCAG_AA.text
        },
        {
          background: '--admin-warn-soft',
          foreground: '--admin-warn',
          minimum: WCAG_AA.text
        },
        {
          background: '--board',
          foreground: '--board-ink',
          minimum: WCAG_AA.text
        },
        {
          background: '--board',
          foreground: '--board-muted',
          minimum: WCAG_AA.text
        },
        {
          background: '--card',
          foreground: '--card-ink',
          minimum: WCAG_AA.text
        },
        {
          background: '--card',
          foreground: '--card-muted',
          minimum: WCAG_AA.text
        },
        {
          background: '--track-a',
          foreground: '--track-ink',
          minimum: WCAG_AA.text
        },
        {
          background: '--track-b',
          foreground: '--track-ink',
          minimum: WCAG_AA.text
        },
        {
          background: '--track-a',
          foreground: '--board-ink',
          minimum: WCAG_AA.text
        },
        {
          background: '--track-b',
          foreground: '--board-ink',
          minimum: WCAG_AA.text
        },
        {
          background: '--socket',
          foreground: '--socket-ink',
          minimum: WCAG_AA.text
        },
        {
          background: '--ticked',
          foreground: '--ticked-ink',
          minimum: WCAG_AA.text
        },
        {
          background: '--card-ticked',
          foreground: '--card-ticked-ink',
          minimum: WCAG_AA.text
        },
        {
          background: '--socket-well',
          foreground: '--socket-ink',
          minimum: WCAG_AA.text
        },
        {
          background: '--danger',
          foreground: '--danger-ink',
          minimum: WCAG_AA.text
        },
        ...shelvedGames.map((game) => ({
          background: `--spine-${game}`,
          foreground: `--on-spine-${game}`,
          minimum: WCAG_AA.text
        })),
        ...shelvedGames.map((game) => ({
          background: '--on-spine',
          foreground: `--spine-mark-${game}`,
          minimum: WCAG_AA.nonText
        })),
        ...PHASE_MARKS.map((pair) => ({ ...pair, minimum: WCAG_AA.text })),
        ...TILES.flatMap((tile) => [
          {
            background: `--tile-${tile}`,
            foreground: '--tile-ink',
            minimum: WCAG_AA.text
          },
          {
            background: `--tile-${tile}`,
            foreground: `--tile-mark-${tile}`,
            minimum: WCAG_AA.nonText
          }
        ]),
        ...(['placed', 'present'] as const).flatMap((mark) => [
          {
            background: `--letter-${mark}`,
            foreground: '--tile-ink',
            minimum: WCAG_AA.text
          },
          {
            background: `--letter-${mark}`,
            foreground: `--letter-${mark}-mark`,
            minimum: WCAG_AA.nonText
          }
        ]),
        {
          background: '--socket',
          foreground: '--socket-line',
          minimum: WCAG_AA.nonText
        },
        {
          background: '--board',
          foreground: '--good-ink',
          minimum: WCAG_AA.nonText
        },
        {
          background: '--card',
          foreground: '--good-edge',
          minimum: WCAG_AA.nonText
        },
        {
          background: '--board',
          foreground: '--wrong-ink',
          minimum: WCAG_AA.nonText
        },
        {
          background: '--card',
          foreground: '--match-edge',
          minimum: WCAG_AA.nonText
        },
        {
          background: '--spine-matchsticks',
          foreground: '--on-spine-matchsticks',
          minimum: WCAG_AA.text
        },
        {
          background: '--spine-timeline',
          foreground: '--on-spine-timeline',
          minimum: WCAG_AA.text
        },
        {
          background: '--spine-blacksquare',
          foreground: '--on-spine-blacksquare',
          minimum: WCAG_AA.text
        },
        {
          background: '--spine-petitbac',
          foreground: '--on-spine-petitbac',
          minimum: WCAG_AA.text
        },
        {
          background: '--spine-swatch',
          foreground: '--on-spine-swatch',
          minimum: WCAG_AA.text
        },
        {
          background: '--spine-mostlikely',
          foreground: '--on-spine-mostlikely',
          minimum: WCAG_AA.text
        },
        {
          background: '--spine-estimate',
          foreground: '--on-spine-estimate',
          minimum: WCAG_AA.text
        },
        {
          background: '--spine-higherlower',
          foreground: '--on-spine-higherlower',
          minimum: WCAG_AA.text
        },
        {
          background: '--spine-mysteryword',
          foreground: '--on-spine-mysteryword',
          minimum: WCAG_AA.text
        },
        {
          background: '--on-spine',
          foreground: '--spine-mark-mysteryword',
          minimum: WCAG_AA.nonText
        },
        {
          background: '--spine-longestword',
          foreground: '--on-spine-longestword',
          minimum: WCAG_AA.text
        },
        {
          background: '--on-spine',
          foreground: '--spine-mark-longestword',
          minimum: WCAG_AA.nonText
        },
        {
          background: '--spine-makenumber',
          foreground: '--on-spine-makenumber',
          minimum: WCAG_AA.text
        },
        {
          background: '--on-spine',
          foreground: '--spine-mark-makenumber',
          minimum: WCAG_AA.nonText
        },
        {
          background: '--spine-fiveclues',
          foreground: '--on-spine-fiveclues',
          minimum: WCAG_AA.text
        },
        {
          background: '--on-spine',
          foreground: '--spine-mark-fiveclues',
          minimum: WCAG_AA.nonText
        },
        {
          background: '--spine-lights',
          foreground: '--on-spine-lights',
          minimum: WCAG_AA.text
        },
        {
          background: '--on-spine',
          foreground: '--spine-mark-lights',
          minimum: WCAG_AA.nonText
        },
        {
          background: '--spine-thinkalike',
          foreground: '--on-spine-thinkalike',
          minimum: WCAG_AA.text
        },
        {
          background: '--on-spine',
          foreground: '--spine-mark-thinkalike',
          minimum: WCAG_AA.nonText
        },
        {
          background: '--black-word',
          foreground: '--on-black-word',
          minimum: WCAG_AA.text
        },
        {
          background: '--black-word',
          foreground: '--black-word-muted',
          minimum: WCAG_AA.text
        },
        {
          background: '--board-well',
          foreground: '--board-ink',
          minimum: WCAG_AA.text
        },
        {
          background: '--board-well',
          foreground: '--board-muted',
          minimum: WCAG_AA.text
        },
        {
          background: '--selection',
          foreground: '--board-ink',
          minimum: WCAG_AA.text
        },
        {
          background: '--card-tint',
          foreground: '--card-ink',
          minimum: WCAG_AA.text
        },
        {
          background: '--card-socket',
          foreground: '--card-ink',
          minimum: WCAG_AA.text
        },
        {
          background: '--card-socket-well',
          foreground: '--card-ink',
          minimum: WCAG_AA.text
        },
        {
          background: '--card-socket-well',
          foreground: '--card-muted',
          minimum: WCAG_AA.text
        },
        {
          background: '--card-socket',
          foreground: '--card-socket-line',
          minimum: WCAG_AA.nonText
        },
        {
          background: '--good-soft',
          foreground: '--tile-ink',
          minimum: WCAG_AA.text
        },
        ...PARTY_FILLS.map((background) => ({
          background,
          foreground: '--party-ink',
          minimum: WCAG_AA.text
        })),
        {
          background: '--board',
          foreground: '--clock-rim',
          minimum: WCAG_AA.nonText
        },
        ...['--groove', '--card-groove'].flatMap((background) =>
          ROUND_CLOCK_INKS.map((foreground) => ({
            background,
            foreground,
            minimum: WCAG_AA.nonText
          }))
        )
      ])
    ).toEqual([])
  })

  it('[contrast] paper re-points every sibling of a board token it re-points', () => {
    const forgotten = [...declaredNames(TOKENS)].filter(
      (name) =>
        !PAPER_INKS.has(name) &&
        [...PAPER_INKS].some((paperName) => name.startsWith(`${paperName}-`))
    )

    expect(forgotten).toEqual([])
  })
})
