import type React from 'react'

import type { PlayerId } from '@melee/protocol/identifiers'
import type { RoundView } from '@melee/protocol/room'

import { type TimerScene, timerSceneOf } from '@/helpers/timer-scene'

import { type PawnProps, PawnShape, usePawnPiece } from './pawn'
import { usePlayerPawnPiece } from './pawn-pieces'

import './timer-show.sass'

type Dance =
  | 'bounce'
  | 'disco'
  | 'floss'
  | 'jack'
  | 'juggle'
  | 'jump'
  | 'kick'
  | 'march'
  | 'ride'
  | 'scratch'
  | 'sway'
  | 'turn'

/** One dance a round for a lone pawn, in the order they come round. */
export const SOLO_DANCES = [
  'disco',
  'floss',
  'kick',
  'jack',
  'sway',
  'bounce'
] as const satisfies readonly Dance[]

/** Where a figure's feet stand in the scenes' 300 × 100 box. */
const GROUND = 98.4

const FIGURE = { feetY: 61, middleX: 20 } as const

type FigureProps = {
  dance: Dance
  /** Where its feet stand; the ground when omitted. */
  footY?: number
  /** Beats it dances behind the others, so a line of them ripples. */
  lag?: number
  piece: PawnProps
  scale?: number
  x: number
}

/** A pawn of the table grown arms, legs and a face. */
const Figure: React.FC<FigureProps> = ({
  dance,
  footY = GROUND,
  lag = 0,
  piece,
  scale = 1,
  x
}) => {
  const { colour, head } = usePawnPiece(piece)

  return (
    <g
      transform={`translate(${x - FIGURE.middleX * scale} ${footY - FIGURE.feetY * scale}) scale(${scale})`}
    >
      <g
        className='dancer'
        data-dance={dance}
        style={{ '--lag': lag, '--pawn': `var(--pawn-${colour})` }}
      >
        <path className='limb leg left' d='M14 42V59H9' />
        <path className='limb leg right' d='M26 42V59H31' />
        <g className='torso'>
          <g className='arm left'>
            <path className='limb' d='M14 25L5 31' />
            <path className='limb forearm' d='M5 31L1 23' />
          </g>
          <g className='arm right'>
            <path className='limb' d='M26 25L35 31' />
            <path className='limb forearm' d='M35 31L39 23' />
          </g>
          <g transform='translate(.8 0) scale(1.6)'>
            <g className='contour'>
              <PawnShape head={head} />
            </g>
            <PawnShape head={head} />
          </g>
          <path className='eyes' d='M17 9.5v2M23 9.5v2' />
          <path className='smile' d='M17.5 14q2.5 2 5 0' />
        </g>
      </g>
    </g>
  )
}

const SHAPES = [
  'M-9 0a9 9 0 1 0 18 0a9 9 0 1 0-18 0z',
  'M0-10L10 8H-10z',
  'M-8-8H8V8H-8z',
  'M0-11L11 0L0 11L-11 0z'
] as const

/** One of the four answer tiles' shapes, in its ink, centred on the origin. */
const Shape: React.FC<{ index: number }> = ({ index }) => (
  <path
    className='printed'
    d={SHAPES[index]}
    style={{ '--print': `var(--tile-${index + 1})` }}
  />
)

const FOUR = [0, 1, 2, 3] as const

const Note: React.FC<{ lag: number; x: number; y: number }> = ({
  lag,
  x,
  y
}) => (
  <g transform={`translate(${x} ${y})`}>
    <path
      className='note'
      d='M-3 6V-6L6-8V4M-3 6a3 2.4 0 1 1-1-2M6 4a3 2.4 0 1 1-1-2'
      style={{ '--lag': lag }}
    />
  </g>
)

/** Level bars at one side of a scene, the outer ones lower. */
const Levels: React.FC<{ x: number }> = ({ x }) => (
  <>
    {FOUR.map((bar) => (
      <rect
        className='level printed'
        height='52'
        key={bar}
        style={{
          '--lag': bar * 0.7 + x / 90,
          '--print': `var(--tile-${bar + 1})`
        }}
        width='11'
        x={x + bar * 14}
        y={GROUND - 52}
      />
    ))}
  </>
)

type SceneProps = {
  /** The pawn a part is played by, the parts numbered from the lead. */
  castAs: (part: number) => PawnProps
}

