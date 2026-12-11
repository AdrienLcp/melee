import { classNames } from '@adrienlcp/react'
import type React from 'react'
import { useState } from 'react'
import {
  type Color,
  ColorArea,
  ColorSlider,
  ColorThumb,
  parseColor,
  SliderTrack
} from 'react-aria-components'

import type { ColourHex } from '@melee/protocol/swatch'

import './colour-picker.sass'

type ColourPickerProps = {
  className?: string
  /** The hue strip's name. */
  hueLabel: string
  /** Every colour the thumbs land on, in the hex every screen sends. */
  onChange: (colour: ColourHex) => void
  /** The square's name: how saturated and how bright, at the strip's hue. */
  toneLabel: string
}

// Every thumb at the middle of its channel. Not the grey at the square's
// left edge: there the strip moves no colour, and a seat that only dragged
// the hue was paid for a grey it never chose.
const START = parseColor('hsb(180, 50%, 50%)')

const hexOf = (colour: Color): ColourHex => colour.toString('hex').toLowerCase()

/** The colour the picker opens on. Never sent untouched: a seat that never moved a thumb answered nothing. */
export const PICKER_START_COLOUR: ColourHex = hexOf(START)

/**
 * A square of saturation against brightness over a strip of hue, in HSB
 * because that is the space a thumb moves through predictably. Each thumb
 * pulses until it is first moved, the two in turn, so a seat that has found
 * one control is shown there is a second.
 *
 * It holds its own `Color` rather than taking a hex back: a grey has no hue,
 * and a value round-tripped through hex would snap the strip to red the moment
 * the square touched its left edge.
 */
export const ColourPicker: React.FC<ColourPickerProps> = ({
  className,
  hueLabel,
  onChange,
  toneLabel
}) => {
  const [colour, setColour] = useState<Color>(START)
  const [isToneMoved, setIsToneMoved] = useState(false)
  const [isHueMoved, setIsHueMoved] = useState(false)

  const change = (next: Color): void => {
    setColour(next)
    onChange(hexOf(next))
  }

  return (
    <div className={classNames('colour-picker', className)}>
      <div className='slot'>
        <ColorArea
          aria-label={toneLabel}
          className='tone'
          colorSpace='hsb'
          data-beckons={isToneMoved ? undefined : true}
          onChange={(next) => {
            setIsToneMoved(true)
            change(next)
          }}
          value={colour}
          xChannel='saturation'
          yChannel='brightness'
        >
          <ColorThumb />
        </ColorArea>
      </div>
      <ColorSlider
        aria-label={hueLabel}
        channel='hue'
        className='hue'
        colorSpace='hsb'
        data-beckons={isHueMoved ? undefined : true}
        onChange={(next) => {
          setIsHueMoved(true)
          change(next)
        }}
        value={colour}
      >
        <SliderTrack>
          <ColorThumb />
        </SliderTrack>
      </ColorSlider>
    </div>
  )
}
