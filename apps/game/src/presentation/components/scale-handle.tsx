import type React from 'react'
import { Slider, SliderThumb, SliderTrack } from 'react-aria-components'

import { MAX_SCALE_ANSWER_RATIO } from '@melee/protocol/scale'

import { ResizeIcon } from './icons'

import './scale-handle.sass'

/**
 * The finest move, a quarter of a per cent of size: a drag reads as
 * continuous under the finger, where a whole per cent showed as steps on the
 * 05/12 trial. An arrow key held down repeats it.
 */
const LOG_STEP = Math.log(1.0025)

const LOG_RANGE = Math.log(MAX_SCALE_ANSWER_RATIO)

type ScaleHandleProps = {
  isDisabled?: boolean
  /** The slider's accessible name: which figure it resizes. */
  label: string
  onChange: (ratio: number) => void
  /** The figure's drawn height over the reference's. */
  ratio: number
}

/**
 * The handle a seat resizes the figure with: a rail standing beside the
 * stage, on a logarithmic scale, so doubling is the same pull at any size
 * and the figure follows the finger without a visible step.
 */
export const ScaleHandle: React.FC<ScaleHandleProps> = ({
  isDisabled = false,
  label,
  onChange,
  ratio
}) => (
  <Slider
    aria-label={label}
    className='scale-handle'
    isDisabled={isDisabled}
    maxValue={LOG_RANGE}
    minValue={-LOG_RANGE}
    onChange={(value) => onChange(Math.exp(value))}
    orientation='vertical'
    step={LOG_STEP}
    value={Math.log(ratio)}
  >
    <SliderTrack>
      <SliderThumb>
        <ResizeIcon />
      </SliderThumb>
    </SliderTrack>
  </Slider>
)
