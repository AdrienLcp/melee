import type React from 'react'

import { MOST_A_ROUND_PAYS, POINT } from '@melee/protocol/scoring'

import { useTranslate } from '@/presentation/i18n/i18n-provider'

import './rush-pot.sass'

/** One chip in the jar for every tenth of what a round pays. */
const CHIP_COUNT = 10

const CHIP_WORTH = MOST_A_ROUND_PAYS / POINT / CHIP_COUNT

/**
 * Where each chip flies when the jar bursts: which side, how far, how much it
 * spins and how late it leaves. Fixed rather than drawn, so every screen in
 * the room scatters the same chips the same way.
 */
const SCATTER: readonly {
  delayMs: number
  dx: number
  dy: number
  /** Its place in the stack, from the bottom: which ten points drop it in. */
  place: number
  turn: number
}[] = Array.from({ length: CHIP_COUNT }, (_, chip) => {
  const side = chip % 2 === 0 ? -1 : 1
  const spread = ((chip * 7) % 5) / 4

  return {
    delayMs: (chip * 37) % 90,
    dx: side * (2.5 + spread * 4.5),
    dy: -1.5 + (((chip * 3) % 7) / 6) * 6 - chip * 0.2,
    place: chip,
    turn: side * (40 + ((chip * 53) % 120))
  }
})

/** The crack the burst draws down the jar, in a 100 × 130 box. */
const CRACK_PATHS = [
  'M60 2 L47 24 L61 41 L43 63 L57 80 L45 103 L53 128',
  'M61 41 L76 50 L84 47'
] as const

type RushPotProps = {
  /** Set once the pot burst: the jar cracks, its chips scatter and its stamp lands. */
  hasBurst?: boolean
  /** What the pot holds, in printed points. */
  points: number
}

/**
 * The pot: a jar on the board, one chip dropping in for every ten points, and
 * what it holds on a printed label above. Sized by its `font-size`, so the
 * wall's and a seat's are the same drawing. A burst cracks the jar and throws
 * its chips; the label turns to the danger stamp, never the colour alone, as
 * the word on the jar says it.
 */
export const RushPot: React.FC<RushPotProps> = ({
  hasBurst = false,
  points
}) => {
  const translate = useTranslate()

  return (
    <div
      aria-label={translate(hasBurst ? 'rush.potBurst' : 'rush.pot', {
        points
      })}
      className='rush-pot'
      data-burst={hasBurst || undefined}
      role='img'
    >
      <div className='label'>
        <b className='figure'>{points}</b>
        <small className='unit'>{translate('rush.unit', { points })}</small>
      </div>
      <div className='jar'>
        <i aria-hidden='true' className='rim' />
        <div className='stack'>
          {SCATTER.map((scatter) => (
            <i
              aria-hidden='true'
              className='chip'
              data-in={points >= (scatter.place + 1) * CHIP_WORTH || undefined}
              key={scatter.place}
              style={{
                '--chip-delay': `${scatter.delayMs}ms`,
                '--chip-dx': `${scatter.dx.toFixed(2)}em`,
                '--chip-dy': `${scatter.dy.toFixed(2)}em`,
                '--chip-turn': `${scatter.turn}deg`
              }}
            />
          ))}
        </div>
        <svg
          aria-hidden='true'
          className='crack'
          preserveAspectRatio='none'
          viewBox='0 0 100 130'
        >
          {CRACK_PATHS.map((path) => (
            <path d={path} key={path} pathLength={1} />
          ))}
        </svg>
        <span aria-hidden='true' className='stamp'>
          {translate('rush.burst')}
        </span>
      </div>
    </div>
  )
}
