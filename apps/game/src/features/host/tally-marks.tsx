import type React from 'react'

const MARKS_IN_A_BUNDLE = 5

/** A bundle's width in the drawing's units, the gap to the next included. */
const BUNDLE_PITCH = 30

const BUNDLE_HEIGHT = 28

const UPRIGHTS = [3, 9, 15, 21]

type TallyMarksProps = {
  hits: number
  /** Draws the bundle still open in the go ink while the race runs. */
  isRacing: boolean
}

/**
 * A count kept the way it is on a pad beside the table, four uprights and a
 * stroke across, so a room reads it in fives from across the room. The
 * drawing shrinks as a whole to fit its lane rather than spill out of it.
 */
export const TallyMarks: React.FC<TallyMarksProps> = ({ hits, isRacing }) => {
  const firstHits = Array.from(
    { length: Math.ceil(hits / MARKS_IN_A_BUNDLE) },
    (_, bundle) => bundle * MARKS_IN_A_BUNDLE
  )
  const width = Math.max(1, firstHits.length) * BUNDLE_PITCH

  return (
    <svg
      aria-hidden='true'
      className='tally-marks'
      preserveAspectRatio='xMinYMid meet'
      viewBox={`0 0 ${width} ${BUNDLE_HEIGHT}`}
    >
      {firstHits.map((first) => {
        const marks = Math.min(MARKS_IN_A_BUNDLE, hits - first)

        return (
          <g
            data-open={(isRacing && marks < MARKS_IN_A_BUNDLE) || undefined}
            key={first}
            transform={`translate(${(first / MARKS_IN_A_BUNDLE) * BUNDLE_PITCH} 0)`}
          >
            {UPRIGHTS.slice(0, marks).map((x) => (
              <path d={`M${x} 3V25`} key={x} />
            ))}
            {marks === MARKS_IN_A_BUNDLE && <path d='M0 22L25 6' />}
          </g>
        )
      })}
    </svg>
  )
}
