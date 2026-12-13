import type React from 'react'

import type { FigureFile } from '@melee/protocol/question'

import { useTranslate } from '@/presentation/i18n/i18n-provider'

import './figure-picture.sass'

type FigurePictureProps = {
  /** The file under `/figures/`, named after its drawing and never its answer. */
  file: FigureFile
  /** The answer is printed beside it, as on the reveal: the picture is then a repeat a screen reader skips. */
  isNamedBeside?: boolean
}

/**
 * A logic question's figure — shapes with their lengths, gears, a stack of
 * cubes — printed in the card's ink like an outline, the file being a mask.
 * Drawn larger than an outline, since it is read rather than recognised. The
 * caller sizes it through `--prompt-picture-height`.
 */
export const FigurePicture: React.FC<FigurePictureProps> = ({
  file,
  isNamedBeside = false
}) => {
  const translate = useTranslate()

  const style = { '--figure-url': `url(/figures/${file})` }

  if (isNamedBeside) {
    return <div aria-hidden className='figure-picture' style={style} />
  }

  return (
    <div
      aria-label={translate('quiz.figure.alt')}
      className='figure-picture'
      role='img'
      style={style}
    />
  )
}