const DanceFloor: React.FC<SceneProps> = ({ castAs }) => (
  <>
    <Figure dance='sway' lag={0.5} piece={castAs(3)} x={36} />
    <Figure dance='floss' piece={castAs(1)} scale={1.15} x={92} />
    <Figure dance='disco' piece={castAs(0)} scale={1.4} x={150} />
    <Figure dance='jack' piece={castAs(2)} scale={1.15} x={208} />
    <Figure dance='kick' lag={0.5} piece={castAs(4)} x={264} />
  </>
)

const Turntables: React.FC<SceneProps> = ({ castAs }) => (
  <>
    <Levels x={18} />
    <Levels x={229} />
    <Figure dance='scratch' footY={88} piece={castAs(0)} scale={1.35} x={150} />
    <rect className='printed paper' height='37' width='124' x='88' y='60' />
    {[119, 181].map((x) => (
      <g key={x} transform={`translate(${x} 78.5)`}>
        <g className='record'>
          <circle className='vinyl' r='14' />
          <path className='groove-line' d='M-10 0A10 10 0 0 1 0-10' />
          <circle
            className='printed'
            r='4.5'
            style={{ '--print': 'var(--tile-1)' }}
          />
        </g>
      </g>
    ))}
  </>
)

const Conga: React.FC<SceneProps> = ({ castAs }) => (
  <g className='parade'>
    {[0, 1, 2, 3, 4].map((part) => (
      <Figure
        dance='march'
        key={part}
        lag={part * 0.5}
        piece={castAs(part)}
        scale={1.25}
        x={270 - part * 58}
      />
    ))}
  </g>
)

const Boombox: React.FC<SceneProps> = ({ castAs }) => (
  <>
    <Figure dance='floss' piece={castAs(0)} scale={1.3} x={44} />
    <Figure dance='bounce' piece={castAs(1)} scale={1.3} x={256} />
    <path className='limb' d='M112 46V34H188V46' />
    <rect
      className='printed'
      height='52'
      rx='4'
      style={{ '--print': 'var(--tile-1)' }}
      width='116'
      x='92'
      y='45'
    />
    <rect className='printed paper' height='8' width='28' x='136' y='51' />
    {[117, 183].map((x) => (
      <g key={x} transform={`translate(${x} 74)`}>
        <circle className='vinyl' r='18' />
        <circle className='speaker printed paper' r='10' />
      </g>
    ))}
    <Note lag={0} x={128} y={26} />
    <Note lag={1.3} x={150} y={24} />
    <Note lag={2.6} x={172} y={26} />
  </>
)

const Choir: React.FC<SceneProps> = () => (
  <>
    {FOUR.map((index) => (
      <g
        key={index}
        transform={`translate(${54 + index * 64} ${index === 1 ? 76 : 73}) scale(2.3)`}
      >
        <g className='singer' style={{ '--lag': index }}>
          <Shape index={index} />
          <path className='eyes' d='M-2.6-2.4v1.4M2.6-2.4v1.4' />
          <ellipse className='mouth' cx='0' cy='3' rx='2.2' ry='2.4' />
        </g>
      </g>
    ))}
    <Note lag={0.6} x={86} y={30} />
    <Note lag={2} x={150} y={26} />
    <Note lag={3.2} x={214} y={30} />
  </>
)

const Juggler: React.FC<SceneProps> = ({ castAs }) => (
  <>
    <Figure dance='juggle' piece={castAs(0)} scale={1.05} x={150} />
    {FOUR.map((index) => (
      <g key={index} transform='translate(150 46)'>
        <g className='throw-across' style={{ '--lag': index }}>
          <g className='throw-up'>
            <g className='tumble' transform='scale(.7)'>
              <Shape index={index} />
            </g>
          </g>
        </g>
      </g>
    ))}
  </>
)

const Shapes: React.FC<SceneProps> = () => (
  <>
    {FOUR.map((index) => (
      <g key={index} transform={`translate(${54 + index * 64} 80) scale(1.7)`}>
        <g className='hopper' style={{ '--lag': index * 0.75 }}>
          <g className='quarter-turns'>
            <Shape index={index} />
          </g>
        </g>
      </g>
    ))}
  </>
)

const Seesaw: React.FC<SceneProps> = ({ castAs }) => (
  <>
    <path
      className='printed'
      d='M150 76L164 98H136z'
      style={{ '--print': 'var(--tile-2)' }}
    />
    <g className='plank'>
      <rect className='printed paper' height='6' width='196' x='52' y='71' />
      <Figure dance='ride' footY={71} piece={castAs(0)} x={74} />
      <Figure dance='ride' footY={71} lag={2} piece={castAs(1)} x={226} />
    </g>
  </>
)

