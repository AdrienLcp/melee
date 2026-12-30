import type React from 'react'

import type { ReadyMadeLineUpId } from '@melee/core/room/ready-made-line-ups'

type MotifId = Exclude<ReadyMadeLineUpId, 'grandMix'>

const DIE_PIPS = [
  { x: 30, y: 30 },
  { x: 70, y: 30 },
  { x: 50, y: 50 },
  { x: 30, y: 70 },
  { x: 70, y: 70 }
] as const

const RECORD_GROOVES = [34, 26] as const

const GLOBE_PARALLELS = ['M12 28h76', 'M6 50h88', 'M12 72h76'] as const

const KITE_BOWS = [
  { x: 74, y: 96 },
  { x: 90, y: 104 }
] as const

const MOTIFS = {
  bestOf: (
    <path
      d='M50 6 62 38l34 1-27 21 9 33-28-19-28 19 9-33L4 39l34-1z'
      transform='rotate(-10 50 50)'
    />
  ),
  calm: (
    <g transform='rotate(-8 50 50)'>
      <path
        className='outline'
        d='M12 42h62v22a26 26 0 0 1-26 26H38a26 26 0 0 1-26-26z'
        strokeLinejoin='round'
        strokeWidth='9'
      />
      <path
        className='outline'
        d='M74 50h8a11 11 0 0 1 0 24h-10'
        strokeLinecap='round'
        strokeWidth='8'
      />
      <path
        className='outline'
        d='M31 28c-6-8 6-12 0-22M52 28c-6-8 6-12 0-22'
        strokeLinecap='round'
        strokeWidth='7'
      />
    </g>
  ),
  family: (
    <g transform='rotate(-14 50 50)'>
      <path
        className='outline'
        d='M50 -2 88 38 50 86 12 38z'
        strokeLinejoin='round'
        strokeWidth='9'
      />
      <path className='outline' d='M50 -2v88M12 38h76' strokeWidth='6' />
      <path
        className='outline'
        d='M50 86c4 10 14 8 22 10s14 6 18 10'
        strokeLinecap='round'
        strokeWidth='5'
      />
      {KITE_BOWS.map(({ x, y }) => (
        <circle cx={x} cy={y} key={`${x}-${y}`} r='6' />
      ))}
    </g>
  ),
  firstGame: (
    <g transform='rotate(14 50 50)'>
      <rect
        className='outline'
        height='84'
        rx='18'
        strokeWidth='9'
        width='84'
        x='8'
        y='8'
      />
      {DIE_PIPS.map(({ x, y }) => (
        <circle cx={x} cy={y} key={`${x}-${y}`} r='8' />
      ))}
    </g>
  ),
  generalKnowledge: (
    <g transform='rotate(10 50 50)'>
      <path
        className='outline'
        d='M29 33a21 21 0 1 1 30 19c-6 3-9 7-9 13v4'
        strokeLinecap='round'
        strokeWidth='15'
      />
      <circle cx='50' cy='89' r='9' />
    </g>
  ),
  international: (
    <g transform='rotate(-16 50 50)'>
      <circle className='outline' cx='50' cy='50' r='44' strokeWidth='8' />
      <ellipse
        className='outline'
        cx='50'
        cy='50'
        rx='18'
        ry='44'
        strokeWidth='7'
      />
      {GLOBE_PARALLELS.map((parallel) => (
        <path className='outline' d={parallel} key={parallel} strokeWidth='6' />
      ))}
    </g>
  ),
  music: (
    <g>
      <circle className='outline' cx='50' cy='50' r='46' strokeWidth='7' />
      {RECORD_GROOVES.map((radius) => (
        <circle
          className='outline'
          cx='50'
          cy='50'
          key={radius}
          r={radius}
          strokeWidth='3'
        />
      ))}
      <circle cx='50' cy='50' r='12' />
    </g>
  ),
  quick: <path d='M58 2 16 58h28L36 98l48-60H55z' />,
  trial: (
    <g transform='rotate(12 50 50)'>
      <path
        className='outline'
        d='M38 6h24M42 6v30L14 86c-3 6 1 10 7 10h58c6 0 10-4 7-10L58 36V6'
        strokeLinejoin='round'
        strokeWidth='8'
      />
      <path d='M27 66h46l11 20c2 4 0 6-4 6H20c-4 0-6-2-4-6z' />
    </g>
  )
} satisfies Record<MotifId, React.ReactNode>

/**
 * What a ready-made line-up plays, as one large mark cut out in its lid's
 * lightened colour and cropped by its corner: a star for the best-of, a die for a first game, a record for
 * music, a question mark for general knowledge, a bolt for the quick one,
 * a kite for the one a child plays beside the adults, a hot cup for the calm
 * one, a flask for the
 * games on trial, and a globe with no border drawn on it for the evening every screen reads
 * in its own language.
 */
export const PartyMotif: React.FC<{ id: MotifId }> = ({ id }) => (
  <svg
    aria-hidden='true'
    className='party-motif'
    focusable='false'
    viewBox='0 0 100 100'
  >
    {MOTIFS[id]}
  </svg>
)
