import type React from 'react'

import type { ScaleFigure, StatedSize } from '@melee/protocol/scale'

import { useScaleWords } from '@/presentation/components/use-scale-words'
import { VisuallyHidden } from '@/presentation/components/visually-hidden'
import { useI18n } from '@/presentation/i18n/i18n-provider'

import './scale-answer.sass'

type ScaleAnswerProps = {
  reference: ScaleFigure
  /** Both real sizes, as the reveal sends them. */
  sizes: { reference: StatedSize; target: StatedSize }
  target: ScaleFigure
}

/**
 * The answer as every other game's reveal prints it: the resized figure's
 * real size, large, and the one it stood beside after it, a step quieter.
 */
export const ScaleAnswer: React.FC<ScaleAnswerProps> = ({
  reference,
  sizes,
  target
}) => {
  const { locale, translate } = useI18n()
  const words = useScaleWords()

  return (
    <p className='scale-answer'>
      <span className='target'>
        <VisuallyHidden elementType='span'>
          {`${translate('scale.reveal.title')} `}
        </VisuallyHidden>
        {`${target.names[locale]} ${words.stated(sizes.target)}`}
      </span>
      <span className='reference'>
        {`${reference.names[locale]} ${words.stated(sizes.reference)}`}
      </span>
    </p>
  )
}
