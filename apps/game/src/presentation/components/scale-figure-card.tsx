import type React from 'react'

import type { ScaleFigure } from '@melee/protocol/scale'

import { useI18n } from '@/presentation/i18n/i18n-provider'

import './scale-figure-card.sass'

/** Where a mask stands along one side, as a percentage, so its box sits in the frame. */
const maskPercent = ({ offset, span }: { offset: number; span: number }) =>
  span >= 100 ? 0 : (offset / (100 - span)) * 100

type ScaleFigureCardProps = {
  figure: ScaleFigure
  /** Said under the name: *Not to scale* on the figure the room is resizing. */
  note?: string
}

/**
 * One figure on a card of its own, as large as the card allows and never to
 * scale: what the wall shows of a pair while the seats are resizing, since
 * the true sizes are the answer.
 */
export const ScaleFigureCard: React.FC<ScaleFigureCardProps> = ({
  figure,
  note
}) => {
  const { locale } = useI18n()
  const [x, y, width, height] = figure.box

  return (
    <figure className='scale-figure-card'>
      <span aria-hidden='true' className='frame'>
        <span
          className='drawing'
          style={{
            '--aspect': width / height,
            '--figure-url': `url(/silhouettes/${figure.file})`,
            '--mask-height': `${(100 / height) * 100}%`,
            '--mask-width': `${(100 / width) * 100}%`,
            '--mask-x': `${maskPercent({ offset: x, span: width })}%`,
            '--mask-y': `${maskPercent({ offset: y, span: height })}%`
          }}
        />
      </span>
      <figcaption>
        <b className='name'>{figure.names[locale]}</b>
        {note !== undefined && <span className='note'>{note}</span>}
      </figcaption>
    </figure>
  )
}
