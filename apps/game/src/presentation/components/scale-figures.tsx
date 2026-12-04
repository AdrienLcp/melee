import type React from 'react'

import type { ScaleFigure } from '@melee/protocol/scale'

import { useI18n } from '@/presentation/i18n/i18n-provider'

import './scale-figures.sass'

/** The share of the stage's height the taller figure stands to, the rest left for its name. */
const TALLEST_SHARE = 0.84

/** The gap between the two figures, in reference heights. */
const FIGURE_GAP = 0.18

/** Another seat's size, drawn as a tinted outline behind the target at the reveal. */
export type ScaleGhost = {
  /** The pawn colour it is tinted in, 1-based. */
  colour: number
  id: string
  ratio: number
}

type ScaleFiguresProps = {
  /** Whatever stands on the target's top: the seat's handle. */
  children?: React.ReactNode
  /** Every seat's size, behind the target, once revealed. */
  ghosts?: readonly ScaleGhost[]
  /** The target's drawn height over the reference's. */
  ratio: number
  reference: ScaleFigure
  target: ScaleFigure
  /** Where the true height stands, and its label; `null` before the reveal. */
  truth?: { label: string; ratio: number } | null
}

/** A figure's box as the custom properties its mask is cut from. */
const boxStyle = (figure: ScaleFigure, scale: number) => ({
  '--box-h': figure.box[3],
  '--box-w': figure.box[2],
  '--box-x': figure.box[0],
  '--box-y': figure.box[1],
  '--figure-url': `url(/silhouettes/${figure.file})`,
  '--scale': scale
})

/** How wide a figure stands for each unit of its height. */
const aspectOf = (figure: ScaleFigure): number => figure.box[2] / figure.box[3]

/**
 * Two figures standing on one ground line, the target `ratio` times the
 * reference's height, the view zoomed so the taller and the wider both fit:
 * a giraffe beside a person and the Eiffel tower beside the Statue of
 * Liberty fill the stage alike. Each figure is its drawing cropped to its
 * box, printed in the board's ink as a mask, so its drawn height is the
 * figure's and nothing else.
 */
export const ScaleFigures: React.FC<ScaleFiguresProps> = ({
  children,
  ghosts = [],
  ratio,
  reference,
  target,
  truth = null
}) => {
  const { locale } = useI18n()
  const tallest = Math.max(
    ratio,
    truth?.ratio ?? 0,
    ...ghosts.map((ghost) => ghost.ratio)
  )
  const fitHeight = Math.max(1, tallest) / TALLEST_SHARE
  const fitWidth =
    aspectOf(reference) + FIGURE_GAP + tallest * aspectOf(target) + 0.1

  return (
    <div
      className='scale-figures'
      style={{ '--fit-height': fitHeight, '--fit-width': fitWidth }}
    >
      <div className='ground'>
        <figure className='stand' data-side='reference'>
          <span
            aria-hidden='true'
            className='scale-figure'
            style={boxStyle(reference, 1)}
          />
          <figcaption>{reference.names[locale]}</figcaption>
        </figure>
        <figure className='stand' data-side='target'>
          <span className='target-box'>
            {ghosts.map((ghost, index) => (
              <span
                aria-hidden='true'
                className='scale-figure ghost'
                key={ghost.id}
                style={{
                  ...boxStyle(target, ghost.ratio),
                  '--ghost': `var(--pawn-${ghost.colour})`,
                  '--order': index
                }}
              />
            ))}
            <span
              aria-hidden='true'
              className='scale-figure'
              data-target
              style={boxStyle(target, ratio)}
            />
            {children}
            <span
              className='truth'
              data-shown={truth !== null || undefined}
              style={{ '--truth': truth?.ratio ?? ratio }}
            >
              <span className='truth-label'>{truth?.label}</span>
            </span>
          </span>
          <figcaption>{target.names[locale]}</figcaption>
        </figure>
      </div>
    </div>
  )
}