const Ball: React.FC<SceneProps> = ({ castAs }) => (
  <g className='roll-across'>
    <g transform='translate(150 79)'>
      <g className='rolling'>
        <circle
          className='printed'
          r='18'
          style={{ '--print': 'var(--tile-3)' }}
        />
        <path className='limb' d='M-12 0H12M0-12V12' />
      </g>
    </g>
    <Figure dance='march' footY={61} piece={castAs(0)} x={150} />
  </g>
)

const Rope: React.FC<SceneProps> = ({ castAs }) => (
  <>
    <path className='skipping-rope' d='M74 66Q150 126 226 66' />
    <Figure dance='turn' piece={castAs(1)} scale={1.1} x={50} />
    <Figure dance='jump' piece={castAs(0)} scale={1.1} x={150} />
    <Figure dance='turn' piece={castAs(2)} scale={1.1} x={250} />
  </>
)

const Cradle: React.FC<SceneProps> = () => (
  <>
    <path className='limb' d='M80 97V8H220V97' />
    {[0, 1, 2, 3, 4].map((ball) => (
      <g
        className='pendulum'
        data-end={ball === 0 ? 'first' : ball === 4 ? 'last' : undefined}
        key={ball}
      >
        <path className='string' d={`M${112 + ball * 19} 8V66`} />
        <circle
          className='printed'
          cx={112 + ball * 19}
          cy='72'
          r='9'
          style={{ '--print': `var(--tile-${(ball % 4) + 1})` }}
        />
      </g>
    ))}
  </>
)

const SCENES = {
  ball: Ball,
  boombox: Boombox,
  choir: Choir,
  conga: Conga,
  cradle: Cradle,
  'dance-floor': DanceFloor,
  juggler: Juggler,
  rope: Rope,
  seesaw: Seesaw,
  shapes: Shapes,
  turntables: Turntables
} satisfies Record<TimerScene, React.FC<SceneProps>>

/** One scene drawn whole, for whichever box it is handed. */
export const TimerSceneDrawing: React.FC<
  SceneProps & { scene: TimerScene }
> = ({ castAs, scene }) => {
  const Scene = SCENES[scene]

  return (
    <svg
      aria-hidden='true'
      className='timer-scene'
      focusable='false'
      preserveAspectRatio='xMidYMax meet'
      viewBox='0 0 300 100'
    >
      <Scene castAs={castAs} />
    </svg>
  )
}

const PAWN_COLOUR_COUNT = 12

type TimerShowProps = {
  /** How many seats the table holds: they play the scenes, a new lead each round. */
  playerCount: number
  roomCode: string
  round: RoundView
}

/**
 * What the table watches while the round's clock runs: its own pawns, dancing
 * under a blind test and passing the time everywhere else. It draws in the room
 * its box is left and takes none from the round — a box too small for it stays
 * empty (`timer-show.sass`).
 */
export const TimerShow: React.FC<TimerShowProps> = ({
  playerCount,
  roomCode,
  round
}) => (
  <div aria-hidden className='timer-show' key={round.id}>
    <TimerSceneDrawing
      castAs={(part) =>
        part < playerCount
          ? { seat: (round.index + part) % playerCount }
          : { colour: ((round.index + part) % PAWN_COLOUR_COUNT) + 1 }
      }
      scene={timerSceneOf({ roomCode, round })}
    />
  </div>
)

/** A player's own pawn, dancing at the foot of its screen while the clock runs. */
export const TimerSolo: React.FC<{
  round: RoundView
  youId: PlayerId | null
}> = ({ round, youId }) => {
  const piece = usePlayerPawnPiece(youId)

  return round.durationMs === null ? null : (
    <div aria-hidden className='timer-show' key={round.id}>
      <SoloDrawing
        dance={SOLO_DANCES[round.index % SOLO_DANCES.length] ?? 'bounce'}
        piece={piece}
      />
    </div>
  )
}

export const SoloDrawing: React.FC<{ dance: Dance; piece: PawnProps }> = ({
  dance,
  piece
}) => (
  <svg
    aria-hidden='true'
    className='timer-scene'
    focusable='false'
    preserveAspectRatio='xMidYMax meet'
    viewBox='0 0 100 100'
  >
    <Figure dance={dance} piece={piece} scale={1.4} x={50} />
  </svg>
)
