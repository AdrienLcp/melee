import type React from 'react'

import type { PairsPicture as PictureIndex } from '@melee/protocol/pairs-brawl'

import './pairs-picture.sass'

/** The box's sixteen pictures, in the order the server deals them by index. */
export const PAIRS_PICTURE_NAMES = [
  'sun',
  'moon',
  'star',
  'heart',
  'leaf',
  'fish',
  'house',
  'umbrella',
  'key',
  'bell',
  'anchor',
  'cloud',
  'tree',
  'boat',
  'cup',
  'apple'
] as const

export type PairsPictureName = (typeof PAIRS_PICTURE_NAMES)[number]

export const pairsPictureNameOf = (picture: PictureIndex): PairsPictureName =>
  PAIRS_PICTURE_NAMES[picture] ?? 'sun'

const STROKE = {
  fill: 'none',
  stroke: 'currentColor',
  strokeLinecap: 'round',
  strokeLinejoin: 'round'
} as const

/** One ink on a 24-unit grid; a hole is cut in the card's own paper. */
const DRAWINGS: Record<PairsPictureName, React.ReactNode> = {
  anchor: (
    <g {...STROKE} strokeWidth='2.3'>
      <circle cx='12' cy='4.8' r='2.2' />
      <path d='M12 7v14M7.6 10.4h8.8M4 13.6a8 8 0 0 0 16 0' />
    </g>
  ),
  apple: (
    <>
      <path d='M12 7.6c-2-1.4-7.2-1.6-7.6 4C4 17.2 7.6 21.6 9.6 21.6c1 0 1.4-.6 2.4-.6s1.4.6 2.4.6c2 0 5.6-4.4 5.2-10-.4-5.6-5.6-5.4-7.6-4z' />
      <path d='M12.6 6.8c0-2.6 1.6-4.2 4.2-4.6 0 2.6-1.6 4.2-4.2 4.6z' />
    </>
  ),
  bell: (
    <>
      <path d='M12 2.6a1.5 1.5 0 0 1 1.5 1.5v.7A6.2 6.2 0 0 1 18.2 11v4.4l2.1 2.6H3.7l2.1-2.6V11a6.2 6.2 0 0 1 4.7-6.2v-.7A1.5 1.5 0 0 1 12 2.6z' />
      <circle cx='12' cy='20.2' r='2.1' />
    </>
  ),
  boat: (
    <>
      <path d='M2.4 15.2h19.2l-3.2 5.2H5.6z' />
      <path d='M11 2.8v10.6H4.2z' />
      <path d='M12.6 5.2v8.2h5.9z' />
    </>
  ),
  cloud: (
    <path d='M7 19.2a4.6 4.6 0 0 1-.7-9.1 6.1 6.1 0 0 1 11.6-1.6 5.4 5.4 0 0 1-.3 10.7z' />
  ),
  cup: (
    <>
      <path d='M3.8 7.8h13v5.4a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6z' />
      <path
        {...STROKE}
        d='M16.8 9.6h1.6a2.6 2.6 0 0 1 0 5.2h-1.6'
        strokeWidth='2.2'
      />
      <rect height='1.9' rx='0.95' width='15.4' x='2.6' y='20' />
    </>
  ),
  fish: (
    <>
      <path d='M4.5 12c2.6-4 6-5.6 9.4-5.6S19.8 9 21.3 12c-1.5 3-4 5.6-7.4 5.6S7.1 16 4.5 12z' />
      <path d='M6 12L1.8 7.6v8.8z' />
      <circle className='hole' cx='16.6' cy='10.9' r='1.3' />
    </>
  ),
  heart: (
    <path d='M12 21s-8.6-5.2-8.6-11.3A4.9 4.9 0 0 1 12 6.8a4.9 4.9 0 0 1 8.6 2.9C20.6 15.8 12 21 12 21z' />
  ),
  house: <path d='M2.8 11.6L12 3.4l9.2 8.2H19V21h-4.6v-5.6H9.6V21H5v-9.4z' />,
  key: (
    <>
      <circle cx='7' cy='12' r='4.8' />
      <circle className='hole' cx='7' cy='12' r='1.9' />
      <path d='M10.6 10.7h10.6v2.6H10.6z' />
      <path d='M17.6 13h2.4v3.4h-2.4zM14 13h2.2v2.6H14z' />
    </>
  ),
  leaf: (
    <>
      <path d='M20.5 3.5C10.5 3.5 4.5 8.5 4.5 15.5c0 4 2.5 5.5 5.5 5.5 6.5 0 10.5-7 10.5-17.5z' />
      <path {...STROKE} className='cut' d='M3 21.5l12-12' strokeWidth='1.8' />
    </>
  ),
  moon: <path d='M14.5 2.6a9.6 9.6 0 1 0 6.9 15.8A8 8 0 0 1 14.5 2.6z' />,
  star: (
    <path
      d='M12 2.6l2.9 6 6.5.8-4.8 4.5 1.3 6.5L12 17.1l-5.9 3.3 1.3-6.5-4.8-4.5 6.5-.8z'
      stroke='currentColor'
      strokeLinejoin='round'
      strokeWidth='1.4'
    />
  ),
  sun: (
    <>
      <circle cx='12' cy='12' r='4.6' />
      <path
        {...STROKE}
        d='M12 2.2v2.6M12 19.2v2.6M2.2 12h2.6M19.2 12h2.6M5.1 5.1l1.8 1.8M17.1 17.1l1.8 1.8M5.1 18.9l1.8-1.8M17.1 6.9l1.8-1.8'
        strokeWidth='2.2'
      />
    </>
  ),
  tree: (
    <>
      <path d='M12 1.8l6.2 8h-3.1l4.6 6.8H4.3l4.6-6.8H5.8z' />
      <path d='M10.4 16h3.2v5.6h-3.2z' />
    </>
  ),
  umbrella: (
    <>
      <path d='M2.4 12.4a9.6 9.6 0 0 1 19.2 0z' />
      <path
        {...STROKE}
        d='M12 12.4v6.8a2.1 2.1 0 0 0 4.2 0'
        strokeWidth='2.2'
      />
      <path {...STROKE} d='M12 2.8v-.4' strokeWidth='2' />
    </>
  )
}

/** A card's printed face: one pictogram in the card's ink, named by the card around it. */
export const PairsPicture: React.FC<{ picture: PictureIndex }> = ({
  picture
}) => (
  <svg
    aria-hidden='true'
    className='pairs-picture'
    fill='currentColor'
    viewBox='0 0 24 24'
  >
    {DRAWINGS[pairsPictureNameOf(picture)]}
  </svg>
)

/** The printed back: the box's four marks in a ring, the same on every card. */
export const PairsCardBack: React.FC = () => (
  <svg aria-hidden='true' className='pairs-back-mark' viewBox='0 0 24 24'>
    <circle cx='12' cy='6' r='2.6' />
    <rect height='5.2' rx='0.8' width='5.2' x='15.4' y='9.4' />
    <path d='M12 15.2l3 5.2H9z' />
    <path d='M3.4 12l2.6-2.6L8.6 12 6 14.6z' />
  </svg>
)
